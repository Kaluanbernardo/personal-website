import numpy as np
from PIL import Image,ImageDraw,ImageFilter
try: import cv2
except ImportError: cv2=None
print('cv2',bool(cv2))
C='/home/kaluan/llm-wiki/deliverables/kaluan-tech/fonte/canais/canal-%s.jpg'
S={'lapis':'cont-b','aviao':'prod-a','cadeira':'prod-b','fossil':'pesq-a','megafone':'cont-a','livro':'pesq-b'}
from scipy import ndimage as N
from scipy.spatial import ConvexHull
sh=[]
for nome,o in S.items():
    im=Image.open(C%o).convert('RGB');im.thumbnail((1000,1000));a=np.asarray(im).astype(float);h,w=a.shape[:2]
    # fundo liso: ajusta um plano de cor às bordas e mede a distância de croma
    yy,xx=np.mgrid[0:h,0:w];b=np.zeros((h,w),bool);k=int(w*.05);b[:k]=b[:,:k]=b[:,-k:]=1
    A=np.c_[xx[b],yy[b],xx[b]**2,yy[b]**2,np.ones(b.sum())].astype(float);G=np.c_[xx.ravel(),yy.ravel(),xx.ravel()**2,yy.ravel()**2,np.ones(h*w)]
    f=np.stack([(G@np.linalg.lstsq(A,a[...,c][b],rcond=None)[0]).reshape(h,w) for c in range(3)],-1)
    cr=lambda z:z/(z.sum(-1,keepdims=True)+30)
    d=np.abs(cr(a)-cr(f)).sum(-1); m=d>(.05 if nome=='cadeira' else .12)
    if nome=='cadeira': m|=np.abs(a-N.uniform_filter(a,(25,25,1))).sum(-1)>60
    m=N.binary_opening(m,iterations=1 if nome=='cadeira' else 3);l,n=N.label(m);t=N.sum(m,l,range(1,n+1));m=np.isin(l,1+np.where(t>max(t)*(.004 if nome=='cadeira' else .02))[0])
    m=N.binary_fill_holes(N.binary_closing(np.pad(m,60),iterations=26))
    r=16;g=N.distance_transform_edt(~m)<r
    Y,X=np.nonzero(g);cy,cx=Y.mean(),X.mean();an=np.arctan2(Y-cy,X-cx);ra=np.hypot(Y-cy,X-cx);q=72;ix=((an+np.pi)/(2*np.pi)*q).astype(int)%q
    R=np.array([ra[ix==i].max() if (ix==i).any() else 0 for i in range(q)]);W=9;R=np.array([max(R[i],.97*min(max(R[(i-j)%q] for j in range(1,W)),max(R[(i+j)%q] for j in range(1,W)))) for i in range(q)])
    P=[]
    for i in range(q):
        t=-np.pi+(i+.5)*2*np.pi/q;P.append((cx+R[i]*np.cos(t),cy+R[i]*np.sin(t)))
    def dp(P,e):
        if len(P)<3: return P
        A,B=np.array(P[0]),np.array(P[-1]);u=B-A;D=[abs(u[0]*(p[1]-A[1])-u[1]*(p[0]-A[0]))/(np.hypot(*u)+1e-9) for p in P];i=int(np.argmax(D))
        return dp(P[:i+1],e)[:-1]+dp(P[i:],e) if D[i]>e else [P[0],P[-1]]
    p=dp(P[:q//2+1],9)[:-1]+dp(P[q//2:]+[P[0]],9)[:-1]
    cheio=Image.new('L',(w+120,h+120));ImageDraw.Draw(cheio).polygon([tuple(map(int,q)) for q in p],fill=255)
    fora=Image.fromarray(((N.distance_transform_edt(np.asarray(cheio)<128)<11)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))
    base=Image.new('RGB',cheio.size,'#F4F1EA');dentro=Image.new('RGB',cheio.size,'#F4F1EA');dentro.paste(im,(60,60));base.paste(dentro,(0,0),cheio.filter(ImageFilter.GaussianBlur(.6)));base.putalpha(fora)
    base=base.crop(fora.getbbox());base.thumbnail((760,760));base.save(f'v3/fotos/recorte-{nome}.webp',quality=80);print(nome,base.size);sh.append(base)
w=Image.new('RGB',(1560,300),'#3346FF')
for i,s in enumerate(sh): s=s.copy();s.thumbnail((250,280));w.paste(s,(i*260,10),s)
w.save('/tmp/rec.png')

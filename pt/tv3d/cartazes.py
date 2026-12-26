"""Recorta os quadros de cartazes.cjs e grava v3/fotos/tv-*.webp"""
import pathlib
from PIL import Image, ImageChops
R = pathlib.Path(__file__).resolve().parent.parent; R = R / "v3" if (R / "v3").is_dir() else R
S = Image.new('RGB', (4 * 420, 420), (232, 228, 217))
for k, n in enumerate(('kaluan', 'prod', 'cont', 'pesq')):
    c = Image.open(f'/tmp/tv-{n}.png').convert('RGBA').crop((0, 0, 1600, 1520)).resize((1280, 1216), Image.LANCZOS)
    # A sombra some antes da borda da imagem
    a = c.getchannel('A'); f = Image.new('L', a.size, 255); f.paste(Image.linear_gradient('L').rotate(-90).resize((90, 1216)), (1190, 0)); c.putalpha(ImageChops.multiply(a, f)); c.save(R / f'fotos/tv-{n}.webp', quality=80, method=6, alpha_quality=80); c.thumbnail((410, 410)); S.paste(c, (k * 420, 5), c)
S.save('/tmp/cartazes.png')

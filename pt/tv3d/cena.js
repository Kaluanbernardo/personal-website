/* A TV em 3D. A geometria vem do Claude 3D Builds (modelo.js); aqui ficam luz, materiais, recepção e movimento.
   Unidades do modelo em mm, Z para cima, frente em -Y; na cena, 100 mm = 1 */
import { AmbientLight, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, DirectionalLight, Group, LinearFilter, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Scene, ShaderChunk, ShaderMaterial, ShadowMaterial, SRGBColorSpace, TextureLoader, Vector3, WebGLRenderer, AdditiveBlending, Color } from 'three';
import modelo from './modelo.js';
import { PECAS, GIRO, TELA } from './pecas3d.js';

export { TELA };

const E = .01, HASTE = .38, REPOUSO = { yaw: -.42, pitch: 0 };
const cores = { tomate: '#FF5B3A', noite: '#1B1B1A', grafite: '#151515', papel: '#E8E4D9' };
const MATERIAL = {
  gabinete: () => new MeshPhysicalMaterial({ color: cores.tomate, roughness: .42, clearcoat: .35, clearcoatRoughness: .28 }),
  preto: () => new MeshPhysicalMaterial({ color: cores.noite, roughness: .5, clearcoat: .15, clearcoatRoughness: .4 }),
  botao: () => new MeshPhysicalMaterial({ color: cores.grafite, roughness: .3, clearcoat: .6, clearcoatRoughness: .15 }),
  painel: () => new MeshPhysicalMaterial({ color: cores.papel, roughness: .55 }),
  tinta: () => new MeshStandardMaterial({ color: cores.grafite, roughness: .7 }),
  traco: () => new MeshStandardMaterial({ color: '#F4F1EA', roughness: .5 }),
  borracha: () => new MeshStandardMaterial({ color: '#242423', roughness: .85 }),
  aluminio: () => new MeshStandardMaterial({ color: '#CFD1CE', metalness: .9, roughness: .34 }),
  cromo: () => new MeshStandardMaterial({ color: '#DADDDB', metalness: 1, roughness: .16 }),
};

const abre = () => { const s = atob(modelo.dados), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b.buffer; };
/* Hastes mais curtas que as do modelo: o tubo encolhe só no comprimento e a ponta desce inteira, sem achatar */
function encurta(p) {
  let fim = 0, eixo = [0, 1]; for (let v = 0; v < p.length; v += 3) { const d = Math.hypot(p[v], p[v + 1]); if (d > fim) { fim = d; eixo = [p[v] / d, p[v + 1] / d]; } }
  const tubo = fim - .14; for (let v = 0; v < p.length; v += 3) { const t = p[v] * eixo[0] + p[v + 1] * eixo[1], menos = Math.max(0, Math.min(t, tubo)) * (1 - HASTE); p[v] -= eixo[0] * menos; p[v + 1] -= eixo[1] * menos; }
}

function geometrias() {
  const buf = abre();
  return Object.fromEntries(Object.entries(modelo.partes).map(([nome, m]) => {
    const q = new Uint16Array(buf, ...m.p), n = new Int8Array(buf, ...m.n), i = new (m.largo ? Uint32Array : Uint16Array)(buf, ...m.i), p = new Float32Array(q.length), nn = new Float32Array(q.length), eixo = GIRO[nome] ?? [0, 0, 0];
    for (let v = 0; v < q.length; v += 3) {
      const [x, y, z] = [0, 1, 2].map((j) => m.min[j] + q[v + j] / 65535 * (m.max[j] - m.min[j]) - eixo[j]);
      p[v] = x * E; p[v + 1] = z * E; p[v + 2] = -y * E; nn[v] = n[v] / 127; nn[v + 1] = n[v + 2] / 127; nn[v + 2] = -n[v + 1] / 127;
    }
    if (nome.startsWith('haste')) encurta(p);
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('normal', new BufferAttribute(nn, 3)); g.setIndex(new BufferAttribute(i, 1)); return [nome, g];
  }));
}

/* Estúdio: caixas de luz que só existem no reflexo do cromo, do plástico e do vidro */
function estudio(renderer) {
  const s = new Scene(), painel = (cor, forca, [x, y, z], [l, a]) => { const m = new Mesh(new PlaneGeometry(l, a), new MeshBasicMaterial({ color: new Color(cor).multiplyScalar(forca) })); m.position.set(x, y, z); m.lookAt(0, 1, 0); s.add(m); };
  s.add(new Mesh(new BoxGeometry(30, 20, 30), new MeshBasicMaterial({ color: '#8F8C86', side: BackSide })));
  painel('#FFFFFF', 7, [-8, 8, 5], [7, 6]); painel('#FFF6EA', 3.2, [10, 5, 6], [2.4, 9]); painel('#FFFFFF', 4, [0, 9.6, -2], [12, 5]); painel('#FFFFFF', 2, [-11, 2, -5], [3, 9]); painel('#2A2928', 1, [2, -6, 9], [18, 7]);
  const g = new PMREMGenerator(renderer), t = g.fromScene(s, .02).texture; g.dispose(); return t;
}

/* Recepção de antena interna: tremor por linha, cor escorrida, fantasma, chuvisco e perda de sincronismo */
const VERT = 'varying vec2 u; uniform vec4 caixa; void main() { u = (position.xy - caixa.xy) / caixa.zw; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const FRAG = `
varying vec2 u; uniform sampler2D img; uniform float t, f, rola, soluco, ligada, limpo; 
float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 tom(vec2 p) { return texture2D(img, clamp(p, vec2(.002), vec2(.998))).rgb; }
float luz(vec3 c) { return dot(c, vec3(.299, .587, .114)); }
void main() {
  vec2 c = u - .5, p = u; p = .5 + c * (.965 + .05 * dot(c, c));
  float linha = floor(p.y * 240.), quadro = floor(t * 24.);
  float faixa = smoothstep(.09, .0, abs(fract(p.y + t * .11) - .5));
  p.x += (sin(p.y * 13. + t * 2.6) * .0016 + (h(vec2(linha, quadro)) - .5) * (.003 + f * .11) + soluco * smoothstep(.1, .0, abs(p.y - fract(t * .7))) * .12) * limpo;
  p.x += f * .10 * sin(p.y * 5. + t * 9.) * limpo;
  p.y = fract(p.y + rola);
  float barra = 1. - smoothstep(.0, .035, min(p.y, 1. - p.y)) ; barra *= step(.0005, rola);
  vec3 n = tom(p); float y = luz(n);
  vec3 m = (tom(p - vec2(.006, 0)) + tom(p - vec2(.013, 0)) + tom(p - vec2(.021, 0)) + n) * .25; 
  vec3 cor = y + (m - luz(m)) * 1.12;
  cor += (tom(p - vec2(.052, 0)) - .35) * .13;
  y += .0; vec2 ponto = floor(vec2(u.x * 300., u.y * 240.));
  float g = h(ponto + quadro * 7.13), risco = step(.9965, h(vec2(floor(u.x * 40.), linha) + quadro * 3.7));
  float nevoa = clamp(.10 + f * .85 + soluco * .35, 0., 1.);
  cor = mix(cor, vec3(g), nevoa); cor += risco * .5 * (.35 + f);
  cor += faixa * .055; cor *= 1. - barra * .85;
  float nl = fwidth(u.y * 240.), np = fwidth(u.x * 420.);
  cor *= 1. - .30 * (1. - smoothstep(.35, .95, nl)) * (.5 + .5 * cos(u.y * 240. * 6.28318));
  vec3 fos = .5 + .5 * cos(6.28318 * (u.x * 420. + vec3(0., .333, .667))); cor *= mix(vec3(1.), .72 + .56 * fos, 1. - smoothstep(.2, .55, np));
  cor *= 1. - 1.05 * pow(dot(c, c) * 1.55, 1.7);
  float abre = ligada * ligada; vec2 a = abs(c) * 2.; float dentro = step(a.y, max(.006, smoothstep(.35, 1., ligada))) * step(a.x, smoothstep(.0, .4, ligada) * 1.2);
  cor = mix(vec3(1.35), cor, smoothstep(.45, 1., ligada)) * dentro + vec3(.012, .014, .013);
  gl_FragColor = vec4(pow(max(cor, 0.), vec3(2.2)) * 1.12, 1.);
  #include <colorspace_fragment>
}`;

const texto = (l, a, pinta) => { const c = Object.assign(document.createElement('canvas'), { width: l, height: a }); pinta(c.getContext('2d'), l, a); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };

export function monta({ canvas, sala, imagens, nomes, aoQuadro }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = 1; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.setClearColor(0, 0);
  const cena = new Scene(), camera = new PerspectiveCamera(24, 1, .1, 60), tv = new Group(), geo = geometrias(), pecas = {}, mat = {};
  cena.environment = estudio(renderer); cena.environmentIntensity = .62; cena.add(tv, new AmbientLight('#FFFFFF', .12));
  const sol = new DirectionalLight('#FFF8EE', 2.5); sol.position.set(-3.6, 7.5, 5.2); sol.target.position.set(0, 1.4, 0); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 5; sol.shadow.normalBias = .02; sol.shadow.bias = -.0004; Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 22 }); cena.add(sol, sol.target);
  const contra = new DirectionalLight('#FFFFFF', .9); contra.position.set(5, 3.5, -4); cena.add(contra);
  const brilho = new PointLight('#FFFFFF', 0, 4.5, 1.6); tv.add(brilho);

  for (const [nome, tipo] of Object.entries(PECAS)) {
    if (!geo[nome] || tipo === 'vidro') continue; const m = new Mesh(geo[nome], mat[tipo] ??= MATERIAL[tipo]()); m.receiveShadow = true; m.castShadow = !nome.startsWith('haste'); // a sombra fina da antena parecia um risco solto na página
   
    const c = GIRO[nome]; if (c) m.position.set(c[0] * E, c[2] * E, -c[1] * E); pecas[nome] = m; tv.add(m);
  }
  /* Chão: só a sombra, sobre a cor da página */
  const chao = new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ opacity: .3, depthWrite: false })); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.add(chao);
  const encosto = new Mesh(new PlaneGeometry(6.6, 4.8), new MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: .55, map: texto(256, 192, (c, l, a) => { c.filter = 'blur(16px)'; c.fillStyle = '#000'; c.fillRect(48, 54, l - 96, a - 108); }) })); encosto.rotation.x = -Math.PI / 2; encosto.position.y = .004; tv.add(encosto);

  /* Tela: a imagem emite luz; por cima, o mesmo vidro só com os reflexos do estúdio */
  const g = geo.vidro, carrega = new TextureLoader(), vazia = texto(4, 4, (c) => { c.fillStyle = '#777'; c.fillRect(0, 0, 4, 4); });
  const quadros = imagens.map((src, i) => { const t = carrega.load(src, () => { letreiro(t, nomes[i]); if (i === atual) uni.img.value = t; pedir(); }); t.minFilter = LinearFilter; t.generateMipmaps = false; return t; });
  const letreiro = (t, { nome }) => {
    const im = t.image, c = Object.assign(document.createElement('canvas'), { width: 800, height: 600 }), x = c.getContext('2d'); x.drawImage(im, 0, 0, 800, 600); x.font = '78px Bungee'; x.textBaseline = 'middle';
    const l = x.measureText(nome.toUpperCase()).width; x.fillStyle = '#F4F1EA'; x.fillRect(56, 44, l + 48, 104); x.fillStyle = cores.grafite; x.fillText(nome.toUpperCase(), 80, 99); t.image = c; t.needsUpdate = true;
  };
  const uni = { img: { value: vazia }, t: { value: 1.3 }, f: { value: 0 }, rola: { value: 0 }, soluco: { value: 0 }, ligada: { value: 1 }, limpo: { value: 1 }, caixa: { value: [TELA.x0 * E, TELA.z0 * E, TELA.l * E, TELA.a * E] } };
  const tubo = new Mesh(g, new ShaderMaterial({ uniforms: uni, vertexShader: VERT, fragmentShader: FRAG })); tv.add(tubo);
  const reflexo = new Mesh(g, new MeshPhysicalMaterial({ color: '#000', roughness: .06, metalness: 0, transparent: true, blending: AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, envMapIntensity: .85 })); reflexo.scale.setScalar(1.0004);
  /* a luz da própria tela não se reflete no vidro */
  reflexo.material.onBeforeCompile = (p) => { p.fragmentShader = p.fragmentShader.replace('#include <lights_fragment_begin>', ShaderChunk.lights_fragment_begin.replace('( NUM_POINT_LIGHTS > 0 )', '( 0 > 1 )')); };
  tv.add(reflexo);
  brilho.position.set((TELA.x0 + TELA.l / 2) * E, (TELA.z0 + TELA.a / 2) * E, 2.6);

  /* Movimento: molas que se deixam interromper */
  const mola = (v, k, d) => ({ v, alvo: v, vel: 0, k, d, passo(dt) { this.vel += ((this.alvo - this.v) * this.k - this.vel * this.d) * dt; this.v += this.vel * dt; return Math.abs(this.vel) > .0006 || Math.abs(this.alvo - this.v) > .0006; } });
  const yaw = mola(REPOUSO.yaw, 90, 17), pitch = mola(0, 90, 17), dial = mola(0, 420, 26), haste = mola(0, 260, 7);
  const LUZ = nomes.map((n) => new Color(n.cor)); let atual = 0, vivo = true, mao = null, laco = 0, ultimo = 0, sujo = true, morto = false, visivel = true, espera = 0, olhar = [0, 0], arrasto = 0, folego = 0, coberta = false, corrido = false;
  const pedir = () => { sujo = true; if (!laco && !morto) laco = requestAnimationFrame(quadro); };

  /* As hastes ficam fora da conta: a sala mede o aparelho, e a antena passa por cima dela */
  const cantos = []; for (const [n, m] of Object.entries(pecas)) { if (n.startsWith('haste')) continue; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; for (let i = 0; i < 8; i++) cantos.push([m, new Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z)]); }
  const p3 = new Vector3(); let dist = 0;
  /* A câmera enquadra a TV na sala, mas o canvas é maior que ela: a antena e a sombra passam por cima da página */
  const mede = () => {
    const r = sala.getBoundingClientRect(), o = canvas.parentElement.getBoundingClientRect(), c = { left: o.left, top: o.top, width: o.width, height: Math.min(r.bottom + 36, o.bottom) - o.top }; // a folga embaixo é para a sombra sumir antes da borda
    if (!r.width || !r.height) return;
    canvas.style.width = `${c.width}px`; canvas.style.height = `${c.height}px`;
    renderer.setPixelRatio(folego ? 1 : Math.min(devicePixelRatio, 2)); renderer.setSize(c.width, c.height, false); camera.aspect = r.width / r.height; camera.clearViewOffset(); tv.rotation.set(0, REPOUSO.yaw, 0);
    const vista = (d, y) => { camera.position.set(0, y + d * .17, d); camera.lookAt(0, y, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); tv.updateMatrixWorld(true); const e = [9, 9, -9, -9]; for (const [m, v] of cantos) { p3.copy(v).applyMatrix4(m.matrixWorld).project(camera); e[0] = Math.min(e[0], p3.x); e[1] = Math.min(e[1], p3.y); e[2] = Math.max(e[2], p3.x); e[3] = Math.max(e[3], p3.y); } return e; };
    let a = 6, b = 40, y = 2; for (let i = 0; i < 22; i++) { dist = (a + b) / 2; const e = vista(dist, y); y += (e[1] + e[3]) / 2 * dist * .21; if (e[2] - e[0] > 1.9 || e[3] - e[1] > 1.92) a = dist; else b = dist; }
    const e = vista(b, y), dx = (e[0] + e[2]) / 4 * r.width; camera.setViewOffset(r.width, r.height, c.left - r.left + dx, c.top - r.top, c.width, c.height); renderer.shadowMap.needsUpdate = true; pedir();
  };
  const contornoDe = (pontos) => { const c = canvas.getBoundingClientRect(); return pontos.map(([x, y, z]) => { p3.set(x * E, z * E, -y * E).applyMatrix4(tv.matrixWorld).project(camera); return [c.left + (p3.x + 1) / 2 * c.width, c.top + (1 - p3.y) / 2 * c.height]; }); };

  const gira = (n, v) => { for (const m of [pecas[n], pecas[`${n}_traco`]]) if (m) m.rotation.z = v; };
  function quadro(agora) {
    laco = 0; if (morto) return; if (!canvas.isConnected) return fecha();
    const seguido = corrido, passou = seguido ? Math.min(.4, (agora - ultimo) / 1000) : .016, dt = Math.min(.05, passou); ultimo = agora; corrido = false;
    if (!mao) { yaw.alvo = REPOUSO.yaw + olhar[0] * .13 + (yaw.volta ?? 0); pitch.alvo = olhar[1] * .05; }
    /* Aparelho sem fôlego: primeiro cai a resolução; se não bastar, o chuvisco para e só a troca de canal se mexe */
    arrasto = passou > .085 ? arrasto + (passou > .25 ? 3 : 1) : Math.max(0, arrasto - 2); if (arrasto > 9 && folego < 2) { folego = folego || devicePixelRatio <= 1 ? 2 : 1; arrasto = 0; mede(); }
    let move = false; for (const m of [yaw, pitch, dial, haste]) { const n = Math.max(4, Math.ceil(passou / .01)); for (let i = 0; i < n; i++) m.mexe = m.passo(passou / n); move ||= m.mexe; } if (!yaw.mexe && !mao && yaw.volta) { yaw.v -= yaw.volta; yaw.volta = 0; }
    if (vivo && visivel) {
      uni.t.value += dt; uni.f.value = Math.max(0, uni.f.value - dt * 2.1); uni.rola.value = uni.f.value > .04 ? (uni.rola.value + uni.f.value * dt * 3.4) % 1 : 0; uni.soluco.value = Math.random() < dt * .35 ? 1 : uni.soluco.value > .03 ? uni.soluco.value * Math.exp(-dt * 6) : 0; uni.ligada.value = Math.min(1, uni.ligada.value + passou * 1.5);
    }
    /* parado, a recepção anda a 24 quadros por segundo; com a TV em movimento, todos os quadros contam */
    const trocando = uni.f.value > 0 || uni.ligada.value < 1, anima = vivo && !coberta && (folego < 2 || trocando); espera += dt; if (move || mao || sujo || (anima && espera > .038)) {
      espera = 0; tv.rotation.set(pitch.v, yaw.v, 0); gira('seletor', -dial.v); gira('haste_esq', haste.v * .8); gira('haste_dir', haste.v);
      brilho.color.lerp(LUZ[atual], .2); brilho.intensity = 1.1 * uni.ligada.value; if (move || mao || sujo) renderer.shadowMap.needsUpdate = true;
      renderer.render(cena, camera); if (move || mao || sujo) aoQuadro(contornoDe); sujo = false;
    }
    if (visivel && (anima || move || mao)) { laco = requestAnimationFrame(quadro); corrido = !document.hidden; }
  }
  const obsT = new ResizeObserver(mede); obsT.observe(canvas.parentElement); obsT.observe(sala);
  const obsV = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) pedir(); }); obsV.observe(canvas);
  /* Com uma carreira aberta por cima, a TV não precisa ser desenhada */
  const palco = canvas.parentElement, obsC = new MutationObserver(() => { coberta = palco.hasAttribute('data-aberta'); if (!coberta) pedir(); }); obsC.observe(palco, { attributes: true, attributeFilter: ['data-aberta'] }); coberta = palco.hasAttribute('data-aberta');
  const fecha = () => { if (morto) return; morto = true; cancelAnimationFrame(laco); obsC.disconnect(); obsT.disconnect(); obsV.disconnect(); Object.values(geo).forEach((x) => x.dispose()); quadros.forEach((x) => x.dispose()); renderer.dispose(); renderer.forceContextLoss(); };
  if (typeof document.fonts?.load === 'function') document.fonts.load('46px Bungee').then(() => { quadros.forEach((t, i) => t.image && !t.image.getContext && letreiro(t, nomes[i])); });
  mede();
  return {
    sintoniza(i, volta, animado) { atual = i; uni.img.value = quadros[i].image ? quadros[i] : vazia; dial.alvo = volta * Math.PI / 2; if (animado) { uni.f.value = 1; haste.vel += 1.1; } else { dial.v = dial.alvo; uni.f.value = uni.rola.value = 0; brilho.color.copy(LUZ[i]); } pedir(); },
    vive(sim) { vivo = sim; if (!sim) { uni.f.value = uni.rola.value = uni.soluco.value = 0; uni.ligada.value = 1; } pedir(); },
    liga() { uni.ligada.value = 0; uni.f.value = .8; pedir(); },
    olha(x, y) { olhar = [x, y]; pedir(); },
    pega() { mao = [yaw.v, pitch.v]; yaw.k = pitch.k = 700; yaw.d = pitch.d = 52; },
    arrasta(dx, dy) { if (!mao) return; yaw.alvo = mao[0] + dx * .009; pitch.alvo = Math.max(-.16, Math.min(.34, mao[1] + dy * .004)); pedir(); },
    /* solta: volta de frente pelo lado mais curto, com a velocidade que a mão deixou */
    solta() { if (!mao) return; mao = null; yaw.k = pitch.k = 46; yaw.d = pitch.d = 11.5; yaw.volta = Math.round((yaw.v + yaw.vel * .18 - REPOUSO.yaw) / (2 * Math.PI)) * 2 * Math.PI; pedir(); },
    get folego() { return folego; }, fecha, espera: () => Promise.all(quadros.map((t) => new Promise((ok) => { const v = () => t.image?.getContext ? ok() : setTimeout(v, 30); v(); }))),
  };
}

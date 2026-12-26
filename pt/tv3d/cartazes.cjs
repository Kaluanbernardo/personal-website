/* Cartazes parados da TV (sem WebGL ou sem JavaScript): a própria cena, com fundo transparente. Com --en, só os três canais de nome traduzido (tv-*-en) */
const EN = process.argv.includes('--en');
const { chromium } = require('playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 900, height: 900 } });
  p.on('pageerror', (e) => console.log(e.message));
  await p.goto('http://localhost:8792/site/sobre.html'); await p.addScriptTag({ url: 'tv3d.js' });
  await p.evaluate(() => { document.body.innerHTML = '<div id="q" style="position:fixed;inset:0;width:800px;height:796px"><div id="s" style="position:absolute;left:0;width:800px;top:150px;height:610px"></div><canvas id="c"></canvas></div>'; });
  if (EN) await p.evaluate(() => { window.NOMES = [['Kaluan', '#F4F1EA'], ['Product', '#37D6A8'], ['Content', '#FFD12E'], ['Research', '#C6F03E']].map(([nome, cor]) => ({ nome, cor })); });
  for (const [i, n] of ['kaluan', 'prod', 'cont', 'pesq'].entries()) {
    if (EN && !i) continue;
    const d = await p.evaluate(async (i) => {
      const c = document.querySelector('#c'), f = c.cloneNode(); c.replaceWith(f); await document.fonts.load('46px Bungee'); Object.defineProperty(window, 'devicePixelRatio', { value: 2, configurable: true });
      const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { return g.call(this, t, /webgl/.test(t) ? { ...o, failIfMajorPerformanceCaveat: false, preserveDrawingBuffer: true } : o); };
      const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim(), tv = Tv3d.monta({ canvas: f, sala: document.querySelector('#s'), imagens: ['kaluan', 'prod', 'cont', 'pesq'].map((x) => `fotos/canal-${x}.webp`), nomes: window.NOMES ?? [['Kaluan', '#F4F1EA'], ['Produto', '#37D6A8'], ['Conteúdo', '#FFD12E'], ['Pesquisa', '#C6F03E']].map(([nome, cor]) => ({ nome, cor })), aoQuadro(projeta) { window.projeta = projeta; } });
      await tv.espera(); tv.vive(false); tv.sintoniza(i, i, false); await new Promise((r) => setTimeout(r, 2500)); const u = f.toDataURL('image/png'), r = f.getBoundingClientRect(); window.medidas = Object.fromEntries(['contorno', 'seletor'].map((k) => [k, projeta(Tv3d.TELA[k]).map(([x, y]) => [((x - r.left) * 2) / 1600, ((y - r.top) * 2) / 1520].map((v) => +v.toFixed(3)))])); tv.fecha(); HTMLCanvasElement.prototype.getContext = g; const n = f.cloneNode(); f.replaceWith(n); return u;
    }, i);
    // Recorte de 1600x1520 em 1280x1216; a sombra some antes da borda direita
    const w = await p.evaluate(async (d) => {
      const im = new Image(); im.src = d; await im.decode(); const c = Object.assign(document.createElement('canvas'), { width: 1280, height: 1216 }), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, 1600, 1520, 0, 0, 1280, 1216);
      const g = x.createLinearGradient(1190, 0, 1280, 0); g.addColorStop(0, '#0000'); g.addColorStop(1, '#000'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = g; x.fillRect(1190, 0, 90, 1216); return c.toDataURL('image/webp', .8);
    }, d);
    fs.writeFileSync(`${__dirname}/../${fs.existsSync(`${__dirname}/../v3`) ? 'v3/' : ''}fotos/tv-${n}${EN ? '-en' : ''}.webp`, Buffer.from(w.split(',')[1], 'base64'));
  }
  if (!EN) fs.writeFileSync(`${__dirname}/../${fs.existsSync(`${__dirname}/../v3`) ? 'v3/' : ''}cartaz.js`, `/* Gerado por tv3d/cartazes.cjs: tela e seletor nos cartazes, em fração da imagem */\nconst CARTAZ = ${JSON.stringify(await p.evaluate(() => medidas))};\n`);
  await b.close();
})();

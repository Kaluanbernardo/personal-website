/* Início: uma VHF antiga em 3D. O primeiro canal é o retrato, os outros são as carreiras. O modelo e a luz ficam em tv3d.js */
const ORDEM = ['prod', 'cont', 'pesq'];
const DIAL = [2, 5, 8, 11]; // números do seletor, um quarto de volta entre eles

function televisao() {
  const palco = $('.abertura'); if (!palco) return;
  const sala = $('.sala', palco), canais = $$('.canal', sala), palavras = $$('[data-ir]', palco), tela = $('.tela', sala), seletor = $('.seletor', sala), foto = $('.tv-parada', sala), fala = $('.no-ar', palco), canvas = $('.tv-viva', palco);
  let atual = 0, volta = 0, vivo = !calmo.matches, tv = null;

  /* As áreas de toque acompanham a tela e o seletor do modelo */
  const caixa = (el, ps) => {
    const s = sala.getBoundingClientRect(), xs = ps.map((p) => p[0]), ys = ps.map((p) => p[1]), x = Math.min(...xs), y = Math.min(...ys), l = Math.max(...xs) - x, a = Math.max(...ys) - y;
    Object.assign(el.style, { left: `${x - s.left}px`, top: `${y - s.top}px`, width: `${l}px`, height: `${a}px` });
    return ps.map((p) => [(p[0] - x) / l, (p[1] - y) / a]);
  };
  const acompanha = (projeta) => {
    const de = projeta(Tv3d.TELA.contorno); tela.contorno = caixa(tela, de); tela.style.clipPath = `polygon(${tela.contorno.map((p) => p.map((n) => `${(n * 100).toFixed(2)}%`).join(' ')).join(',')})`;
    caixa(seletor, projeta(Tv3d.TELA.seletor)); palco.classList.add('em-3d');
  };
  const acompanhaCartaz = () => {
    if (palco.classList.contains('em-3d') || !foto.naturalWidth) return;
    const c = foto.getBoundingClientRect(), k = Math.min(c.width / foto.naturalWidth, c.height / foto.naturalHeight), l = foto.naturalWidth * k, a = foto.naturalHeight * k;
    const na = (ps) => ps.map(([x, y]) => [c.left + (c.width - l) / 2 + x * l, c.top + (c.height - a) * .599 + y * a]);
    tela.contorno = caixa(tela, na(CARTAZ.contorno)); tela.style.clipPath = `polygon(${tela.contorno.map((p) => p.map((n) => `${(n * 100).toFixed(2)}%`).join(' ')).join(',')})`; caixa(seletor, na(CARTAZ.seletor));
  };
  new ResizeObserver(acompanhaCartaz).observe(sala); foto.addEventListener('load', acompanhaCartaz);
  const parada = () => { const de = foto.dataset.canais?.split(' ')[atual]; if (de) foto.src = typeof IMG === 'object' ? IMG[de] : `fotos/${de}.webp`; };

  const sintoniza = (n, porGente) => {
    n = (n + canais.length) % canais.length; if (n < 0 || n === atual) return; volta += (n - atual + canais.length) % canais.length; atual = n;
    canais.forEach((c, i) => c.toggleAttribute('inert', i !== n)); palavras.forEach((a) => a.classList.toggle('no-canal', a.dataset.ir === canais[n].dataset.peca));
    palco.style.setProperty('--estudio', getComputedStyle(canais[n]).getPropertyValue('--tinta'));
    if (tv) tv.sintoniza(n, volta, vivo); else parada();
    if (porGente) fala.textContent = `Canal ${DIAL[n]}: ${canais[n].dataset.nome}`;
  };
  const auto = rodizio(palco, () => sintoniza(atual + 1), 2800, (sim) => { vivo = sim && !calmo.matches; tv?.vive(vivo); });
  seletor.addEventListener('click', () => { auto.adia(); sintoniza(atual + 1, true); });
  palco.addEventListener('carreira', (e) => { auto.adia(); sintoniza(canais.findIndex((c) => c.dataset.peca === e.detail)); });
  $$('[data-ir]', palco).forEach((a) => ['pointerenter', 'focus'].forEach((t) => a.addEventListener(t, () => { auto.adia(); sintoniza(canais.findIndex((c) => c.dataset.peca === a.dataset.ir)); })));

  /* Arrastar gira o aparelho; um toque sem arrasto continua sendo clique na tela ou no seletor */
  let de = null, girou = false;
  sala.addEventListener('pointerdown', (e) => { if (!tv || e.button) return; de = [e.clientX, e.clientY, e.pointerId]; girou = false; });
  sala.addEventListener('pointermove', (e) => {
    if (!de || e.pointerId !== de[2]) return; const dx = e.clientX - de[0], dy = e.clientY - de[1];
    if (!girou && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy)) { girou = true; auto.prende(true); sala.setPointerCapture(e.pointerId); sala.classList.add('na-mao'); tv.pega(); }
    if (girou) tv.arrasta(dx, e.pointerType === 'mouse' ? dy : 0);
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => sala.addEventListener(t, () => { if (de && girou) { auto.prende(false); auto.adia(); tv.solta(); sala.classList.remove('na-mao'); } de = null; }));
  sala.addEventListener('click', (e) => { if (girou) { e.preventDefault(); e.stopPropagation(); girou = false; } }, true);
  sala.addEventListener('dragstart', (e) => e.preventDefault());

  const comeca = () => {
    if (!palco.isConnected) return;
    try { tv = Tv3d.monta({ canvas, sala, imagens: canais.map((c) => { const n = c.dataset.imagem; return typeof IMG === 'object' ? IMG[n] : `fotos/${n}.webp`; }), nomes: canais.map((b) => ({ nome: b.dataset.nome, cor: getComputedStyle(b).getPropertyValue('--tinta').trim() })), aoQuadro: acompanha }); } catch (e) { console.warn('Sem 3D: fica a imagem parada.', e.message); return; }
    palco.tv = tv; canvas.addEventListener('webglcontextlost', () => { palco.classList.remove('em-3d'); tv = null; parada(); acompanhaCartaz(); });
    if (atual) tv.sintoniza(atual, volta, false); tv.vive(vivo); if (vivo && !jaViu('tv')) tv.liga();
    if (!calmo.matches && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      palco.addEventListener('pointermove', (e) => { const r = palco.getBoundingClientRect(); tv?.olha((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); });
      palco.addEventListener('pointerleave', () => tv?.olha(0, 0));
    }
  };
  document.fonts.load('46px Bungee').finally(() => (window.Tv3d ? comeca() : window.addEventListener('load', comeca, { once: true })));
}

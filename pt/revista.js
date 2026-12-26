/* Blog: a revista, com uma capa e um texto por página. Duas páginas abertas no desktop, uma por vez no celular.
   Páginas de número par (contando do zero) são frente de folha; as ímpares, verso. */
function revista() {
  const rev = $('.revista'); if (!rev) return;
  const todas = $$('.pagina', rev), estreita = matchMedia('(max-width: 899px)'), banca = $('.banca');
  let pags = todas, n = pags.length;
  const ultima = () => n % 2 ? n - 1 : n; // com capa e número par de textos, a última folha termina aberta
  let atual = 0, voando = false, puxa = null, abriu = false, remontar = false;
  const passo = () => estreita.matches ? 1 : 2;
  // No desktop, "atual" é a página da direita (par), e 0 é a capa fechada
  const acerta = (p) => estreita.matches ? Math.min(n - 1, Math.max(0, p)) : Math.min(ultima(), Math.max(0, Math.ceil(p / 2) * 2));
  const visiveis = (p) => estreita.matches ? [p] : [p - 1, p].filter((i) => i >= 0 && i < n);
  const lugar = (p) => p === 0 ? 'capa' : !estreita.matches && p === n ? 'fim' : 'meio';
  const [volta, segue] = $$('.folhear [data-vira]');
  // "28 e 24 de abril": as datas dos textos à vista
  const dias = (v) => { const d = v.map((i) => pags[i].dataset.dia), [a, b] = d.map((x) => x.split(' de ')); return b && a[1] === b[1] ? `${a[0]} e ${d[1]}` : d.join(' e '); };

  function arruma(p, anuncia = true) {
    const v = visiveis(p), sob = p === 0 ? (estreita.matches ? 1 : 2) : -1; // sob a capa, a página que aparece quando ela levanta
    pags.forEach((g, i) => { const on = v.includes(i); g.style.cssText = g.dataset.cor; g.toggleAttribute('data-fora', !on && i !== sob); g.inert = !on; });
    rev.dataset.lugar = lugar(p);
    if (!anuncia) return;
    $('.folhear p').textContent = p ? dias(v) : conta();
    const foco = document.activeElement, perdeu = !foco || foco === document.body || foco.closest('[inert]');
    volta.disabled = p === 0; segue.disabled = p === 0 || p >= (estreita.matches ? n - 1 : ultima());
    if (foco === volta && volta.disabled || foco === segue && segue.disabled || perdeu && abriu && !foco?.closest('.escolha')) (p === 0 ? $('.abrir') : segue.disabled ? volta : segue).focus({ preventScroll: true });
    consertar([p && `p=${v[0]}`, ...filtro()].filter(Boolean).join('&'));
  }

  /* A folha que vira: no desktop, a frente de uma e o verso da outra; no celular, a página gira pela lombada */
  function prepara(para) {
    const frente = para > atual, de = visiveis(atual), a = visiveis(para), cel = estreita.matches;
    const sobe = cel ? null : pags[frente ? de.at(-1) : a.at(-1)], desce = cel ? null : pags[frente ? a[0] : de[0]], gira = cel ? pags[frente ? atual : para] : null;
    abriu = true;
    const levantada = frente && atual === 0 ? new DOMMatrix(getComputedStyle(pags[0]).transform) : null;
    [...de, ...a].forEach((i) => pags[i].removeAttribute('data-fora'));
    (cel ? [gira] : [sobe, desce]).forEach((g) => { g.style.zIndex = 3; g.style.animation = g.style.transition = 'none'; }); banca.classList.remove('chegou');
    rev.dataset.lugar = lugar(para);
    const poe = (k) => { // k vai de 0 (aberta à direita) a 1 (virada)
      if (cel) { gira.style.transform = `rotateY(${-k * 105}deg)`; return; }
      sobe.style.transform = `rotateY(${-k * 180}deg)`; desce.style.transform = `rotateY(${180 - k * 180}deg)`;
    };
    // A capa pode já estar levantada: a virada parte desse ângulo
    const ini = levantada ? Math.max(0, Math.atan2(levantada.m13, levantada.m11) * 180 / Math.PI / (cel ? 105 : 180)) : 0;
    poe(frente ? ini : 1);
    return { para, frente, poe, ini, k: frente ? ini : 1 };
  }
  function termina(f, fim) {
    const alvo = fim ? (f.frente ? 1 : 0) : (f.frente ? 0 : 1), de = f.k, t0 = performance.now(), dura = 140 + 420 * Math.abs(alvo - de);
    voando = true;
    const quadro = (t) => {
      if (!rev.isConnected) return;
      const x = Math.min(1, (t - t0) / dura), e = 1 - (1 - x) ** 3; f.poe(de + (alvo - de) * e);
      if (x < 1) return requestAnimationFrame(quadro);
      voando = false; if (fim) atual = f.para; arruma(atual, fim); if (remontar) { remontar = false; monta(); }
    };
    requestAnimationFrame(quadro);
  }
  function vai(p) {
    p = acerta(p); if (voando || puxa?.f || p === atual) return;
    if (calmo.matches) { atual = p; arruma(p); return; }
    termina(prepara(p), true);
  }

  todas.forEach((g) => { g.dataset.cor = g.getAttribute('style') ?? ''; });
  /* A escolha monta a revista: ficam os textos dos temas marcados que cabem, em ordem, no tempo dado */
  const tempo = $('#minutos'), chaves = $$('.temas button'), cheio = +tempo.max, min = (g) => +g.dataset.min;
  const marcados = () => chaves.filter((b) => b.dataset.tema && b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.tema);
  const marca = (l) => chaves.forEach((b) => b.setAttribute('aria-pressed', b.dataset.tema ? l.includes(b.dataset.tema) : !l.length));
  function filtro() { const l = marcados(); return [l.length && `tema=${l.map(encodeURIComponent).join(',')}`, +tempo.value < cheio && `min=${tempo.value}`]; }
  function conta() { const s = pags.slice(1).reduce((a, g) => a + min(g), 0); return `${n === 2 ? '1 texto' : `${n - 1} textos`}, ${s} min de leitura`; }
  function separa() {
    const l = marcados(), doTema = todas.slice(1).filter((g) => !l.length || l.includes(g.dataset.tema)); let resta;
    tempo.min = Math.min(...doTema.map(min)); resta = +tempo.value; // o mínimo é o texto mais curto do tema: sempre cabe um
    $('.escolha output').textContent = `${tempo.value} min`; tempo.setAttribute('aria-valuetext', `${tempo.value} minutos`); tempo.style.setProperty('--cheio', `${(tempo.value - tempo.min) / (tempo.max - tempo.min) * 100}%`);
    pags = [todas[0], ...doTema.filter((g) => min(g) <= resta && (resta -= min(g), true))]; n = pags.length;
    const mudou = n !== rev.children.length || pags.some((g, i) => g !== rev.children[i]); if (mudou) rev.replaceChildren(...pags);
    const cor = (i) => pags[i]?.style.getPropertyValue('--tinta') || 'var(--noite)';
    pags.forEach((g, i) => { const c = $('.canto', g); c.style.setProperty('--sob', cor(i % 2 ? i - 2 : i + 2)); if (i === 1) c.style.setProperty('--sob', 'var(--mesa)'); c.style.setProperty('--sob-cel', cor(i + 1)); });
    return mudou;
  }
  // Fechada, a revista abre no primeiro texto escolhido; aberta, volta a ele
  function monta() {
    if (voando) { remontar = true; return; }
    const mudou = separa(); if (atual === 0) { arruma(0); return vai(passo()); }
    if (mudou) { atual = acerta(1); arruma(atual); if (!calmo.matches) rev.animate({ opacity: [.2, 1], translate: ['0 14px', '0 0'] }, { duration: 320, easing: 'cubic-bezier(.16, 1, .3, 1)' }); } else arruma(atual);
  }
  chaves.forEach((b) => b.addEventListener('click', () => { const t = b.dataset.tema, l = marcados(); marca(!t ? [] : l.includes(t) ? l.filter((x) => x !== t) : [...l, t]); monta(); }));
  tempo.addEventListener('input', () => { if (atual) monta(); else if (!voando) { separa(); arruma(0); } }); tempo.addEventListener('change', monta);
  $('.escolha').addEventListener('submit', (e) => e.preventDefault());

  const abre = consulta(), t = abre.get('texto'), temaUrl = (abre.get('tema') ?? '').split(',').filter((x) => chaves.some((b) => x && b.dataset.tema === x));
  if (!t) { marca(temaUrl); if (+abre.get('min')) tempo.value = +abre.get('min'); } separa();
  const i = t ? pags.findIndex((g) => g.dataset.texto === t) : Math.trunc(+abre.get('p')) || 0;
  banca.classList.add('dobrada', 'chegou'); atual = acerta(i); arruma(atual);
  $$('[data-vira]').forEach((b) => b.addEventListener('click', () => vai(atual + b.dataset.vira * passo())));
  todas.forEach((g) => $('.canto', g).addEventListener('click', () => vai(atual + (estreita.matches ? 1 : pags.indexOf(g) % 2 ? -2 : 2))));
  estreita.addEventListener('change', () => { if (rev.isConnected) { const v = Math.min(atual, n - 1); atual = acerta(v); arruma(atual); } });
  const tecla = (e) => { if (!rev.isConnected) return removeEventListener('keydown', tecla); if (e.target.matches?.('input') || e.altKey || e.metaKey || e.ctrlKey) return; const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); vai(atual + d * passo()); } };
  addEventListener('keydown', tecla);

  /* Arrastar vira a folha junto com o dedo; o clique que sobra do arrasto não abre o texto */
  let arrastou = false;
  rev.addEventListener('pointerdown', (e) => { arrastou = false; if (!voando && !e.button) puxa = { x: e.clientX, y: e.clientY, t: e.timeStamp }; });
  rev.addEventListener('pointermove', (e) => {
    if (!puxa) return; const dx = e.clientX - puxa.x;
    if (!puxa.f) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(e.clientY - puxa.y)) return;
      const p = acerta(atual - Math.sign(dx) * passo()); arrastou = true; if (p === atual) { puxa = null; return; }
      rev.setPointerCapture(e.pointerId); if (calmo.matches) { puxa = null; vai(p); return; } puxa.f = prepara(p);
    }
    const f = puxa.f, larg = pags[0].offsetWidth * (estreita.matches ? 1 : 2);
    f.k = Math.min(1, Math.max(0, f.frente ? f.ini - dx / larg : 1 - dx / larg)); f.poe(f.k);
  });
  const solta = (e) => {
    if (!puxa) return; const { f, x, t: ini } = puxa; puxa = null; if (!f) return;
    const andou = f.frente ? f.k : 1 - f.k, certo = f.frente ? e.clientX < x : e.clientX > x;
    termina(f, e.type === 'pointerup' && certo && (andou > .28 || Math.abs(e.clientX - x) / Math.max(1, e.timeStamp - ini) > .4));
  };
  rev.addEventListener('pointerup', solta); rev.addEventListener('pointercancel', solta);
  rev.addEventListener('dragstart', (e) => e.preventDefault());
  rev.addEventListener('click', (e) => { if (arrastou) { e.preventDefault(); e.stopPropagation(); arrastou = false; } }, true);
}

/* Blog: a revista. Duas páginas abertas no desktop, uma por vez no celular.
   Páginas de número par (contando do zero) são frente de folha; as ímpares, verso. */
function revista() {
  const rev = $('.revista'); if (!rev) return;
  const pags = $$('.pagina', rev), n = pags.length, estreita = matchMedia('(max-width: 899px)'), banca = $('.banca');
  let atual = 0, voando = false, puxa = null;
  const passo = () => estreita.matches ? 1 : 2;
  // No desktop, "atual" é a página da direita (par): 0 é a capa fechada e n, a contracapa
  const acerta = (p) => estreita.matches ? Math.min(n - 1, Math.max(0, p)) : Math.min(n, Math.max(0, Math.ceil(p / 2) * 2));
  const visiveis = (p) => estreita.matches ? [p] : [p - 1, p].filter((i) => i >= 0 && i < n);
  const nome = (i) => i === 0 ? 'Capa' : i === n - 1 ? 'Contracapa' : pags[i].dataset.nome ?? pags[i].getAttribute('aria-label');

  function arruma(p, anuncia = true) {
    const v = visiveis(p);
    pags.forEach((g, i) => { const on = v.includes(i); g.style.cssText = `${g.dataset.cor}`; g.toggleAttribute('data-fora', !on); g.inert = !on; });
    rev.dataset.lugar = estreita.matches ? 'meio' : p === 0 ? 'capa' : p === n ? 'fim' : 'meio';
    if (!anuncia) return;
    const t = nome(v[0]);
    $('.folhear p').textContent = t;
    const [volta, vai] = $$('[data-vira]'); volta.disabled = p === 0; vai.disabled = p >= (estreita.matches ? n - 1 : n);
    for (const b of [volta, vai]) if (b.disabled && b === document.activeElement) (b === volta ? vai : volta).focus();
    consertar(p ? `p=${v[0]}` : '');
  }

  /* A folha que vira: no desktop, a frente de uma e o verso da outra; no celular, a página gira pela lombada */
  function prepara(para) {
    const frente = para > atual, de = visiveis(atual), a = visiveis(para), cel = estreita.matches;
    const sobe = cel ? null : pags[frente ? de.at(-1) : a.at(-1)], desce = cel ? null : pags[frente ? a[0] : de[0]], gira = cel ? pags[frente ? atual : para] : null;
    [...de, ...a].forEach((i) => pags[i].removeAttribute('data-fora'));
    (cel ? [gira] : [sobe, desce]).forEach((g) => { g.style.zIndex = 3; });
    if (frente) rev.dataset.lugar = !cel && para === n ? 'fim' : 'meio'; else rev.dataset.lugar = !cel && para === 0 ? 'capa' : 'meio';
    const poe = (k) => { // k vai de 0 (aberta à direita) a 1 (virada)
      if (cel) { gira.style.transform = `rotateY(${-k * 105}deg)`; return; }
      sobe.style.transform = `rotateY(${-k * 180}deg)`; desce.style.transform = `rotateY(${180 - k * 180}deg)`;
    };
    return { para, frente, poe, k: frente ? 0 : 1 };
  }
  function termina(f, fim) {
    const alvo = fim ? (f.frente ? 1 : 0) : (f.frente ? 0 : 1), de = f.k, t0 = performance.now(), dura = 140 + 420 * Math.abs(alvo - de);
    voando = true;
    const quadro = (t) => {
      if (!rev.isConnected) return;
      const x = Math.min(1, (t - t0) / dura), e = 1 - (1 - x) ** 3; f.poe(de + (alvo - de) * e);
      if (x < 1) return requestAnimationFrame(quadro);
      voando = false; if (fim) atual = f.para; arruma(atual, fim);
    };
    requestAnimationFrame(quadro);
  }
  function vai(p) {
    p = acerta(p); if (voando || puxa?.f || p === atual) return;
    if (calmo.matches) { atual = p; arruma(p); return; }
    termina(prepara(p), true);
  }

  pags.forEach((g) => { g.dataset.cor = g.getAttribute('style') ?? ''; });
  const abre = consulta(), t = abre.get('texto'), i = t ? pags.findIndex((g) => g.dataset.texto === t) + (estreita.matches ? 1 : 0) : Math.trunc(+abre.get('p')) || 0;
  banca.classList.add('dobrada'); atual = acerta(i); arruma(atual);
  $$('[data-vira]').forEach((b) => b.addEventListener('click', () => vai(atual + b.dataset.vira * passo())));
  $$('[data-ir]').forEach((a) => a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); e.stopPropagation(); vai(+a.dataset.ir); }));
  estreita.addEventListener('change', () => { if (rev.isConnected) { const v = Math.min(atual, n - 1); atual = acerta(v); arruma(atual); } });
  const tecla = (e) => { if (!rev.isConnected) return removeEventListener('keydown', tecla); if (e.target.matches?.('input') || e.altKey || e.metaKey || e.ctrlKey) return; const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); vai(atual + d * passo()); } };
  addEventListener('keydown', tecla);

  /* Arrastar vira a folha junto com o dedo; tocar na margem de fora também vira */
  let arrastou = false;
  rev.addEventListener('pointerdown', (e) => { arrastou = false; if (!voando && !e.button && !e.target.closest('input')) puxa = { x: e.clientX, y: e.clientY, t: e.timeStamp }; });
  rev.addEventListener('pointermove', (e) => {
    if (!puxa) return; const dx = e.clientX - puxa.x;
    if (!puxa.f) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(e.clientY - puxa.y)) return;
      const p = acerta(atual - Math.sign(dx) * passo()); arrastou = true; if (p === atual) { puxa = null; return; }
      rev.setPointerCapture(e.pointerId); if (calmo.matches) { puxa = null; vai(p); return; } puxa.f = prepara(p);
    }
    const f = puxa.f, larg = pags[0].offsetWidth * (estreita.matches ? 1 : 2);
    f.k = Math.min(1, Math.max(0, f.frente ? -dx / larg : 1 - dx / larg)); f.poe(f.k);
  });
  const solta = (e) => {
    if (!puxa) return; const { f, x, t: ini } = puxa; puxa = null; if (!f) return;
    const andou = f.frente ? f.k : 1 - f.k, certo = f.frente ? e.clientX < x : e.clientX > x;
    termina(f, e.type === 'pointerup' && certo && (andou > .28 || Math.abs(e.clientX - x) / Math.max(1, e.timeStamp - ini) > .4));
  };
  rev.addEventListener('pointerup', solta); rev.addEventListener('pointercancel', solta);
  rev.addEventListener('click', (e) => {
    if (arrastou) { e.preventDefault(); e.stopPropagation(); arrastou = false; return; }
    if (e.target.closest('a, button, input, label')) return;
    const g = e.target.closest('.pagina'); if (!g) return; const i = pags.indexOf(g), r = g.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
    if (i === 0) vai(passo()); else if (estreita.matches ? x > .82 : i % 2 === 0 && x > .8) vai(atual + passo()); else if (estreita.matches ? x < .18 : i % 2 && x < .2) vai(atual - passo());
  }, true);

  /* O que se faz nas páginas */
  const tempo = $('#minutos'), itens = $$('.indice [data-min]');
  const mede = () => {
    let soma = 0, q = 0; itens.forEach((li) => { const m = +li.dataset.min, cabe = soma + m <= +tempo.value; li.classList.toggle('riscado', !cabe); if (cabe) { soma += m; q += 1; } });
    $('.minutos output').textContent = `${tempo.value} min`; tempo.setAttribute('aria-valuetext', `${tempo.value} minutos`); tempo.style.setProperty('--cheio', `${(tempo.value - tempo.min) / (tempo.max - tempo.min) * 100}%`);
    $('.minutos [role=status]').textContent = q === itens.length ? 'Dá para ler a edição inteira.' : `${q === 1 ? 'Cabe 1 texto' : `Cabem ${q} textos`}, ${soma} min de leitura. O Leia-me risca o resto.`;
  };
  tempo.addEventListener('input', mede); mede();
  const modos = $$('.modos button'), lida = $('.fita-lida'), frases = JSON.parse(lida.dataset.modos);
  modos.forEach((b, i) => b.addEventListener('click', () => { modos.forEach((x) => x.setAttribute('aria-pressed', x === b)); lida.textContent = frases[i]; if (!calmo.matches) lida.animate({ clipPath: ['inset(0 100% 0 0)', 'inset(0)'] }, { duration: 260, easing: 'steps(8)' }); }));
  const casosDificeis = $$('.teste input'); casosDificeis.forEach((c) => c.addEventListener('change', () => { $('.aviao-arte').dataset.passou = casosDificeis.filter((x) => x.checked).length; }));
  $$('.riscar button').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));
}

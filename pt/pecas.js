/* Início: tocar numa carreira faz a cor dela crescer até cobrir a abertura, com o conteúdo por dentro. */
/* Quanto o polígono precisa crescer, a partir do próprio centro, para cobrir a caixa toda */
function cobre(ps, w, h) {
  const c = [0, 1].map((i) => ps.reduce((s, p) => s + p[i], 0) / ps.length);
  const k = Math.max(...ps.map(([x1, y1], i) => {
    const [x2, y2] = ps[(i + 1) % ps.length], dist = ([x, y]) => (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1);
    return Math.max(...[[0, 0], [w, 0], [w, h], [0, h]].map((q) => 1 - dist(q) / dist(c)));
  }));
  return ps.map((p) => p.map((v, i) => c[i] + (v - c[i]) * k * 1.02));
}

function carreiras() {
  const palco = $('.abertura'); if (!palco) return;
  const textoDe = $('.abertura-texto', palco), paineis = $$('.frente', palco), pecas = $$('.peca', palco), painel = (k) => $(`#frente-${k}`), trocas = $$('.trocas button', palco);
  let aberta = '', animando = null;
  const poligono = (ps) => `polygon(${ps.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(', ')})`;
  /* A forma tocada, em pixels, do ponto de vista do painel que vai crescer: tela da TV ou glifo do botão */
  const GLIFO = { prod: [[.5, .08], [.96, .92], [.04, .92]], cont: [[.08, .08], [.92, .08], [.92, .92], [.08, .92]], pesq: [[.5, .04], [.96, .5], [.5, .96], [.04, .5]] };
  const forma = (k, el, p) => {
    const r = p.getBoundingClientRect();
    const e = el.getBoundingClientRect(); return (el.closest('.tela')?.contorno ?? GLIFO[k]).map(([x, y]) => [e.left - r.left + x * e.width, e.top - r.top + y * e.height]);
  };
  const origemDe = (g) => g;
  const naTela = (k) => pecas.find((g) => g.dataset.peca === k && g.getBoundingClientRect().width);
  const estado = () => {
    paineis.forEach((p) => p.classList.toggle('aberta', p.dataset.frente === aberta));
    pecas.forEach((g) => g.setAttribute('aria-expanded', g.dataset.peca === aberta));
    trocas.forEach((b) => b.setAttribute('aria-pressed', b.dataset.troca === aberta));
    const p = aberta && painel(aberta), cobreTexto = p && p.getBoundingClientRect().top <= textoDe.getBoundingClientRect().top;
    $$('.cenario', palco).forEach((s) => s.toggleAttribute('inert', !!aberta)); palco.toggleAttribute('data-aberta', !!aberta); textoDe.toggleAttribute('inert', !!cobreTexto);
    consertar(aberta ? `frente=${aberta}` : '');
  };
  const enquadra = (p) => { const y = p.getBoundingClientRect().top; if (Math.abs(y - $('.topo').offsetHeight) > 8) p.scrollIntoView({ behavior: calmo.matches ? 'instant' : 'smooth', block: 'start' }); };
  const abre = async (k, origem) => {
    if (k === aberta) return; animando?.finish(); const p = painel(k), antes = aberta ? painel(aberta) : null, de = origem && !calmo.matches && forma(k, origem, p);
    antes?.classList.add('saindo'); aberta = k; estado(); palco.dispatchEvent(new CustomEvent('carreira', { detail: k })); p.focus({ preventScroll: true }); enquadra(p);
    if (de) {
      const a = animando = p.animate({ clipPath: [poligono(de), poligono(cobre(de, p.offsetWidth, p.offsetHeight))] }, { duration: 480, easing: 'cubic-bezier(.5, .05, .5, .9)' });
      $$('.frente-dentro > *', p).forEach((e, i) => e.animate({ opacity: [0, 1], transform: ['translateY(20px)', 'none'] }, { duration: 300, delay: 200 + i * 50, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards' }));
      await a.finished.catch(() => {});
    }
    antes?.classList.remove('saindo');
  };
  const fecha = async () => {
    if (!aberta) return; animando?.finish(); const k = aberta, p = painel(k), alvo = naTela(k);
    p.classList.add('saindo'); aberta = ''; estado(); alvo?.focus({ preventScroll: true });
    if (alvo && !calmo.matches) {
      const ate = forma(k, origemDe(alvo), p), a = animando = p.animate({ clipPath: [poligono(cobre(ate, p.offsetWidth, p.offsetHeight)), poligono(ate)] }, { duration: 340, easing: 'cubic-bezier(.3, .4, .3, 1)', fill: 'forwards' });
      await a.finished.catch(() => {}); a.cancel(); if (animando === a) animando = null; // finish() reviveria a animação cancelada
    }
    p.classList.remove('saindo');
  };
  pecas.forEach((g) => {
    g.setAttribute('role', 'button'); g.setAttribute('aria-controls', `frente-${g.dataset.peca}`);
    g.addEventListener('click', (e) => { e.preventDefault(); abre(g.dataset.peca, origemDe(g)); });
    g.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); abre(g.dataset.peca, origemDe(g)); } });
  });
  $$('[data-ir]', palco).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); const g = naTela(a.dataset.ir); abre(a.dataset.ir, g && origemDe(g)); }));
  trocas.forEach((b) => b.addEventListener('click', () => abre(b.dataset.troca, $('.glifo', b))));
  $$('.fechar', palco).forEach((b) => b.addEventListener('click', fecha));
  palco.addEventListener('keydown', (e) => { if (e.key === 'Escape' && aberta) { e.stopPropagation(); fecha(); } });
  const pedida = consulta().get('frente'); if (ORDEM.includes(pedida)) { aberta = pedida; estado(); }
  if (aberta) palco.dispatchEvent(new CustomEvent('carreira', { detail: aberta }));
}

const jaViu = (nome) => { try { const v = !!sessionStorage.getItem(nome); sessionStorage.setItem(nome, 1); return v; } catch { return true; } };

/* Passa sozinho de tempos em tempos. Espera enquanto o ponteiro, o foco ou uma carreira aberta pedem calma; para de vez quando alguém assume */
function rodizio(palco, passa, cada, aoMudar) {
  const botao = $('[data-pausa]', palco), zona = $('.cenario', palco); let ligado = true, preso = false, porTab = false, proxima = performance.now() + cada * .7;
  const mostra = () => { botao.textContent = ligado ? FALA.pausar : FALA.retomar; };
  /* Quem chega à tela com Tab lê o canal com calma; o foco devolvido ao fechar uma carreira não segura a troca */
  zona.addEventListener('keyup', (e) => { if (e.key === 'Tab') porTab = !!e.target.closest('.tela'); }); zona.addEventListener('focusout', () => { porTab = false; });
  /* Só o botão desliga a troca. Mexer na TV ou abrir uma carreira apenas adia a próxima. Com animações reduzidas ela continua, em corte seco */
  const relogio = setInterval(() => {
    if (!palco.isConnected) return clearInterval(relogio); const agora = performance.now();
    if (!ligado || preso || palco.hasAttribute('data-aberta') || porTab) proxima = Math.max(proxima, agora + cada / 2);
    else if (agora >= proxima) { proxima = agora + cada; passa(); }
  }, 100);
  botao.addEventListener('click', () => { ligado = !ligado; proxima = performance.now() + cada / 2; mostra(); aoMudar(ligado); }); mostra();
  return { adia() { proxima = performance.now() + cada * 1.3; }, prende(sim) { preso = sim; } };
}

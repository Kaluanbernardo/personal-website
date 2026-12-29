const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
let consulta = () => new URLSearchParams(location.search); // rotas.js troca, no arquivo único
let consertar = (q) => history.replaceState(history.state, '', q ? `?${q}` : location.pathname);

/* A foto do cartão vira a capa do projeto. Em outras passagens, a capa não viaja. */
function capa(destino, origem) {
  $$('.projeto-topo img, .projeto-nome, [data-capa]').forEach((i) => { i.style.viewTransitionName = 'none'; });
  const img = /projeto-/.test(destino) && origem && $('img', origem);
  if (img) { img.dataset.capa = ''; img.style.viewTransitionName = 'capa'; }
}
let clicado = null;
document.addEventListener('click', (e) => { clicado = e.target.closest?.('main a') ?? null; });
addEventListener('pageswap', (e) => { if (e.viewTransition) capa(e.activation?.entry?.url ?? '', clicado); });
addEventListener('pageshow', (e) => { if (e.persisted) { clicado = null; $$('[data-capa], .projeto-topo img, .projeto-nome').forEach((i) => { i.style.viewTransitionName = ''; }); } });

/* Filtros: portfólio por frente (?area=) */
function filtros() {
  const grupo = $('.filtro'); if (!grupo) return;
  const botoes = $$('button', grupo), itens = $$('main [data-area]');
  const aplica = (v) => {
    botoes.forEach((b) => b.setAttribute('aria-pressed', b.dataset.filtro === v));
    itens.forEach((i) => { i.hidden = !!v && i.dataset.area !== v; });
  };
  const pedida = consulta().get('area');
  if (botoes.some((b) => b.dataset.filtro === pedida)) aplica(pedida);
  botoes.forEach((b) => b.addEventListener('click', () => { aplica(b.dataset.filtro); consertar(b.dataset.filtro ? `area=${b.dataset.filtro}` : ''); }));
}

/* Currículo: o link da home para um cargo (?cargo=) rola até ele, abre e marca */
function curriculo() {
  const caixa = $('.varais'); if (!caixa) return;
  const vira = (b, on) => { b.setAttribute('aria-expanded', on); $('.frente-c', b.parentNode).setAttribute('aria-hidden', on); $('.verso-c', b.parentNode).setAttribute('aria-hidden', !on); };
  caixa.classList.add('viram');
  $$('.virar', caixa).forEach((b) => { b.hidden = false; vira(b, false); b.addEventListener('click', () => vira(b, b.getAttribute('aria-expanded') !== 'true')); });

  const id = consulta().get('cargo'), li = id && document.getElementById(id); if (!li?.closest('.percurso')) return;
  setTimeout(() => { li.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' }); const b = $('.virar', li); if (b) vira(b, true); li.classList.add('achado'); });
}

/* Currículo: cada varal corre para o lado. O dedo usa a rolagem do navegador; botões, setas do teclado e
   arrasto do mouse levam ao mesmo lugar. O passo é o tanto de crachás inteiros à vista: um no celular, três no desktop */
function varais() {
  $$('.area-varal').forEach((area) => {
    const corda = $('.varal', area), itens = [...corda.children], painel = $('.correr', area), conta = $('p', painel), botoes = $$('button', painel);
    let de = 0, ate = 0, indo = null, relogio, puxa = null, arrastou = false;
    const lugar = (i) => itens[i].offsetLeft - itens[0].offsetLeft, fundo = () => corda.scrollWidth - corda.clientWidth;
    const mede = () => {
      const x = corda.scrollLeft, larg = corda.clientWidth; if (!larg) return;
      const vistos = itens.map((_, i) => i).filter((i) => itens[i].offsetLeft >= x - 4 && itens[i].offsetLeft + itens[i].offsetWidth <= x + larg + 4);
      painel.hidden = fundo() < 4;
      botoes.forEach((b) => b.setAttribute('aria-disabled', b.dataset.corre < 0 ? x < 4 : x > fundo() - 4));
      if (!vistos.length || (conta.firstChild && vistos[0] === de && vistos.at(-1) === ate)) return;
      de = vistos[0]; ate = vistos.at(-1);
      conta.innerHTML = `<span aria-hidden="true">${de === ate ? '' : `${de + 1}–`}${ate + 1}/${itens.length}</span><span class="so-voz">${FALA.crachas(de + 1, ate + 1, itens.length)}</span>`;
    };
    const parou = () => { indo = null; if (!puxa) corda.classList.remove('arrasta'); mede(); };
    const espera = () => { clearTimeout(relogio); relogio = setTimeout(parou, 160); };
    const vai = (i) => { indo = Math.max(0, Math.min(itens.length - 1, i)); corda.scrollTo({ left: Math.min(lugar(indo), fundo()), behavior: calmo.matches ? 'instant' : 'smooth' }); espera(); };
    const corre = (lado) => { if (lado < 0 ? corda.scrollLeft > 3 : corda.scrollLeft < fundo() - 3) vai((indo ?? de) + lado * (ate - de + 1)); };
    corda.addEventListener('scroll', () => { mede(); espera(); }, { passive: true });
    new ResizeObserver(mede).observe(corda);
    botoes.forEach((b) => b.addEventListener('click', () => corre(+b.dataset.corre)));
    area.addEventListener('keydown', (e) => { const lado = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!lado || painel.hidden || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); corre(lado); });
    corda.addEventListener('pointerdown', (e) => { arrastou = false; if (e.pointerType === 'mouse' && !e.button && !painel.hidden) puxa = { x: e.clientX, de: corda.scrollLeft }; });
    corda.addEventListener('pointermove', (e) => {
      if (!puxa) return; const dx = e.clientX - puxa.x; if (!arrastou && Math.abs(dx) < 8) return;
      if (!arrastou) { arrastou = true; corda.setPointerCapture(e.pointerId); corda.classList.add('arrasta'); }
      corda.scrollLeft = puxa.de - dx;
    });
    const solta = (e) => {
      if (!puxa) return; const dx = e.clientX - puxa.x; puxa = null; if (!arrastou) return;
      const x = corda.scrollLeft, passo = itens[0].offsetWidth; vai(dx < 0 ? Math.ceil(x / passo - .2) : Math.floor(x / passo + .2));
    };
    corda.addEventListener('pointerup', solta); corda.addEventListener('pointercancel', solta);
    corda.addEventListener('dragstart', (e) => e.preventDefault());
    corda.addEventListener('click', (e) => { if (arrastou && e.detail) { e.preventDefault(); e.stopPropagation(); } arrastou = false; }, true);
    mede();
  });
}

/* Portfólio: baralho que vai e volta. A carta de cima sai pela direita, para onde a seta aponta; a anterior entra por lá.
   Botões, setas do teclado e arrasto fazem o mesmo movimento, e k diz onde a carta está: 0 em cima do baralho, 1 fora dele */
function baralho() {
  const mesa = $('.mesa'); if (!mesa) return;
  const cartas = $$('.carta', mesa), conta = $('.passar p', mesa); let ordem = [...cartas], puxa = null, arrastou = false, voando = false;
  const arruma = () => ordem.forEach((c, p) => { c.style.setProperty('--p', p); c.toggleAttribute('data-topo', !p); c.tabIndex = p ? -1 : 0; c.toggleAttribute('inert', !!p); });
  const diz = () => { const n = cartas.indexOf(ordem[0]) + 1; conta.innerHTML = `<span aria-hidden="true">${n}/${cartas.length}</span><span class="so-voz"></span>`; $('.so-voz', conta).textContent = FALA.projeto(n, cartas.length, $('.etiqueta', ordem[0]).textContent); };
  const lugar = (k, volta) => ({ translate: `${k * 125}% ${-k * 6}%`, rotate: `${3 + k * 21}deg`, opacity: volta ? Math.min(1, (1 - k) * 5) : 1 });
  const limpa = (c) => { c.classList.remove('solta'); c.style.translate = c.style.rotate = c.style.opacity = ''; };
  const daVez = (lado) => ordem.at(lado > 0 ? 0 : -1);
  /* Leva a carta até o fim (ou de volta, se o arrasto foi curto) e só então refaz a ordem */
  async function passa(lado, k = lado > 0 ? 0 : 1, vale = true) {
    if (voando) return; voando = true;
    const c = daVez(lado), fim = (lado > 0) === vale ? 1 : 0, volta = lado < 0, comFoco = mesa.contains(document.activeElement) && document.activeElement.matches('.carta');
    if (!calmo.matches) { c.classList.add('solta'); await c.animate([lugar(k, volta), lugar(fim, volta)], { duration: 120 + 200 * Math.abs(fim - k), easing: fim ? 'cubic-bezier(.3, 0, .8, .4)' : 'cubic-bezier(.16, 1, .3, 1)' }).finished.catch(() => {}); Object.assign(c.style, lugar(fim, volta)); }
    if (vale) { ordem = lado > 0 ? [...ordem.slice(1), c] : [c, ...ordem.slice(0, -1)]; arruma(); diz(); if (comFoco) ordem[0].focus({ preventScroll: true }); }
    limpa(c); voando = false;
  }
  arruma(); diz();
  $$('[data-passa]', mesa).forEach((b) => b.addEventListener('click', () => passa(+b.dataset.passa)));
  const tecla = (e) => {
    if (!mesa.isConnected) return removeEventListener('keydown', tecla);
    const lado = { ArrowRight: 1, ArrowLeft: -1 }[e.key], r = mesa.getBoundingClientRect(); if (!lado || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || e.target.matches?.('input, select, textarea') || r.bottom < 80 || r.top > innerHeight) return;
    e.preventDefault(); passa(lado);
  };
  addEventListener('keydown', tecla);
  cartas.forEach((c) => {
    c.addEventListener('pointerdown', (e) => { arrastou = false; if (c === ordem[0] && !voando && !e.button) puxa = { x: e.clientX, t: e.timeStamp, dx: 0 }; });
    c.addEventListener('pointermove', (e) => {
      if (!puxa) return;
      puxa.dx = e.clientX - puxa.x;
      if (!arrastou && Math.abs(puxa.dx) < 8) return;
      if (!arrastou) { arrastou = true; c.setPointerCapture(e.pointerId); }
      const lado = puxa.dx > 0 ? 1 : -1, larg = c.offsetWidth * 1.25, a = daVez(lado); if (puxa.lado && puxa.lado !== lado) limpa(daVez(puxa.lado));
      puxa.lado = lado; puxa.k = Math.min(1, Math.max(0, lado > 0 ? puxa.dx / larg : 1 + puxa.dx / larg)); a.classList.add('solta'); Object.assign(a.style, lugar(puxa.k, lado < 0));
    });
    const solta = (e) => {
      if (!puxa) return;
      const { dx, t, lado, k } = puxa, rapido = Math.abs(dx) / Math.max(1, e.timeStamp - t) > .5; puxa = null;
      if (lado) passa(lado, k, e.type === 'pointerup' && (Math.abs(dx) > c.offsetWidth * .3 || rapido));
    };
    c.addEventListener('pointerup', solta); c.addEventListener('pointercancel', solta);
    c.addEventListener('click', (e) => { if (arrastou) { e.preventDefault(); e.stopPropagation(); arrastou = false; } });
  });
}

/* Home: "Sobre" no menu, a faixa e o canal do retrato descem até o texto */
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href="#sobre"], .menu a[data-secao="sobre"][aria-current]'), alvo = $('#sobre');
  if (!a || !alvo || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault(); e.stopImmediatePropagation(); alvo.focus({ preventScroll: true }); alvo.scrollIntoView({ behavior: calmo.matches ? 'instant' : 'smooth', block: 'start' });
});

/* Peças comuns às demonstrações dos dois idiomas */
const escapa = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const opcoes = (lista, sel = -1) => `<div class="opcoes">${lista.map((t, i) => `<button type="button" data-n="${i}" aria-pressed="${i === sel}">${t}</button>`).join('')}</div>`;
const ligar = (el, sel, ao) => $$(sel, el).forEach((b) => b.addEventListener('click', () => { ao(+b.dataset.n); }));
const refoco = (el, n) => $$('[data-n]', el)[n]?.focus();

/* Projeto: demonstração e abas */
function projeto() {
  const el = $('[data-demo]'); if (!el) return;
  const d = demos[+el.dataset.demo]; $('[data-ajuda]').textContent = d.ajuda; d.roda(el);
  const abas = $$('[role="tab"]');
  const vai = (n, foco) => abas.forEach((a, i) => { const s = i === n; a.setAttribute('aria-selected', s); a.tabIndex = s ? 0 : -1; $(`#${a.getAttribute('aria-controls')}`).hidden = !s; if (s && foco) a.focus(); });
  abas.forEach((a, i) => {
    a.addEventListener('click', () => vai(i));
    a.addEventListener('keydown', (e) => { const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: abas.length - 1 }[e.key]; if (n !== undefined) { e.preventDefault(); vai((n + abas.length) % abas.length, true); } });
  });
}

/* Texto do blog: quanto já foi lido */
function progresso() {
  $('.progresso')?.remove();
  const art = $('.artigo'); if (!art) return;
  const b = document.createElement('div'); b.className = 'progresso'; b.setAttribute('aria-hidden', 'true'); document.body.append(b);
  const mede = () => { const r = art.getBoundingClientRect(); b.style.scale = `${Math.min(1, Math.max(0, (56 - r.top) / Math.max(1, r.height - innerHeight + 56)))} 1`; };
  removeEventListener('scroll', progresso.mede); progresso.mede = mede; addEventListener('scroll', mede, { passive: true }); mede();
}

function iniciar() { filtros(); revista(); varais(); curriculo(); televisao(); carreiras(); baralho(); projeto(); progresso(); }

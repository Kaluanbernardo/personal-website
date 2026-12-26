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

/* Filtros: portfólio por frente (?area=), blog por assunto */
function filtros() {
  const grupo = $('.filtro'); if (!grupo) return;
  const botoes = $$('button', grupo), itens = $$('main [data-area], main [data-tag]'), porArea = !!$('main [data-area]');
  const aplica = (v) => {
    botoes.forEach((b) => b.setAttribute('aria-pressed', b.dataset.filtro === v));
    itens.forEach((i) => { i.hidden = !!v && (i.dataset.area ?? i.dataset.tag) !== v; });
    minutos();
  };
  const pedida = consulta().get('area');
  if (porArea && botoes.some((b) => b.dataset.filtro === pedida)) aplica(pedida);
  botoes.forEach((b) => b.addEventListener('click', () => { aplica(b.dataset.filtro); if (porArea) consertar(b.dataset.filtro ? `area=${b.dataset.filtro}` : ''); }));
}

/* Blog: quantos textos da lista cabem no tempo de quem lê, na ordem em que aparecem */
function minutos() {
  const r = $('#minutos'); if (!r) return;
  const tag = $('.filtro [aria-pressed="true"]')?.dataset.filtro ?? '', todos = $$('.linhas [data-min]').filter((li) => !tag || li.dataset.tag === tag);
  let soma = 0, n = 0;
  todos.forEach((li) => { const m = +li.dataset.min, cabe = soma + m <= +r.value; li.hidden = !cabe; if (cabe) { soma += m; n += 1; } });
  $('.minutos output').textContent = `${r.value} min`; r.setAttribute('aria-valuetext', `${r.value} minutos`);
  r.style.setProperty('--cheio', `${(r.value - r.min) / (r.max - r.min) * 100}%`);
  const t = n === 1 ? '1 texto' : `${n} textos`;
  $('.minutos [role=status]').textContent = !todos.length ? 'Só o texto em destaque trata deste assunto.' : !n ? `O texto mais curto deste assunto tem ${Math.min(...todos.map((li) => +li.dataset.min))} min.` : n === todos.length ? (n === 1 ? 'Cabe o único texto da lista.' : `Cabem os ${t} da lista.`) : `${n === 1 ? 'Cabe' : 'Cabem'} ${t}, ${soma} min de leitura.`;
  r.oninput = minutos;
}

/* Currículo: o link da home para um cargo (?cargo=) rola até ele, abre e marca */
function curriculo() {
  const id = consulta().get('cargo'), li = id && $('.percurso') && document.getElementById(id); if (!li || !li.closest('.percurso')) return;
  setTimeout(() => { const d = $('details', li); if (d) d.open = true; li.scrollIntoView({ behavior: 'instant', block: 'start' }); li.classList.add('achado'); });
}

/* Portfólio: baralho de projetos. Arrastar ou apertar o botão passa a carta de cima. */
function baralho() {
  const mesa = $('.mesa'); if (!mesa) return;
  let ordem = $$('.carta', mesa), giro = 0, puxa = null, arrastou = false, voando = false;
  const arruma = () => ordem.forEach((c, p) => { c.style.setProperty('--p', p); c.toggleAttribute('data-topo', !p); c.tabIndex = p ? -1 : 0; c.toggleAttribute('inert', !!p); });
  const limpa = (c) => { c.classList.remove('solta'); c.style.translate = c.style.rotate = ''; };
  async function passa(lado = 1) {
    if (voando) return; voando = true;
    const c = ordem[0];
    if (!calmo.matches) await c.animate({ translate: `${lado * 120}% -6%`, rotate: `${lado * 18}deg` }, { duration: 260, easing: 'cubic-bezier(.3, 0, .8, .4)' }).finished.catch(() => {});
    limpa(c); ordem = [...ordem.slice(1), c]; giro += lado; mesa.style.setProperty('--giro', giro); arruma(); voando = false;
  }
  arruma();
  $('.passar', mesa).addEventListener('click', () => passa());
  ordem.forEach((c) => {
    c.addEventListener('pointerdown', (e) => { arrastou = false; if (c === ordem[0] && !voando && !e.button) puxa = { x: e.clientX, t: e.timeStamp, dx: 0 }; });
    c.addEventListener('pointermove', (e) => {
      if (!puxa) return;
      puxa.dx = e.clientX - puxa.x;
      if (!arrastou && Math.abs(puxa.dx) < 8) return;
      if (!arrastou) { arrastou = true; c.setPointerCapture(e.pointerId); c.classList.add('solta'); }
      c.style.translate = `${puxa.dx}px 0`; c.style.rotate = `${3 + puxa.dx / 14}deg`;
    });
    const solta = (e) => {
      if (!puxa) return;
      const { dx, t } = puxa, rapido = Math.abs(dx) / Math.max(1, e.timeStamp - t) > .5; puxa = null;
      if (!arrastou) return;
      if (e.type === 'pointerup' && (Math.abs(dx) > c.offsetWidth * .3 || rapido)) passa(Math.sign(dx)); else limpa(c);
    };
    c.addEventListener('pointerup', solta); c.addEventListener('pointercancel', solta);
    c.addEventListener('click', (e) => { if (arrastou) { e.preventDefault(); e.stopPropagation(); arrastou = false; } });
  });
}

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

function iniciar() { filtros(); minutos(); curriculo(); televisao(); carreiras(); baralho(); projeto(); progresso(); }

/* Versão de um arquivo só: cada página é um <template> e o endereço é #/pagina?consulta */
{
  const parte = () => { const [r, q = ''] = location.hash.replace(/^#\/?/, '').split('?'); return { r: r || 'index', q }; };
  const base = (r) => $(`template[data-rota="${r}"]`) ?? $('template[data-rota="index"]');
  const alturas = new Map(); let atual = null, porLink = false;
  history.scrollRestoration = 'manual';
  consulta = () => new URLSearchParams(parte().q);
  consertar = (q) => { const h = `#/${parte().r}${q ? `?${q}` : ''}`; history.replaceState(null, '', h); atual = h; };
  function troca(t, y) {
    const html = document.documentElement, main = $('#conteudo');
    main.replaceChildren(t.content.cloneNode(true));
    $$('[data-src]', main).forEach((i) => { i.src = IMG[i.dataset.src]; });
    $$('[data-srcset]', main).forEach((i) => { i.srcset = IMG[i.dataset.srcset]; });
    $$('[data-href]', main).forEach((i) => { i.setAttribute('href', IMG[i.dataset.href]); });
    for (const k of ['secao', 'glifo', 'chao']) html.dataset[k] = t.dataset[k];
    html.style.cssText = t.dataset.estilo; document.title = t.dataset.titulo;
    const s = { publicacoes: 'curriculo', inicio: 'sobre' }[t.dataset.secao] ?? t.dataset.secao;
    $$('.menu a').forEach((a) => a.toggleAttribute('aria-current', false) || (a.dataset.secao === s && a.setAttribute('aria-current', 'page')));
    iniciar(); scrollTo({ top: y, behavior: 'instant' });
  }
  async function mostra() {
    if (location.hash && !location.hash.startsWith('#/')) return;
    const novo = location.hash || '#/', t = base(parte().r); if (novo === atual) return;
    const y = porLink ? 0 : alturas.get(novo) ?? 0, primeira = atual === null; atual = novo;
    if (primeira || !document.startViewTransition || calmo.matches) { troca(t, y); if (!primeira) $('#conteudo').focus({ preventScroll: true }); porLink = false; return; }
    capa(novo, porLink ? clicado : null); porLink = false;
    const v = document.startViewTransition(() => troca(t, y));
    v.ready.catch(() => {}); v.finished.catch(() => {}).finally(() => $('#conteudo').focus({ preventScroll: true }));
  }
  document.addEventListener('click', (e) => { const a = e.target.closest?.('a[href^="#/"]'); if (a) { alturas.set(atual, scrollY); porLink = a.getAttribute('href') !== atual; if (!porLink) scrollTo({ top: 0, behavior: 'smooth' }); } });
  document.addEventListener('scrollend', () => { if (atual) alturas.set(atual, scrollY); });
  addEventListener('hashchange', mostra); mostra();
}

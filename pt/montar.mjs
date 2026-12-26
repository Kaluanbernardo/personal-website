/* Monta as páginas do site (site/*.html) e a versão de um arquivo só, para abrir em qualquer lugar.
   Uso: node montar.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { casos, textos, pubs, cargos, formacao } from './dados.mjs';
const R = import.meta.dirname, le = (f) => fs.readFileSync(path.join(R, f), 'utf8');

/* Cor e glifo de cada seção, como no site atual */
const SECOES = {
  inicio: ['Início', 'star', 'papel'], portfolio: ['Portfólio', 'down', 'tomate'], curriculo: ['Currículo', 'triangle', 'sol'],
  publicacoes: ['Publicações', 'diamond', 'lima'], blog: ['Blog', 'square', 'cobalto'], sobre: ['Sobre', 'circle', 'menta'], contato: ['Fale comigo', 'spark', 'rosa'],
};
const MENU = ['portfolio', 'curriculo', 'blog', 'sobre', 'contato'];
const FRENTES = { prod: ['Produto', 'triangle', 'menta'], cont: ['Conteúdo', 'square', 'sol'], pesq: ['Pesquisa', 'diamond', 'lima'] };
const GLIFOS = {
  star: '<path d="M12 .8l3.09 7.03 7.66.67-5.79 5.06 1.72 7.49L12 17.1l-6.68 3.95 1.72-7.49L1.25 8.5l7.66-.67z"/>', circle: '<circle cx="12" cy="12" r="10"/>',
  triangle: '<path d="M12 2 23 22H1z"/>', diamond: '<path d="M12 1 23 12 12 23 1 12z"/>', down: '<path d="M1 2h22L12 22z"/>', square: '<rect x="2" y="2" width="20" height="20"/>',
  spark: '<path d="M12 0c.9 7.2 4.8 11.1 12 12-7.2.9-11.1 4.8-12 12-.9-7.2-4.8-11.1-12-12 7.2-.9 11.1-4.8 12-12z"/>',
};
const glifo = (n, c = '') => `<svg class="glifo ${c}" viewBox="0 0 24 24" aria-hidden="true">${GLIFOS[n]}</svg>`;
const tinta = (c) => `--tinta:var(--${c});--sobre:${c === 'cobalto' ? '#FFF' : 'var(--grafite)'}`;
const foto = (n, alt = '', extra = '') => `<img src="fotos/${n}.webp" alt="${alt}" ${n.endsWith('-v') ? 'width="832" height="1248"' : 'width="1280" height="720"'} ${extra}>`;
const LINKEDIN = 'https://www.linkedin.com/in/kaluanbernardo/', SUBSTACK = 'https://kaluanbernardo.substack.com', PDF = 'https://kaluan.tech/cv-pt.pdf', EMAIL = '';

/* A página nova aparece por dentro do glifo da seção */
function aberturas() {
  const roda = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * 2 * Math.PI - Math.PI / 2, i));
  const pt = (r) => (a) => [Math.cos(a) * r, Math.sin(a) * r];
  const formas = {
    circle: [roda(40, pt(1)), 1.1], square: [[[-1, -1], [1, -1], [1, 1], [-1, 1]], .8], diamond: [[[0, -1], [1, 0], [0, 1], [-1, 0]], 1.6],
    triangle: [[[0, -1.1], [1.1, .9], [-1.1, .9]], 2.6], down: [[[-1.1, -.9], [1.1, -.9], [0, 1.1]], 2.6],
    star: [roda(10, (a, i) => pt(i % 2 ? .45 : 1)(a)), 2.6], spark: [roda(40, (a, i) => pt([1, .8, .64, .53, .47, .45, .47, .53, .64, .8][i % 10])(a)), 2.6],
  };
  const pol = (ps, k, u) => `polygon(${ps.map(([x, y]) => `calc(50% + ${(x * k).toFixed(1)}${u}) calc(50% + ${(y * k).toFixed(1)}${u})`).join(', ')})`;
  return Object.entries(formas).map(([n, [ps, cobre]]) => `@keyframes abre-${n} { from { clip-path: ${pol(ps, 7, 'vmax')}; } to { clip-path: ${pol(ps, cobre * 100, 'vmax')}; } }
html[data-glifo="${n}"]::view-transition-new(root) { animation: abre-${n} .52s cubic-bezier(.45, .1, .8, .6) both; }`).join('\n');
}

const cabeca = (s, titulo, resumo, extra = '') => `<header class="cabeca"><div class="cabeca-texto"><h1>${titulo}</h1>${resumo ? `<p>${resumo}</p>` : ''}${extra}</div>${glifo(SECOES[s][1], 'gigante')}</header>`;
const cartaz = (c) => `<li data-area="${c.area}"><a class="cartaz" href="projeto-${c.id}.html" style="${tinta(c.cor)}"><span class="moldura-tv">${foto(c.foto, c.alt, 'loading="lazy"')}</span><h2>${c.nome}</h2><span class="resumo">${c.breve}</span><span class="area">${glifo(FRENTES[c.area][1])}${FRENTES[c.area][0]}</span></a></li>`;
const filtro = (rotulo, itens) => `<div class="filtro" role="group" aria-label="${rotulo}">${itens.map(([v, t, g], i) => `<button type="button" data-filtro="${v}" aria-pressed="${!i}">${g ? glifo(g) : ''}${t}</button>`).join('')}</div>`;
const porFrente = [['', 'Tudo'], ...Object.entries(FRENTES).map(([k, [n, g]]) => [k, n, g])];

/* ---------- Início ---------- */
const cargosDe = { // três cargos por frente, tirados do currículo; o último campo é o endereço do item lá
  prod: [['desde 2024', 'Product Manager', 'SENAI São Paulo', 'senai-sao-paulo'], ['2023 a 2024', 'Data Product Manager', 'Cortex', 'cortex'], ['2022 a 2023', 'Senior Product Manager', 'Vivo e Portal Terra', 'vivo-e-portal-terra']],
  cont: [['2021 a 2022', 'Executive Editor', 'CNN Brasil', 'cnn-brasil'], ['2020 a 2021', 'Editor-in-Chief', 'Gizmodo Brasil', 'gizmodo-brasil'], ['2018 a 2020', 'Repórter especial', 'UOL', 'uol']],
  pesq: [['desde 2024', 'Doutorado em Comunicação e Consumo', 'ESPM', 'espm'], ['2023 a 2024', 'Professor de Jornalismo Digital', 'FAPCOM', 'fapcom'], ['2019 a 2021', 'Professor de Jornalismo Digital', 'FMU FIAM-FAAM', 'fmu-fiamfaam']],
};
const CASAS = { prod: 'SENAI-SP, Cortex e Terra', cont: 'CNN Brasil, Gizmodo e UOL', pesq: 'ESPM, FAPCOM e FMU' };
const sobreFrente = {
  prod: ['Discovery, estratégia e produto digital para educação e mídia.', 'curriculo.html', 'Ver currículo completo'],
  cont: ['Redação e estratégia de conteúdo, da reportagem ao comando de equipes.', 'curriculo.html', 'Ver currículo completo'],
  pesq: ['Doutorado na ESPM e aulas de jornalismo digital em duas faculdades.', 'publicacoes.html', 'Ver publicações'],
};
const numeros = { // da home atual e do currículo, cada um com o seu universo
  prod: ['12+', 'produtos digitais no SENAI-SP, com 1 milhão de alunos e profissionais'],
  cont: ['2', 'redações em cargo de edição ou chefia: CNN Brasil e Gizmodo Brasil'],
  pesq: ['~200', 'alunos em sete disciplinas na FAPCOM'],
};
const obra = (titulo) => { const p = pubs.find((x) => x.titulo === titulo); return [p.titulo, `${p.onde}, ${p.ano}`, 'publicacoes.html']; };
const tutor = casos.find((x) => x.foto === 'tutor');
const destaque = {
  prod: ['Projeto fictício', 'tutor', tutor.nome, tutor.breve, `projeto-${tutor.id}.html`],
  cont: ['Reportagem fictícia', 'fase', ...obra('O bairro que virou fase de videogame')],
  pesq: ['Capítulo fictício', 'leitura', ...obra('Videogames e memória na América Latina')],
};
/* Currículo em crachás: um varal por frente. Cada item tem endereço, para a home apontar direto */
const ids = new Set();
const endereco = (nome) => { const id = nome.normalize('NFD').replace(/[^\w ]/g, '').toLowerCase().replace(/ /g, '-'); ids.add(id); return id; };
if (cargos.filter((c) => !c.estudo).length !== 14) throw new Error('a página diz catorze cargos');
const aba = (t) => `<span class="aba" aria-hidden="true">${t}<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 2v5h-5" fill="none" stroke="currentColor" stroke-width="2.5"/></svg></span>`;
const credencial = (c) => { const [, g, cor] = FRENTES[c.frente]; return `<li id="${endereco(c.casa)}" style="${tinta(cor)}"><article class="credencial"><span class="fitilho" aria-hidden="true"></span><time>${c.tempo}</time><div class="lados"><div class="lado frente-c">${glifo(g)}<h3>${c.casa}</h3><p class="papel">${c.papel}</p><p>${c.resultado}</p>${aba('Virar e ver detalhes')}</div><div class="lado verso-c"><h4>${c.casa}</h4><ul>${c.detalhes.map((d) => `<li>${d}</li>`).join('')}</ul>${aba('Voltar à frente')}</div></div><button type="button" class="virar" aria-expanded="false" aria-label="Detalhes: ${c.casa}" hidden></button></article></li>`; };
const varal = (k) => `<section class="area-varal" data-frente="${k}"><h2>${glifo(FRENTES[k][1])}${k === 'pesq' ? 'Pesquisa e docência' : FRENTES[k][0]}</h2><ol class="varal">${cargos.filter((c) => c.frente === k).map(credencial).join('')}</ol></section>`;
const estudos = formacao.trim().replace(/<li><b>(.*?)<\/b>/g, (_, b) => `<li id="${endereco(b)}"><b>${b}</b>`);
const varais = ['prod', 'pesq', 'cont'].map(varal).join('');
for (const [, , , id] of Object.values(cargosDe).flat()) if (!ids.has(id)) throw new Error(`cargo fora do currículo: ${id}`);

/* A TV: um modelo 3D (tv3d.js) por cima da página. O primeiro canal é o retrato; cada carreira tem o seu */
const { ORDEM, DIAL } = new Function(`${le('cartaz.js')}\n${le('tv.js')}\nreturn { ORDEM, DIAL };`)();
const CANAIS = [['', 'Kaluan', 'papel', 'kaluan', 'Product manager, jornalista e pesquisador'], ...ORDEM.map((k) => [k, FRENTES[k][0], FRENTES[k][2], k, CASAS[k]])];
const palco = `<canvas class="tv-viva" aria-hidden="true"></canvas>
  <div class="cenario sala"><img class="tv-parada" src="fotos/tv-kaluan.webp" alt="" width="1280" height="1216" data-canais="${CANAIS.map((c) => `tv-${c[3]}`).join(' ')}">
    <div class="tela">${CANAIS.map(([k, nome, cor, img, sub], i) => `<a class="canal${k ? ' peca' : ''}" ${k ? `href="#frente-${k}" data-peca="${k}"` : 'href="sobre.html"'} ${i ? 'inert' : ''} data-imagem="canal-${img}" data-nome="${nome}" style="${tinta(cor)}" aria-label="${k ? `${nome}: ${sub}` : 'Kaluan Bernardo: conheça a minha história'}"></a>`).join('')}</div>
    <button type="button" class="seletor" aria-label="Girar o seletor: próximo canal"></button></div>
  <div class="controle"><p class="ajustes"><button type="button" data-pausa>Pausar TV</button></p><p class="no-ar" aria-live="polite"></p></div>`;
const trocas = `<div class="trocas" role="group" aria-label="Trocar de carreira">${ORDEM.map((k) => `<button type="button" data-troca="${k}" aria-pressed="false">${glifo(FRENTES[k][1])}<span>${FRENTES[k][0]}</span></button>`).join('')}</div>`;
const frente = (k) => {
  const [nome, , cor] = FRENTES[k], [resumo, href, mais] = sobreFrente[k], [num, universo] = numeros[k], [tipo, img, titulo, sub, para] = destaque[k];
  return `<article class="frente" id="frente-${k}" data-frente="${k}" tabindex="-1" aria-labelledby="t-${k}" style="${tinta(cor)}">
  <div class="frente-topo">${trocas}<button type="button" class="fechar">Fechar</button></div>
  <div class="frente-dentro">
    <h2 id="t-${k}">${nome}</h2>
    <div class="frente-fala"><p class="frente-resumo">${resumo}</p><p class="numero"><b>${num}</b><span>${universo}</span></p></div>
    <ul class="cargos-curtos">${cargosDe[k].map(([t, r, o, id]) => `<li><a href="curriculo.html?cargo=${id}"><time>${t}</time><b>${r}</b><span>${o}</span></a></li>`).join('')}</ul>
    <a class="destaque" href="${para}">${foto(img, '', 'loading="lazy"')}<span><small>${tipo}</small><b>${titulo}</b>${sub}</span></a>
    <a class="botao" href="${href}">${mais}</a>
  </div>
</article>`;
};
const inicio = `<section class="abertura">
  <div class="abertura-texto">
    <h1>Kaluan <span class="linha">Bernardo</span></h1>
    <p>Transito entre ${Object.entries(FRENTES).map(([k, [n, , c]], i) => `${['', ', ', ' e '][i]}<a class="marca-texto" href="#frente-${k}" data-ir="${k}" style="${tinta(c)}">${n.toLowerCase()}</a>`).join('')} desde 2012.</p>
  </div>
  ${palco}
  ${ORDEM.map(frente).join('')}
</section>`;

/* ---------- Portfólio ---------- */
const mesa = `<div class="mesa">
  <div class="baralho">${[...casos].reverse().map((c, i) => `<a class="carta" data-n="${i}" href="projeto-${c.id}.html" draggable="false" style="${tinta(c.cor)}">${foto(`${c.foto}-v`, c.alt, 'draggable="false"')}<span class="etiqueta">${c.nome}</span></a>`).join('')}</div>
  <button type="button" class="botao passar">Passar projeto</button>
</div>`;
const portfolio = `${cabeca('portfolio', 'Portfólio', 'Projetos de inteligência artificial com demonstração para usar. Todos são exemplos fictícios.').replace('class="cabeca"', 'class="cabeca com-mesa"').replace('</header>', `${mesa}</header>`)}
<section class="corpo">${filtro('Filtrar projetos por frente', porFrente)}<ul class="cartazes">${casos.map(cartaz).join('')}</ul></section>`;
const LEITURAS = [['Produto', (c) => `<dl>${Object.entries(c.produto).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`],
  ['Reportagem', (c) => `<h3>${c.imprensa[0]}</h3><p>${c.imprensa[1]}</p>`], ['Pesquisa', (c) => `<h3>${c.pesquisa[0]}</h3><p>${c.pesquisa[1]}</p><p><b>Palavras-chave:</b> ${c.pesquisa[2]}.</p>`]];
const projeto = (c, i) => {
  const p = casos[(i + 1) % casos.length];
  return `<article style="${tinta(c.cor)}"><header class="projeto-topo"><picture><source media="(max-aspect-ratio: 4/5)" srcset="fotos/${c.foto}-v.webp">${foto(c.foto, c.alt)}</picture><div class="projeto-nome"><h1>${c.nome}</h1><p>${c.breve}</p></div></header>
<section class="projeto-parte"><div><h2>Experimente</h2><p class="ajuda" data-ajuda></p><p class="nota">Projeto fictício. A demonstração segue regras simples e usa dados inventados, sem modelo de IA por trás.</p></div><div class="aparelho" data-demo="${i}"></div></section>
<section class="projeto-parte"><div><h2>Em três textos</h2><p>O mesmo projeto contado como produto, como reportagem e como pesquisa.</p></div><div><div class="abas" role="tablist" aria-label="Formato do texto">${LEITURAS.map(([n], k) => `<button type="button" role="tab" id="aba-${k}" aria-controls="painel-${k}" aria-selected="${!k}" ${k ? 'tabindex="-1"' : ''}>${n}</button>`).join('')}</div>${LEITURAS.map(([, f], k) => `<div class="leitura" id="painel-${k}" role="tabpanel" aria-labelledby="aba-${k}" tabindex="0" ${k ? 'hidden' : ''}>${f(c)}</div>`).join('')}</div></section>
<nav class="seguinte" aria-label="Outros projetos" style="${tinta(p.cor)}"><a class="seguinte-foto" href="projeto-${p.id}.html">${foto(p.foto, '', 'loading="lazy"')}<span><b>${p.nome}</b>${p.breve}</span></a><a class="botao claro" href="portfolio.html">Voltar ao portfólio</a></nav></article>`;
};

/* ---------- Currículo e publicações ---------- */
const duas = (qual) => `<nav class="duas" aria-label="Currículo">${[['curriculo', 'Trajetória'], ['publicacoes', 'Publicações']].map(([r, n]) => `<a href="${r}.html" ${r === qual ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
const curriculo = `${cabeca('curriculo', 'Currículo', 'Catorze cargos desde 2012, entre produto, redações e sala de aula, mais mestrado e doutorado.', `<div class="acoes">${duas('curriculo')}<a class="botao" href="${PDF}">Baixar PDF</a><a class="botao claro" href="${LINKEDIN}">Abrir LinkedIn</a></div>`)}
<section class="corpo percurso"><div class="vira-tudo" hidden><p><b>Vire os crachás</b>Toque ou clique em qualquer um: os detalhes estão no verso.</p><button type="button" class="botao" aria-pressed="false">Virar todos</button></div>
<div class="varais">${varais}</div>
<h2>Graduação</h2><ul class="formacao">${estudos}</ul></section>`;
const anos = [...new Set(pubs.map((p) => p.ano))];
const publicacoes = `${cabeca('publicacoes', 'Publicações', 'Artigos, capítulos, reportagens e palestras. Títulos, veículos e eventos são fictícios.', duas('publicacoes'))}
<section class="corpo anos">${anos.map((a) => `<section><h2>${a}</h2><ul>${pubs.filter((p) => p.ano === a).map((p) => `<li><b>${p.titulo}</b><span>${p.onde}</span><span class="tag">${p.tipo}</span></li>`).join('')}</ul></section>`).join('')}</section>`;

/* ---------- Blog: uma revista. A ordem abaixo é a ordem de leitura; o CSS e o revista.js dobram ---------- */
const COR = { // cor da página de cada texto
  'texto-tres-modos': 'sol', 'texto-avaliar-ia': 'menta', 'texto-pesquisa-no-produto': 'tomate',
  'texto-ias-com-memoria': 'lima', 'texto-economia-da-atencao': 'cobalto', 'texto-metodologias-de-descoberta': 'rosa',
};
const seta = '<svg class="seta" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3"/></svg>';
/* Capa: um globo de linguagem. Cada barra é uma palavra dos textos do blog, na ordem em que aparece e com o comprimento dela; os assuntos do blog acendem */
const globo = (() => {
  const palavras = textos.flatMap((t) => [t.titulo, ...t.corpo].join(' ').split(/\s+/)), rad = Math.PI / 180;
  const acesa = (p) => /^(ias?|produtos?|plataformas?|sprint)\b/i.test(p) ? 'a' : /^(texto|imprensa|comunicação|reportagem|pesquisa|professor(es)?|jogos?|jogador|personagens|memória)\b/i.test(p) ? 'b' : '';
  const ponto = (lat, lon) => { // esfera inclinada para a frente e para o lado
    const x = Math.cos(lat) * Math.sin(lon), y = Math.sin(lat), z = Math.cos(lat) * Math.cos(lon), t = 24 * rad, r = -20 * rad;
    const v = y * Math.cos(t) - z * Math.sin(t), w = y * Math.sin(t) + z * Math.cos(t);
    return [x * Math.cos(r) - v * Math.sin(r), -(x * Math.sin(r) + v * Math.cos(r)), w];
  };
  const camadas = { fundo: '', '': '', a: '', b: '' }; let k = 0;
  for (let g = 85; g >= -85; g -= 5) {
    const lat = g * rad, meia = 1.15 * rad, passo = 1.3 * rad / Math.cos(lat); let lon = -Math.PI; // 1,3 grau por letra no equador
    while (true) {
      const p = palavras[k % palavras.length], fim = lon + p.length * passo; if (fim > Math.PI - passo) break; k += 1;
      const n = Math.max(1, Math.ceil((fim - lon) / (6 * rad))), borda = (l, i) => ponto(l, lon + (fim - lon) * i / n), faixa = [...Array(n + 1).keys()];
      const pts = [...faixa.map((i) => borda(lat + meia, i)), ...faixa.reverse().map((i) => borda(lat - meia, i))];
      const frente = pts.every((q) => q[2] > 0), d = `M${pts.map((q) => `${Math.round(500 + q[0] * 498)} ${Math.round(500 + q[1] * 498)}`).join('L')}z`;
      if (frente) camadas[acesa(p)] += d; else if (pts.every((q) => q[2] <= 0)) camadas.fundo += d;
      lon = fim + 1.6 * passo;
    }
  }
  return `<svg class="globo" viewBox="0 0 1000 1000" aria-hidden="true">${Object.entries(camadas).map(([c, d]) => `<path class="g-${c || 'n'}" d="${d}"/>`).join('')}</svg>`;
})();
/* A capa, o Leia-me (tempo, temas e lista na mesma página) e uma página por texto. A página inteira leva ao texto; o canto dobrado vira a folha */
const canto = `<button type="button" class="canto" tabindex="-1" aria-hidden="true">${seta}</button>`;
const post = (t) => { return `<article class="pagina post" style="${tinta(COR[t.id])}" data-texto="${t.id}" data-dia="${t.data}" data-tema="${t.tag}" data-min="${parseInt(t.min, 10)}" aria-label="${t.titulo}"><p class="dymo">${t.tag}, ${t.min}</p><time class="dymo">${t.data}</time><h2>${t.titulo}</h2><p class="olho">${t.corpo[0]}</p><p class="comeco">${t.corpo[1]}</p><div class="pe"><a class="botao ler" href="${t.id}.html" draggable="false" aria-label="Ler o texto: ${t.titulo}">Ler o texto${seta}</a></div>${canto}</article>`; };
const curta = (d) => d.replace(/ de (...).*/, ' $1');
const total = textos.reduce((s, t) => s + parseInt(t.min, 10), 0), menor = Math.min(...textos.map((t) => parseInt(t.min, 10))), temas = [...new Set(textos.map((t) => t.tag))].sort();
const escolha = `<form class="escolha" aria-label="Escolher textos"><div class="tenho"><label for="minutos">Tenho <output for="minutos">${total} min</output> para ler</label><input type="range" id="minutos" min="${menor}" max="${total}" value="${total}"></div><div class="temas" role="group" aria-label="Temas"><button type="button" data-tema="" aria-pressed="true">Todos</button>${temas.map((t) => `<button type="button" data-tema="${t}" aria-pressed="false">${t}</button>`).join('')}</div></form>`;
const leiaMe = `<section class="pagina leia-me" style="${tinta('papel')}" data-dia="Leia-me" aria-label="Leia-me"><h2>Leia-me</h2>${escolha}<ol>${textos.map((t) => `<li data-min="${parseInt(t.min, 10)}" data-tema="${t.tag}" data-ir="${t.id}"><a href="${t.id}.html" draggable="false"><b><span>${t.titulo}</span></b><span>${t.tag}, ${t.min}</span><time>${curta(t.data)}</time></a></li>`).join('')}</ol><p class="cabem" role="status"></p>${canto}</section>`;
const paginasBlog = [
  `<section class="pagina frente-capa" style="${tinta('cobalto')}" aria-label="Capa"><h1>Blog</h1><p class="assuntos">IA, produto, comunicação e videogames</p>${globo}<button type="button" class="abrir" data-vira="1">Leia${seta}</button>${canto}</section>`,
  leiaMe,
  ...textos.map((t) => post(t)),
];
const blog = `<section class="banca" aria-label="Revista do blog" aria-roledescription="revista"><div class="revista" data-conta="${textos.length} textos, ${total} min de leitura">${paginasBlog.join('')}</div>
<div class="folhear"><button type="button" class="botao" data-vira="-1">${seta}Anterior</button><p role="status"></p><button type="button" class="botao" data-vira="1">Próxima${seta}</button></div></section>`;
const texto = (t, i) => { const p = textos[(i + 1) % textos.length]; return `<article class="artigo"><p class="tag">${t.tag}</p><h1>${t.titulo}</h1><p class="linha">${t.data}, ${t.min} de leitura. Texto de exemplo.</p>${t.corpo.map((x, k) => `<p${k === 0 ? ' class="olho"' : k === 1 ? ' class="capitular"' : ''}>${x}</p>`).join('')}<p class="acoes"><a class="botao" href="${p.id}.html">Próximo: ${p.titulo}</a><a class="botao claro" href="blog.html?texto=${t.id}">Voltar à revista</a></p></article>`; };

/* ---------- Sobre e contato ---------- */
const cracha = `<div class="pendura"><div class="cordao" aria-hidden="true"></div><div class="cracha"><p class="acesso">Acesso total, 2026</p><div class="cracha-meio"><img src="fotos/kaluan.webp" alt="Retrato de Kaluan Bernardo" width="500" height="500"><div><p class="cracha-nome">Kaluan Bernardo</p><p>São Paulo</p><ul>${Object.values(FRENTES).map(([n, , c]) => `<li style="${tinta(c)}">${n}</li>`).join('')}</ul></div></div>
<dl><div><dt>2012</dt><dd>primeira redação</dd></div><div><dt>12+</dt><dd>produtos digitais</dd></div><div><dt>1M+</dt><dd>usuários</dd></div></dl><p class="cracha-pe"><span class="barras" aria-hidden="true"></span>KB-2012-2026</p></div></div>`;
const sobre = `${cabeca('sobre', 'Sobre mim', '')}
<section class="corpo sobre"><div class="bio"><p class="capitular">Trabalho na interseção entre jornalismo, conteúdo, educação, produto e estratégia. Embora pareçam muitas frentes para atuar, todas elas conversam entre si o tempo todo.</p><p>Pode chamar de interdisciplinaridade, mas eu chamo de curiosidade mesmo. Aqui, tento mostrar como esses interesses se cruzam.</p>
<p class="acoes"><a class="botao" href="curriculo.html">Ver currículo</a><a class="botao claro" href="contato.html">Fale comigo</a></p>
<div class="caixas"><div><h2>Atualmente</h2><ul><li>doutorado: videogames e América&nbsp;Latina</li><li>produto: discovery em ed-tech</li><li>leituras: 4 livros simultâneos</li><li>aceitando freelas (mas seletivo)</li></ul></div><div><h2>Não faço</h2><ul><li>thread no twitter sobre produto</li><li>palestras motivacionais</li><li>mentoria a R$ 0,00</li><li>NFT, onlyfans, cripto</li></ul></div></div></div>${cracha}</section>`;
const contato = `${cabeca('contato', 'Fale comigo', 'Aceito pautas de jornalismo, propostas de produto e parcerias acadêmicas. Resposta em até 48h úteis.')}
<section class="corpo contato">${foto('balcao')}<div class="canais"><a href="${LINKEDIN}"><h2>LinkedIn</h2><span>/in/kaluanbernardo</span><span class="tag">Rede profissional</span></a><a href="${SUBSTACK}"><h2>Substack</h2><span>@kaluanbernardo</span><span class="tag">Ensaios mensais</span></a>${EMAIL ? `<a href="mailto:${EMAIL}"><h2>E-mail</h2><span>${EMAIL}</span><span class="tag">Resposta em até 48h úteis</span></a>` : ''}</div></section>`;


const paginas = [
  ['index', 'inicio', 'Kaluan Bernardo: produto, conteúdo e pesquisa', inicio, 'noite'], ['portfolio', 'portfolio', 'Portfólio', portfolio, 'noite'],
  ...casos.map((c, i) => [`projeto-${c.id}`, 'portfolio', c.nome, projeto(c, i), 'papel', 'nenhum']),
  ['curriculo', 'curriculo', 'Currículo', curriculo, 'papel'], ['publicacoes', 'publicacoes', 'Publicações', publicacoes, 'papel'],
  ['blog', 'blog', 'Blog', blog, 'noite'], ...textos.map((t, i) => [t.id, 'blog', t.titulo, texto(t, i), 'papel']),
  ['sobre', 'sobre', 'Sobre', sobre, 'noite'], ['contato', 'contato', 'Fale comigo', contato, 'noite'],
].map(([rota, secao, titulo, corpo, chao, g]) => ({ rota, secao, titulo: rota === 'index' ? titulo : `${titulo}, Kaluan Bernardo`, corpo, chao, glifo: g ?? SECOES[secao][1], cor: SECOES[secao][2] }));

const menu = (s) => MENU.map((m) => `<a href="${m}.html" data-secao="${m}" style="${tinta(SECOES[m][2])}" ${(s === 'publicacoes' ? 'curriculo' : s) === m ? 'aria-current="page"' : ''}>${glifo(SECOES[m][1])}<span>${SECOES[m][0]}</span></a>`).join('');
// No <head>: o pagereveal pode vir antes do site.js. O destino pode recusar a transição; a navegação segue sem ela.
const SEM_QUEIXA = "for(const n of['pagereveal','pageswap'])addEventListener(n,e=>{const t=e.viewTransition;if(t)for(const p of[t.ready,t.finished,t.updateCallbackDone])p?.catch(()=>{})})";
const casca = (p, estilo, script, miolo, en = 'https://kaluan.tech/en/', extra = '') => `<!doctype html>
<html lang="pt-BR" data-secao="${p.secao}" data-glifo="${p.glifo}" data-chao="${p.chao}" style="${tinta(p.cor)}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>${p.titulo}</title>
<meta name="description" content="Portfólio, currículo e textos de Kaluan Bernardo, product manager, jornalista e pesquisador."><meta name="theme-color" content="#151515"><script>${SEM_QUEIXA}</script>${estilo}${extra}</head>
<body><a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo"><a class="marca" href="index.html" aria-label="Kaluan Bernardo, início"><span class="kb" aria-hidden="true"><i></i>KB</span></a><nav class="menu" aria-label="Principal">${menu(p.secao)}</nav><p class="lingua"><b>PT</b><a href="${en}" lang="en" aria-label="English version">EN</a></p></header>
<main id="conteudo" tabindex="-1">${miolo}</main>
${script}</body></html>`;

const css = `${le('estilo.css')}\n${le('revista.css')}\n/* gerado por montar.mjs */\n@media (prefers-reduced-motion: no-preference) {\n${aberturas()}\n}\n`;
const js = `${le('site.js')}\n${le('revista.js')}\n${le('cartaz.js')}\n${le('tv.js')}\n${le('pecas.js')}\n${le('demos.js')}\n`;
const S = path.join(R, 'site'), aonde = process.argv.indexOf('--publicar');
fs.mkdirSync(path.join(S, 'fotos'), { recursive: true }); fs.cpSync(path.join(R, 'fonts'), path.join(S, 'fonts'), { recursive: true });
for (const f of fs.readdirSync(path.join(R, 'fotos'))) if (f.endsWith('.webp')) fs.copyFileSync(path.join(R, 'fotos', f), path.join(S, 'fotos', f));
const TV = fs.existsSync(path.join(R, 'tv3d')) ? 'tv3d/tv3d.js' : '../tv3d/tv3d.js';
fs.writeFileSync(path.join(S, 'estilo.css'), css); fs.writeFileSync(path.join(S, 'tv3d.js'), le(TV)); fs.writeFileSync(path.join(S, 'site.js'), `${js}iniciar();\n`);
for (const p of paginas) fs.writeFileSync(path.join(S, `${p.rota}.html`), casca(p, '<link rel="stylesheet" href="estilo.css">', `${p.rota === 'index' ? '<script src="tv3d.js" defer></script>' : ''}<script src="site.js"></script>`, p.corpo));

/* Um arquivo só: cada página fica num <template> e o endereço muda para #/pagina */
const usadas = new Set(CANAIS.flatMap((c) => [`canal-${c[3]}`, `tv-${c[3]}`])), uri = (f, t) => `data:${t};base64,${fs.readFileSync(path.join(R, f)).toString('base64')}`;
const interno = (h) => h.replace(/href="([\w-]+)\.html(\?[^"]*)?"/g, (_, r, q = '') => `href="#/${r}${q}"`).replace(/(src|srcset|href)="fotos\/([\w-]+)\.webp"/g, (_, a, n) => { usadas.add(n); return `data-${a}="${n}"`; });
const modelos = paginas.map((p) => `<template data-rota="${p.rota}" data-secao="${p.secao}" data-glifo="${p.glifo}" data-chao="${p.chao}" data-titulo="${p.titulo}" data-estilo="${tinta(p.cor)}">${interno(p.corpo)}</template>`).join('\n');
const cssUm = css.replace(/url\(fonts\/([\w.]+)\)/g, (_, f) => `url(${uri(`fonts/${f}`, 'font/woff2')})`).replace(/url\((fotos\/[\w-]+\.webp)\)/g, (_, f) => `url(${uri(f, 'image/webp')})`);
const imgs = JSON.stringify(Object.fromEntries([...usadas].map((n) => [n, uri(`fotos/${n}.webp`, 'image/webp')])));
const um = interno(casca(paginas[0], '%CSS%', `${modelos}<script>%3D%</script><script>%JS%</script>`, '<noscript>Esta versão de um arquivo só precisa de JavaScript.</noscript>'))
  .replace('%CSS%', () => `<style>${cssUm}</style>`).replace('%3D%', () => le(TV).replace(/<\/script/g, '<\\/script')).replace('%JS%', () => `const IMG = ${imgs};\n${js}\n${le('rotas.js')}`);
if (aonde < 0) fs.writeFileSync(path.join(R, '..', 'kaluan-tech-v17-globo.html'), um);
console.log(paginas.length, 'páginas;', Math.round(um.length / 1024), 'KB no arquivo único');

/* Site publicado: node montar.mjs --publicar <pasta>. Cada página ganha o endereço que já existia no kaluan.tech */
if (aonde > 0) {
  const P = path.resolve(process.argv[aonde + 1]), A = path.join(P, 'ativos'), ORIGEM = 'https://kaluan.tech', GA = process.env.PUBLIC_GA_ID;
  const FIXAS = { index: '/', portfolio: '/projetos/', curriculo: '/cv/', publicacoes: '/publicacoes/', blog: '/blog/', sobre: '/sobre/', contato: '/contato/' };
  const POSTS = { 'texto-tres-modos': '2026-04-28-tres-modos', 'texto-pesquisa-no-produto': '2026-04-20-pesquisa-no-produto', 'texto-economia-da-atencao': '2026-04-12-economia-da-atencao', 'texto-metodologias-de-descoberta': '2026-04-03-metodologias-de-descoberta' };
  const rota = (r) => FIXAS[r] ?? (r.startsWith('projeto-') ? `/projetos/${r.slice(8)}/` : `/blog/${POSTS[r] ?? r.slice(6)}/`);
  const ingles = (r) => r === 'index-404' ? '/en/' : `/en${FIXAS[r] ?? (r.startsWith('projeto-') ? '/projetos/' : '/blog/')}`;
  const fora = (h) => h.replace(/href="([\w-]+)\.html(\?[^"]*)?"/g, (_, r, q = '') => `href="${rota(r)}${q}"`).replace(/(src|srcset)="fotos\//g, '$1="/ativos/fotos/').replaceAll(`${ORIGEM}/cv-pt.pdf`, '/cv-pt.pdf');
  const versao = (t) => createHash('sha256').update(t).digest('hex').slice(0, 10), jsFora = `${js}iniciar();\n`.replaceAll('`fotos/', '`/ativos/fotos/');
  fs.rmSync(A, { recursive: true, force: true }); fs.mkdirSync(A, { recursive: true });
  fs.cpSync(path.join(R, 'fonts'), path.join(A, 'fonts'), { recursive: true }); fs.cpSync(path.join(S, 'fotos'), path.join(A, 'fotos'), { recursive: true });
  fs.writeFileSync(path.join(A, 'estilo.css'), css); fs.writeFileSync(path.join(A, 'site.js'), jsFora); fs.writeFileSync(path.join(A, 'tv3d.js'), le(TV));
  const analise = GA ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA}')</script>` : '';
  // Projetos, textos e publicações ainda são exemplos: ficam fora dos buscadores até virarem conteúdo real
  const exemplo = (r) => /^(projeto|texto)-/.test(r) || r === 'publicacoes';
  const cabecalho = (p, url) => `<link rel="icon" href="/ativos/icone.svg" type="image/svg+xml"><meta name="author" content="Kaluan Bernardo">${url ? `<meta name="robots" content="${exemplo(p.rota) ? 'noindex,follow' : 'index,follow'}"><link rel="canonical" href="${ORIGEM}${url}">${FIXAS[p.rota] ? `<link rel="alternate" hreflang="pt" href="${ORIGEM}${url}"><link rel="alternate" hreflang="en" href="${ORIGEM}${ingles(p.rota)}">` : ''}<meta property="og:type" content="website"><meta property="og:site_name" content="Kaluan Bernardo"><meta property="og:locale" content="pt_BR"><meta property="og:title" content="${p.titulo}"><meta property="og:description" content="Portfólio, currículo e textos de Kaluan Bernardo, product manager, jornalista e pesquisador."><meta property="og:url" content="${ORIGEM}${url}"><meta property="og:image" content="${ORIGEM}/img/compartilhar.png"><meta name="twitter:card" content="summary_large_image">` : '<meta name="robots" content="noindex">'}${analise}`;
  const grava = (p, arquivo, url) => {
    const f = path.join(P, arquivo); fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, fora(casca(p, `<link rel="stylesheet" href="/ativos/estilo.css?v=${versao(css)}">`, `${p.rota === 'index' ? `<script src="/ativos/tv3d.js?v=${versao(le(TV))}" defer></script>` : ''}<script src="/ativos/site.js?v=${versao(jsFora)}"></script>`, p.corpo, ingles(p.rota), cabecalho(p, url))));
  };
  for (const p of paginas) grava(p, path.join(rota(p.rota), 'index.html'), rota(p.rota));
  const perdida = `${cabeca('inicio', 'Fora do ar', 'Esta página não existe ou mudou de endereço.', '<div class="acoes"><a class="botao" href="index.html">Voltar ao início</a></div>')}`;
  grava({ ...paginas[0], rota: 'index-404', titulo: 'Página não encontrada, Kaluan Bernardo', corpo: perdida }, '404.html', '');
  fs.writeFileSync(path.join(A, 'icone.svg'), le('icone.svg'));
  console.log('publicado em', P);
}

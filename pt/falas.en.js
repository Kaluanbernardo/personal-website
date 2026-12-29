/* Textos em inglês do JavaScript. Mesmas chaves de falas.js */
const FALA = {
  pausar: 'Pause TV', retomar: 'Resume TV', canal: (n, nome) => `Channel ${n}: ${nome}`,
  projeto: (n, de, nome) => `Project ${n} of ${de}: ${nome}`,
  crachas: (a, b, de) => a === b ? `Badge ${a} of ${de}` : `Badges ${a} to ${b} of ${de}`,
  // "April 28 and 24"
  dias: (d) => { const [a, b] = d.map((x) => x.split(' ')); return b && a[0] === b[0] ? `${d[0]} and ${b[1]}` : d.join(' and '); },
  fora: 'outside your selection', minutos: (n) => `${n} minutes`, cabem: (q, min) => `${q === 1 ? '1 post' : `${q} posts`}, ${min} min read`,
};

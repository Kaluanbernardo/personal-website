/* Textos que o JavaScript escreve na página. A versão em inglês é falas.en.js, com as mesmas chaves */
const FALA = {
  pausar: 'Pausar TV', retomar: 'Retomar TV', canal: (n, nome) => `Canal ${n}: ${nome}`,
  projeto: (n, de, nome) => `Projeto ${n} de ${de}: ${nome}`,
  crachas: (a, b, de) => a === b ? `Crachá ${a} de ${de}` : `Crachás ${a} a ${b} de ${de}`,
  // "28 e 24 de abril": as datas dos textos à vista
  dias: (d) => { const [a, b] = d.map((x) => x.split(' de ')); return b && a[1] === b[1] ? `${a[0]} e ${d[1]}` : d.join(' e '); },
  fora: 'fora da escolha', minutos: (n) => `${n} minutos`, cabem: (q, min) => `${q === 1 ? '1 texto' : `${q} textos`}, ${min} min de leitura`,
};

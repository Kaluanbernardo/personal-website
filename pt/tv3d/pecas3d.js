/* O que cada peça do modelo do 3D Builds é na cena. Medidas em mm, do código-fonte do modelo (partdown/) */
export const PECAS = {
  gabinete: 'gabinete', moldura: 'preto', vidro: 'vidro', aro: 'cromo', painel: 'painel', painel_rotulos: 'tinta', coroa: 'aluminio', coroa_marcas: 'tinta', seletor: 'botao', seletor_traco: 'traco',
  botao_som: 'botao', botao_som_traco: 'traco', botao_brilho: 'botao', botao_brilho_traco: 'traco', grade: 'preto', alca: 'preto', antena_base: 'cromo', haste_esq: 'cromo', haste_dir: 'cromo', pes: 'borracha',
};
const SELETOR = [146, -119, 254], SOM = [125, -119, 181], BRILHO = [167, -119, 181];
export const GIRO = { seletor: SELETOR, seletor_traco: SELETOR, botao_som: SOM, botao_som_traco: SOM, botao_brilho: BRILHO, botao_brilho_traco: BRILHO, haste_esq: [-9, 0, 346], haste_dir: [9, 0, 346] };

/* O painel inteiro (seletor, botões e grade) é o botão de canal: no celular, só o seletor seria pequeno para o dedo */
const painel = [[100, 304], [192, 304], [192, 40], [100, 40]].map(([x, z]) => [x, -121, z]);
/* Tela: 270 × 205 com cantos de 38, centro em (-52, 172); o contorno serve às áreas de toque */
const cx = -52, cz = 172, l = 270, a = 205, r = 38;
const contorno = [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([sx, sz], q) => Array.from({ length: 12 }, (_, i) => { const t = (q + i / 11) * Math.PI / 2; return [cx + sx * (l / 2 - r) + Math.cos(t) * r, -114, cz + sz * (a / 2 - r) + Math.sin(t) * r]; }));
export const TELA = { x0: cx - l / 2, z0: cz - a / 2, l, a, contorno, seletor: painel };

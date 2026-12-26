/* ---------- Demonstrações: regras simples e dados inventados, sem modelo de IA ---------- */
const escapa = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const opcoes = (lista, sel = -1) => `<div class="opcoes">${lista.map((t, i) => `<button type="button" data-n="${i}" aria-pressed="${i === sel}">${t}</button>`).join('')}</div>`;
const ligar = (el, sel, ao) => $$(sel, el).forEach((b) => b.addEventListener('click', () => { ao(+b.dataset.n); }));
const refoco = (el, n) => $$('[data-n]', el)[n]?.focus();
const demos = [
  { ajuda: 'Escolha um ato do diário oficial para ver a pauta que o agente sugere.', roda(el) {
    const atos = [
      ['Dispensa de licitação', 'Contratação de 400 lousas digitais, <mark>sem licitação, para escola em reforma desde março</mark>, com entrega em dez dias.', 'Por que comprar lousas para uma escola fechada?', 'Pedir à secretaria o cronograma da obra e o local de entrega.'],
      ['Mudança de linha', 'Fica alterado o itinerário da linha 12, que <mark>deixa de atender o Hospital do Bairro aos domingos</mark>.', 'Hospital perde o único ônibus de domingo', 'Ouvir pacientes no ponto e a empresa que opera a linha.'],
      ['Nomeação', 'Nomeia para o conselho de cultura <mark>o mesmo titular exonerado na edição anterior</mark>, em cargo equivalente.', 'Exonerado num dia, nomeado no outro', 'Comparar os dois atos e perguntar à prefeitura o motivo da troca.'],
    ];
    const ver = (n) => { el.innerHTML = `${opcoes(atos.map((a) => a[0]), n)}<p>${atos[n][1]}</p><div class="saida" aria-live="polite"><b>${atos[n][2]}</b><p>${atos[n][3]}</p></div>`; ligar(el, '[data-n]', (k) => { ver(k); refoco(el, k); }); };
    ver(0);
  } },
  { ajuda: 'Faça uma pergunta ao acervo e veja em que ponto do episódio está a resposta. O exemplo não tem som.', roda(el) {
    const falas = [
      ['Como era gravar sem estúdio?', 'Episódio 14, aos 12 min 40 s', '“A gente gravava dentro do armário, com casaco pendurado dos dois lados, porque era o único lugar sem eco.”', 18],
      ['Quem sugeriu o nome do programa?', 'Episódio 1, aos 3 min 05 s', '“O nome veio de um ouvinte que errou o título na primeira carta, e o erro era melhor do que o nosso.”', 5],
      ['Qual entrevista quase não saiu?', 'Episódio 31, aos 41 min 20 s', '“Ela desligou no meio. Ligou de novo uma hora depois e contou a história inteira de uma vez.”', 47],
    ];
    const ver = (n) => {
      const onda = Array.from({ length: 64 }, (_, i) => `<i class="${i >= falas[n][3] && i < falas[n][3] + 7 ? 'trecho' : ''}" style="--h:${24 + Math.abs(Math.sin(i * 1.7 + n) * 52 + Math.cos(i * .6) * 22)}"></i>`).join('');
      el.innerHTML = `${opcoes(falas.map((f) => f[0]), n)}<div class="fita" aria-hidden="true">${onda}</div><div class="saida" aria-live="polite"><b>${falas[n][2]}</b><p>${falas[n][1]}</p></div>`;
      ligar(el, '[data-n]', (k) => { ver(k); refoco(el, k); });
    };
    ver(0);
  } },
  { ajuda: 'Edite o texto. As frases com número, comparação ou estudo citado e sem fonte ficam marcadas.', roda(el) {
    el.innerHTML = '<label for="rascunho">Rascunho</label><textarea id="rascunho" spellcheck="false">O bairro ganhou três livrarias desde janeiro. Segundo a associação de lojistas, 40% das vendas vêm de encomendas. Estudos mostram que ler em papel melhora a memória. Eu prefiro comprar de manhã.</textarea><div class="saida" aria-live="polite"><b></b><p></p></div>';
    const campo = $('textarea', el);
    const AFIRMA = /\d|%|\b(um|dois|duas|três|quatro|cinco|seis|sete|oito|nove|dez|metade|maioria|maior|menor|melhor|pior|estudos?|pesquisas?|especialistas|dobrou|triplicou)\b/i;
    const FONTE = /\b(segundo|de acordo com|conforme|disse|afirma|afirmou|informou|dados d[aeo]|relatório d[aeo])\b/i;
    const ver = () => {
      let n = 0;
      const frases = (campo.value.match(/[^.!?]+[.!?]*\s*/g) || []).map((f) => { const falta = AFIRMA.test(f) && !FONTE.test(f); n += falta; return falta ? `<mark>${escapa(f.trimEnd())}</mark> ` : escapa(f); });
      $('.saida b', el).textContent = !campo.value.trim() ? 'Escreva uma frase para revisar.' : n ? `${n} ${n > 1 ? 'frases pedem' : 'frase pede'} fonte` : 'Nenhuma frase sem fonte.';
      $('.saida p', el).innerHTML = frases.join('');
    };
    campo.addEventListener('input', ver); ver();
  } },
  { ajuda: 'Você está na bancada, trocando a broca de uma furadeira. Avance ou pergunte ao tutor.', roda(el) {
    const etapas = [
      ['Tire a furadeira da tomada e confira se o mandril parou de girar.', 'Porque o gatilho pode ser apertado sem querer enquanto a sua mão está no mandril.'],
      ['Gire o mandril no sentido anti-horário até a broca antiga soltar.', 'Se estiver preso, use a chave do mandril. Não bata com o martelo, porque isso entorta o eixo.'],
      ['Encaixe a broca nova até o fundo e aperte.', 'Puxe a broca de leve. Se ela se mexer, solte, centralize e aperte de novo.'],
      ['Ligue na tomada e teste no ar por dois segundos.', 'Broca que treme está fora de centro. Desligue e refaça o encaixe.'],
    ];
    const DUVIDA = ['Por que desligar antes?', 'E se estiver preso?', 'Como sei que está firme?', 'E se a broca tremer?'];
    let n = 0;
    const ver = (resposta) => {
      el.innerHTML = `<p class="fala" aria-live="polite"><b>Tutor, etapa ${n + 1} de 4</b>${etapas[n][resposta ? 1 : 0]}</p><div class="opcoes"><button type="button" data-n="0" ${resposta ? 'disabled' : ''}>${DUVIDA[n]}</button><button type="button" data-n="1">${n < 3 ? 'Feito, próxima etapa' : 'Recomeçar'}</button></div>`;
      ligar(el, '[data-n]', (k) => { if (k) { n = (n + 1) % 4; ver(false); } else ver(true); refoco(el, 1); });
    };
    ver(false);
  } },
  { ajuda: 'Leia as duas respostas e escolha a melhor. Os nomes aparecem depois do terceiro voto.', roda(el) {
    const rodadas = [
      ['Avise a turma que a aula mudou de sala.', 'A aula de hoje será na sala 12, no mesmo horário.', 'Prezados, informamos que, por motivos operacionais, haverá alteração do espaço físico da aula.'],
      ['Explique o que é inflação para uma criança.', 'Inflação é o aumento contínuo e generalizado do nível de preços.', 'É quando a mesma mesada compra menos figurinhas do que comprava antes.'],
      ['Resuma a reunião em uma frase.', 'A equipe adiou o lançamento para testar com mais professores.', 'Foram discutidos diversos temas relevantes para o andamento do projeto.'],
    ];
    const DONO = [['Modelo Norte', 'Modelo Sul'], ['Modelo Sul', 'Modelo Norte'], ['Modelo Norte', 'Modelo Sul']];
    let votos = [];
    const ver = () => {
      const n = votos.length;
      if (n === 3) {
        const norte = votos.filter((v, i) => DONO[i][v] === 'Modelo Norte').length;
        el.innerHTML = `<div class="saida" aria-live="polite" style="border:0;padding:0"><b>Você votou ${norte} ${norte === 1 ? 'vez' : 'vezes'} no Modelo Norte e ${3 - norte} no Modelo Sul.</b><p>A posição das respostas mudou entre as rodadas para que a ordem não influenciasse a escolha. Os dois modelos são inventados.</p></div>${opcoes(['Votar de novo'])}`;
        ligar(el, '[data-n]', () => { votos = []; ver(); refoco(el, 0); }); return;
      }
      el.innerHTML = `<p><b>Rodada ${n + 1} de 3.</b> ${rodadas[n][0]}</p><div class="votos"><button type="button" data-n="0"><b>Resposta A</b>${rodadas[n][1]}</button><button type="button" data-n="1"><b>Resposta B</b>${rodadas[n][2]}</button></div>`;
      ligar(el, '[data-n]', (k) => { votos.push(k); ver(); refoco(el, 0); });
    };
    ver();
  } },
  { ajuda: 'Decida como tratar o vendedor. No encontro seguinte, ele lembra.', roda(el) {
    const mem = { fiado: 0, pago: 0, ajuda: 0 }; let vez = 1, disse = 'Boa noite, forasteiro. Lamparina, corda ou conversa?';
    const atos = [
      ['Pagar pela lamparina', () => { if (mem.fiado) { mem.fiado = 0; mem.pago++; return 'Veio acertar a lamparina que levou. Risquei seu nome do caderno.'; } mem.pago++; return mem.pago > 1 ? `Já é a ${mem.pago}ª vez que você paga direito. Esta vai com o pavio de brinde.` : 'Moeda boa. Vou lembrar do seu rosto.'; }],
      ['Levar sem pagar', () => { mem.fiado++; return mem.fiado > 1 ? `São ${mem.fiado} lamparinas no caderno. A próxima eu cobro do seu cavalo.` : mem.ajuda ? 'Por causa da caixa que você carregou, vou anotar em vez de gritar.' : 'Ei! Anotei. O caderno é velho, mas não esquece.'; }],
      ['Ajudar com as caixas', () => { mem.ajuda++; return mem.fiado ? 'Ajudar não apaga a dívida, mas diminui a minha vontade de cobrar.' : mem.ajuda > 1 ? 'De novo? Assim eu ponho seu nome na porta da loja.' : 'Ninguém carrega caixa de graça por aqui. Fico devendo uma.'; }],
    ];
    const ver = () => {
      const guarda = [mem.pago && `pagou ${mem.pago} ${mem.pago > 1 ? 'vezes' : 'vez'}`, mem.fiado && `deve ${mem.fiado} ${mem.fiado > 1 ? 'lamparinas' : 'lamparina'}`, mem.ajuda && `ajudou ${mem.ajuda} ${mem.ajuda > 1 ? 'vezes' : 'vez'}`].filter(Boolean).join(', ');
      el.innerHTML = `<p class="fala" aria-live="polite"><b>Vendedor, encontro ${vez}</b>${disse}</p>${opcoes(atos.map((a) => a[0]))}<p><b>O que ele lembra:</b> ${guarda || 'nada ainda'}.</p>`;
      $$('[data-n]', el).forEach((b) => b.removeAttribute('aria-pressed'));
      ligar(el, '[data-n]', (k) => { disse = atos[k][1](); vez++; ver(); refoco(el, k); });
    };
    ver();
  } },
];

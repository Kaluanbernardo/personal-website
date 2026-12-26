/* ---------- Demonstrações em inglês: mesmas regras de demos.js, na mesma ordem ---------- */
const demos = [
  { ajuda: 'Pick a notice from the official gazette to see the story the agent pitches.', roda(el) {
    const atos = [
      ['No-bid purchase', 'Purchase of 400 digital whiteboards, <mark>without bidding, for a school under renovation since March</mark>, with delivery in ten days.', 'Why buy whiteboards for a closed school?', 'Ask the education department for the construction schedule and the delivery address.'],
      ['Route change', 'The route of bus line 12 is changed and <mark>will no longer serve the Neighborhood Hospital on Sundays</mark>.', 'Hospital loses its only Sunday bus', 'Talk to patients at the stop and to the company that runs the line.'],
      ['Appointment', 'Appoints to the culture council <mark>the same person dismissed in the previous issue</mark>, in an equivalent position.', 'Dismissed one day, appointed the next', 'Compare the two notices and ask city hall the reason for the switch.'],
    ];
    const ver = (n) => { el.innerHTML = `${opcoes(atos.map((a) => a[0]), n)}<p>${atos[n][1]}</p><div class="saida" aria-live="polite"><b>${atos[n][2]}</b><p>${atos[n][3]}</p></div>`; ligar(el, '[data-n]', (k) => { ver(k); refoco(el, k); }); };
    ver(0);
  } },
  { ajuda: 'Ask the archive a question and see where in the episode the answer is. This example has no sound.', roda(el) {
    const falas = [
      ['What was it like to record without a studio?', 'Episode 14, at 12 min 40 s', '“We recorded inside the wardrobe, with coats hanging on both sides, because it was the only place without an echo.”', 18],
      ['Who came up with the show’s name?', 'Episode 1, at 3 min 05 s', '“The name came from a listener who got the title wrong in the first letter, and the mistake was better than ours.”', 5],
      ['Which interview almost didn’t happen?', 'Episode 31, at 41 min 20 s', '“She hung up halfway through. She called back an hour later and told the whole story in one go.”', 47],
    ];
    const ver = (n) => {
      const onda = Array.from({ length: 64 }, (_, i) => `<i class="${i >= falas[n][3] && i < falas[n][3] + 7 ? 'trecho' : ''}" style="--h:${24 + Math.abs(Math.sin(i * 1.7 + n) * 52 + Math.cos(i * .6) * 22)}"></i>`).join('');
      el.innerHTML = `${opcoes(falas.map((f) => f[0]), n)}<div class="fita" aria-hidden="true">${onda}</div><div class="saida" aria-live="polite"><b>${falas[n][2]}</b><p>${falas[n][1]}</p></div>`;
      ligar(el, '[data-n]', (k) => { ver(k); refoco(el, k); });
    };
    ver(0);
  } },
  { ajuda: 'Edit the text. Sentences with a number, a comparison or a cited study and no source are highlighted.', roda(el) {
    el.innerHTML = '<label for="rascunho">Draft</label><textarea id="rascunho" spellcheck="false">The neighborhood has gained three bookstores since January. According to the shopkeepers’ association, 40% of sales come from special orders. Studies show that reading on paper improves memory. I prefer to shop in the morning.</textarea><div class="saida" aria-live="polite"><b></b><p></p></div>';
    const campo = $('textarea', el);
    const AFIRMA = /\d|%|\b(one|two|three|four|five|six|seven|eight|nine|ten|half|most|majority|more|less|fewer|bigger|larger|smaller|better|best|worse|worst|stud(y|ies)|surveys?|experts|doubled|tripled)\b/i;
    const FONTE = /\b(according to|said|says|stated|states|reported|data from|report (by|from))\b/i;
    const ver = () => {
      let n = 0;
      const frases = (campo.value.match(/[^.!?]+[.!?]*\s*/g) || []).map((f) => { const falta = AFIRMA.test(f) && !FONTE.test(f); n += falta; return falta ? `<mark>${escapa(f.trimEnd())}</mark> ` : escapa(f); });
      $('.saida b', el).textContent = !campo.value.trim() ? 'Write a sentence to review.' : n ? `${n} ${n > 1 ? 'sentences need' : 'sentence needs'} a source` : 'No sentences without a source.';
      $('.saida p', el).innerHTML = frases.join('');
    };
    campo.addEventListener('input', ver); ver();
  } },
  { ajuda: 'You are at the workbench, changing a drill bit. Move on or ask the tutor.', roda(el) {
    const etapas = [
      ['Unplug the drill and check that the chuck has stopped turning.', 'Because the trigger can be pressed by accident while your hand is on the chuck.'],
      ['Turn the chuck counterclockwise until the old bit comes loose.', 'If it is stuck, use the chuck key. Don’t hit it with a hammer, because that bends the shaft.'],
      ['Push the new bit all the way in and tighten.', 'Pull the bit gently. If it moves, loosen it, center it and tighten again.'],
      ['Plug it in and test it in the air for two seconds.', 'A bit that wobbles is off-center. Switch off, unplug and fit it again.'],
    ];
    const DUVIDA = ['Why unplug it first?', 'What if it’s stuck?', 'How do I know it’s tight?', 'What if the bit wobbles?'];
    let n = 0;
    const ver = (resposta) => {
      el.innerHTML = `<p class="fala" aria-live="polite"><b>Tutor, step ${n + 1} of 4</b>${etapas[n][resposta ? 1 : 0]}</p><div class="opcoes"><button type="button" data-n="0" ${resposta ? 'disabled' : ''}>${DUVIDA[n]}</button><button type="button" data-n="1">${n < 3 ? 'Done, next step' : 'Start over'}</button></div>`;
      ligar(el, '[data-n]', (k) => { if (k) { n = (n + 1) % 4; ver(false); } else ver(true); refoco(el, 1); });
    };
    ver(false);
  } },
  { ajuda: 'Read both answers and pick the better one. The names appear after the third vote.', roda(el) {
    const rodadas = [
      ['Tell the class that the lesson has moved to another room.', 'Today’s lesson will be in room 12, at the same time.', 'Dear all, please be advised that, for operational reasons, there will be a change to the physical space of the lesson.'],
      ['Explain inflation to a child.', 'Inflation is the continuous and generalized increase in the price level.', 'It’s when the same pocket money buys fewer stickers than it used to.'],
      ['Sum up the meeting in one sentence.', 'The team postponed the launch to test with more teachers.', 'Several topics relevant to the progress of the project were discussed.'],
    ];
    const DONO = [['North Model', 'South Model'], ['South Model', 'North Model'], ['North Model', 'South Model']];
    const vezes = (n) => n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`;
    let votos = [];
    const ver = () => {
      const n = votos.length;
      if (n === 3) {
        const norte = votos.filter((v, i) => DONO[i][v] === 'North Model').length;
        el.innerHTML = `<div class="saida" aria-live="polite" style="border:0;padding:0"><b>You voted ${vezes(norte)} for North Model and ${vezes(3 - norte)} for South Model.</b><p>The answers swapped places between rounds so that their order would not influence the choice. Both models are made up.</p></div>${opcoes(['Vote again'])}`;
        ligar(el, '[data-n]', () => { votos = []; ver(); refoco(el, 0); }); return;
      }
      el.innerHTML = `<p><b>Round ${n + 1} of 3.</b> ${rodadas[n][0]}</p><div class="votos"><button type="button" data-n="0"><b>Answer A</b>${rodadas[n][1]}</button><button type="button" data-n="1"><b>Answer B</b>${rodadas[n][2]}</button></div>`;
      ligar(el, '[data-n]', (k) => { votos.push(k); ver(); refoco(el, 0); });
    };
    ver();
  } },
  { ajuda: 'Decide how to treat the shopkeeper. At the next encounter, they remember.', roda(el) {
    const mem = { fiado: 0, pago: 0, ajuda: 0 }; let vez = 1, disse = 'Good evening, stranger. Lantern, rope or conversation?';
    const vezes = (n) => n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`;
    const atos = [
      ['Pay for the lantern', () => { if (mem.fiado) { mem.fiado = 0; mem.pago++; return 'Come to settle up for what you took. I’ve crossed your name out of the notebook.'; } mem.pago++; return mem.pago > 1 ? `You’ve paid fair and square ${vezes(mem.pago)} now. This one comes with a free wick.` : 'Good coin. I’ll remember your face.'; }],
      ['Take it without paying', () => { mem.fiado++; return mem.fiado > 1 ? `That’s ${mem.fiado} lanterns in the notebook. The next one I’m charging to your horse.` : mem.ajuda ? 'Because of that crate you carried, I’ll write it down instead of shouting.' : 'Hey! I wrote that down. The notebook is old, but it doesn’t forget.'; }],
      ['Help with the crates', () => { mem.ajuda++; return mem.fiado ? 'Helping doesn’t erase the debt, but it makes me less keen to collect.' : mem.ajuda > 1 ? 'Again? Keep this up and I’ll put your name on the shop door.' : 'Nobody carries crates for free around here. I owe you one.'; }],
    ];
    const ver = () => {
      const guarda = [mem.pago && `you paid ${vezes(mem.pago)}`, mem.fiado && `you owe ${mem.fiado} ${mem.fiado > 1 ? 'lanterns' : 'lantern'}`, mem.ajuda && `you helped ${vezes(mem.ajuda)}`].filter(Boolean).join(', ');
      el.innerHTML = `<p class="fala" aria-live="polite"><b>Shopkeeper, encounter ${vez}</b>${disse}</p>${opcoes(atos.map((a) => a[0]))}<p><b>What they remember:</b> ${guarda || 'nothing yet'}.</p>`;
      $$('[data-n]', el).forEach((b) => b.removeAttribute('aria-pressed'));
      ligar(el, '[data-n]', (k) => { disse = atos[k][1](); vez++; ver(); refoco(el, k); });
    };
    ver();
  } },
];

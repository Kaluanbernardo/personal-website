/* Conteúdo em inglês. Mesma ordem, ids, fotos e cores de dados.mjs; mudou lá, muda aqui */
import * as pt from './dados.mjs';

const projetos = {
  pauteiro: {
    nome: 'Story Scout', breve: 'An agent that reads public records and pitches stories',
    produto: { Problem: 'Official gazettes hold news, but nobody reads them all', Solution: 'An agent filters notices, cross-checks names and pitches stories', Control: 'Every pitch shows the original passage', Technology: 'An agent with search and source citation' },
    imprensa: ['An agent reads the official gazette before the newsroom does', 'Story Scout goes through public records and delivers story ideas along with the passage behind each one. The reporting stays with the journalist, who decides what is worth a phone call.'],
    pesquisa: ['Language agents for finding news stories in public records', 'The project proposes an agent that selects administrative acts with news potential and justifies each choice with a literal quotation. The evaluation compares its suggestions with a selection made by journalists.', 'data journalism; agents; public records'],
    alt: 'A tower of newspapers from floor to ceiling, with one blue bundle in the middle',
  },
  'arquivo-falado': {
    nome: 'Spoken Archive', breve: 'Ask a podcast archive a question and hear the passage',
    produto: { Problem: 'Old audio is hard to search', Solution: 'A written question leads to the exact minute of the episode', Control: 'The answer plays the original voice, with no synthesis', Technology: 'Transcription and semantic search' },
    imprensa: ['The podcast that answers in its own voice', 'In Spoken Archive, a question brings back the part of the episode where the subject comes up. The tool transcribes the collection, finds the passage and plays the original recording.'],
    pesquisa: ['Semantic retrieval in Portuguese-language sound archives', 'The project combines automatic transcription and search by meaning to locate passages in podcasts. The study looks at errors caused by accents, overlapping speech and proper names.', 'sound archives; semantic search; podcasts'],
    alt: 'A wall of old radios with one of them lit',
  },
  'cade-a-fonte': {
    nome: 'Says Who', breve: 'A reviewer that flags claims without a source',
    produto: { Problem: 'Unsupported claims get past the edit', Solution: 'The editor highlights the sentence and asks for a reference', Control: 'The tool points things out but does not rewrite', Technology: 'A classifier for verifiable claims' },
    imprensa: ['Automatic reviewer asks the annoying editor’s question', 'Says Who reads a draft and highlights sentences that state something verifiable without saying where it came from. The writer decides whether to add the reference, change the text or cut it.'],
    pesquisa: ['Detecting unreferenced claims in news writing', 'The project classifies verifiable sentences and identifies when no source appears nearby. The analysis separates opinion, common knowledge and factual data, categories the model tends to confuse.', 'fact-checking; text editing; classification'],
    alt: 'An empty chair surrounded by microphones',
  },
  'tutor-de-oficina': {
    nome: 'Workshop Tutor', breve: 'Hands-on lessons guided by voice',
    produto: { Problem: 'At the workbench, students can’t use a screen', Solution: 'The tutor talks and follows each step', Control: 'The teacher sets the script and the limits', Technology: 'Real-time voice and a library of manuals' },
    imprensa: ['In the workshop, questions are asked out loud', 'Workshop Tutor follows the practical lesson by voice while the student works. Its answers come from manuals chosen by the teacher, who also receives a list of the class’s questions.'],
    pesquisa: ['Voice tutoring in hands-on vocational education', 'The project investigates a voice assistant in situations where students have their hands full. Classroom observation covers autonomy, response time and the teacher’s role.', 'vocational education; voice; tutoring'],
    alt: 'A workbench with the parts of a drill hanging from wires',
  },
  'tira-teima': {
    nome: 'Blind Vote', breve: 'Two AI answers, one blind vote',
    produto: { Problem: 'Teams choose models on impression', Solution: 'Blind comparison using the team’s own tasks', Control: 'The model’s name only appears after the vote', Technology: 'Human evaluation with defined criteria' },
    imprensa: ['Team picks its AI without knowing the name', 'Blind Vote puts two answers side by side and hides which model wrote each one. Votes follow criteria agreed in advance, and identities are revealed at the end of the round.'],
    pesquisa: ['Blind evaluation of language models on workplace tasks', 'The project applies paired comparison to a team’s real tasks. The protocol records criteria, disagreements between evaluators and the effect of presentation order.', 'model evaluation; paired comparison; work'],
    alt: 'Two identical pedestals with objects covered by pink cloth',
  },
  'fase-bonus': {
    nome: 'Bonus Stage', breve: 'Game characters that remember the player',
    produto: { Problem: 'Side characters repeat the same lines', Solution: 'Each encounter is remembered and changes the next', Control: 'The writer sets what the character can’t say', Technology: 'A language model with memory for each character' },
    imprensa: ['The game’s shopkeeper remembers you didn’t pay', 'In Bonus Stage, side characters keep track of what happened in each encounter. The script defines personality and limits, and the conversation changes with the player’s history.'],
    pesquisa: ['Memory and improvisation in non-playable characters', 'The project examines characters that combine authored scripts and language generation. The discussion covers authorship, narrative coherence and how players perceive agency.', 'video games; narrative; language models'],
    alt: 'A lit arcade machine with an empty stool',
  },
};
export const casos = pt.casos.map((c) => ({ ...c, ...projetos[c.id] }));

const post = (tag, data, min, titulo, ...corpo) => ({ tag, data, min: `${min} min`, quando: `${data}, ${min} min`, titulo, corpo });
const posts = {
  'texto-tres-modos': post('Essay', 'April 28', 8, 'On writing in three modes',
    'Writing for product, for the press and for academia look like three different things. To some extent they are.',
    'A well-written product spec has the rhythm of a news story: it opens with the lead, anticipates counterarguments, cites sources. Whoever reads it has to decide something by the end, and the text exists to shorten that path.',
    'In the newsroom, the deadline forces you to choose what to leave out. In academia, the same choice has to be explained: why this scope, with what method, how far the conclusion holds.',
    'I use a simple exercise. I write about the same subject in all three formats and compare what each one forced me to find out. The academic version usually shows what I was assuming without having checked.'),
  'texto-avaliar-ia': post('AI', 'April 24', 6, 'How to test an AI before you trust it',
    'A good demo says little about the Tuesday when everything goes wrong.',
    'Every AI demo uses an example picked by someone who wants to persuade you. The useful test starts with the cases the team has already got wrong: the badly scanned document, the ambiguous question, the customer who writes without punctuation.',
    'Set aside twenty real tasks, agree on the criteria first and ask two people to evaluate them without talking to each other. Their disagreements teach as much as the model’s answers.',
    'After launch, the set keeps growing. Every complaint becomes a new case, and the next version has to pass it.'),
  'texto-pesquisa-no-produto': post('Product', 'April 20', 4, 'The research that fits inside a product',
    'Discovery methods on a sprint clock.',
    'The sprint lasts two weeks and the ideal study needs two months. The way out is to shrink the question, not the care taken with the answer.',
    'Five well-prepared conversations are enough to discard a bad hypothesis. They do not entitle you to say that “users want” something, and the report needs to put that in writing.'),
  'texto-ias-com-memoria': post('AI', 'April 16', 5, 'What a game teaches about AI memory',
    'Characters that remember the player raise an old question: what is worth forgetting?',
    'In games, remembering everything ruins the scene. A shopkeeper who mentions every previous visit sounds like a database wearing a hat.',
    'Writers solve this by choosing what leaves a mark on a character: a debt, a kindness, a lie. AI assistants face the same choice, except that the user must be able to see and delete what was kept.'),
  'texto-economia-da-atencao': post('Reading', 'April 12', 6, 'Notes toward an economy of attention',
    'What communication research can teach the people who design platforms.',
    'Screen time is easy to measure and hard to interpret. Ten minutes can mean careful reading or someone lost in the menu.',
    'Communication research has dealt with this ambiguity for decades and offers a useful habit: asking what the person was doing, who they were with and what they expected to find. Only then does the metric make sense.'),
  'texto-metodologias-de-descoberta': post('Product', 'April 3', 7, 'Discovery methods in ed-tech',
    'Notes on listening to teachers without turning it into market research.',
    'Teachers get plenty of questionnaires and little feedback. Opening the conversation with what has changed since the last visit improves the quality of what you hear.',
    'Watching a whole class helps too. The problem described in the interview is rarely the one that takes up the most time in the classroom, and the gap between the two often shows where the product can fit in.'),
};
export const textos = pt.textos.map((t) => ({ id: t.id, ...posts[t.id] }));

export const pubs = [
  { titulo: 'Who signs the story: AI agents in the newsroom', tipo: 'Article', onde: 'Example Journal of Communication', ano: 2026 },
  { titulo: 'Product with a reporter’s mind', tipo: 'Talk', onde: 'Example Product Meetup', ano: 2026 },
  { titulo: 'The neighborhood that became a video game level', tipo: 'Feature', onde: 'Example Newspaper', ano: 2025 },
  { titulo: 'Video games and memory in Latin America', tipo: 'Chapter', onde: 'Example Press', ano: 2025 },
  { titulo: 'Prototyping with AI in an afternoon', tipo: 'Workshop', onde: 'Example Innovation Week', ano: 2024 },
  { titulo: 'Why listen to teachers before you code', tipo: 'Interview', onde: 'Example Podcast', ano: 2024 },
];

/* Currículo: os cargos na ordem de dados.mjs. `id` só quando o nome da casa muda, para o endereço do crachá ser o mesmo nos dois idiomas */
export const cargos = [
  { frente: 'prod', tempo: 'since 2024', casa: 'SENAI São Paulo', papel: 'Product Manager, Education Innovation',
    resultado: 'More than 12 digital products, 1 million students and professionals, and an average NPS above 80.',
    detalhes: ['End-to-end development of products and solutions for industry.', 'AI program for industry with more than 100 partnerships and process times cut by up to 50%.', 'Discovery with JTBD, Value Proposition Design, Double Diamond and Design Sprints.', 'Metrics with OKRs and A/B tests, alongside stakeholders at several levels.'] },
  { frente: 'prod', tempo: '2023 to 2024', casa: 'Cortex', papel: 'Data Product Manager',
    resultado: 'Data lake migration: operational SLA cut by 50% and infrastructure costs by around 30%.',
    detalhes: ['Data quality on a reputation monitoring platform.', 'Consolidation of data vendors: churn around 20% lower in the quarter.', 'Product Owner: discovery and translation of business needs into technical specifications.', 'Data Quality Assurance processes and product KPIs.'] },
  { id: 'Vivo e Portal Terra', frente: 'prod', tempo: '2022 to 2023', casa: 'Vivo and Portal Terra', papel: 'Senior Product Manager',
    resultado: 'Terra Byte, built from scratch, reached 8 million monthly pageviews.',
    detalhes: ['Management of the Terra Byte and Terra Game On verticals, from operations to product strategy.', 'Terra Game On went from 0 to 1 million pageviews in three months.', 'Brand campaigns at BGS, CES and Black Friday.', 'Videocasts, web stories and social media products.'] },
  { frente: 'pesq', estudo: true, tempo: 'since 2024', casa: 'ESPM', papel: 'PhD in Communication and Consumption',
    resultado: 'Dissertation on Latin American representation in video games.',
    detalhes: ['Research on how Latin America is imagined in the games industry and on cultural consumption practices.', 'Expected completion in 2028.'] },
  { frente: 'pesq', tempo: '2023 to 2024', casa: 'FAPCOM', papel: 'Lecturer, Digital Journalism',
    resultado: 'Seven courses and around 200 students.',
    detalhes: ['Data Journalism, Cultural Journalism, Writing for TV and Audio, Journalism Theory, Reporting Techniques and Community Journalism.', 'Active learning and project-based learning.', 'Supervision of undergraduate research and participation in ten final-project committees.'] },
  { frente: 'pesq', tempo: '2019 to 2021', casa: 'FMU FIAM-FAAM', papel: 'Lecturer, Digital Journalism',
    resultado: 'Interim deputy coordinator of the Journalism program.',
    detalhes: ['Politics and Economics, Multiplatform Communication, Data Journalism and Convergence Culture.', 'Classes in Journalism, Advertising, Radio and TV, and Public Relations.', 'Coordination of the in-house internship agency.', 'Supervision of dozens of final-year projects.'] },
  { frente: 'pesq', estudo: true, tempo: '2014 to 2016', casa: 'Cásper Líbero', papel: 'MA in Communication',
    resultado: 'Thesis on e-sports, with a final grade of 10 out of 10.',
    detalhes: ['“E-Sports: a case study of how the relationship between sport and video games takes place in contemporary capitalist society” (title translated from Portuguese).', 'Nominated to represent Faculdade Cásper Líbero at the Compós Award.', 'Supervised by Simonetta Persichetti.'] },
  { frente: 'cont', tempo: '2021 to 2022', casa: 'CNN Brasil', papel: 'Executive Editor',
    resultado: 'Led the Health, Technology and Science team through coverage of covid-19 and vaccines.',
    detalhes: ['Sections that led the audience rankings during the pandemic.', 'Management of the team and a network of freelancers.', 'General editor on breaking news shifts.', 'Interim management of podcasts and integration between digital and TV.'] },
  { frente: 'cont', tempo: '2020 to 2021', casa: 'Gizmodo Brasil', papel: 'Editor-in-Chief',
    resultado: 'Revenue up 70% through projects developed with the sales team.',
    detalhes: ['Pageviews up 40% in the quarter, with SEO and data-driven story planning.', 'Team expanded to seven reporters.', 'Editing of features and breaking news.', 'New content formats and products.'] },
  { frente: 'cont', tempo: '2018 to 2020', casa: 'UOL', papel: 'Special Reporter',
    resultado: 'The section grew 40% in audience and 20% in revenue.',
    detalhes: ['Long-form stories on politics, behavior, culture and technology for UOL Tab.', 'Reporting, writing and editing.', 'Multimedia pieces with text, infographics and video.', 'Data storytelling.'] },
  { frente: 'cont', tempo: '2017 to 2018', casa: 'SumUp', papel: 'Communications Analyst',
    resultado: 'Branded content site with 500,000 visits in three months.',
    detalhes: ['Corporate communications at a global German fintech.', 'Media training for executives.', 'Hiring and management of the PR agency.', 'Public statements and integrated campaigns.', 'Communication plans for customer support.'] },
  { frente: 'cont', tempo: '2016 to 2017', casa: 'Green Park Content', papel: 'SEO Manager and Assistant Editor',
    resultado: 'More than ten simultaneous projects, with 100 million monthly pageviews.',
    detalhes: ['SEO and content for Nestlé, Unilever, Pepsico, Danone and Intel.', 'Coordination of more than 50 people in several countries.', 'Audience analysis and keyword research.', 'Technical and content optimization.'] },
  { frente: 'cont', tempo: '2015 to 2016', casa: 'Nexo Jornal', papel: 'Reporter',
    resultado: 'One of the first reporters, involved in shaping the outlet before launch.',
    detalhes: ['Daily and special stories on science, technology, music, public safety, the environment and health.', 'Video scripts.', 'Story pitches.'] },
  { frente: 'cont', tempo: '2014 to 2015', casa: 'Projeto Draft', papel: 'Reporter',
    resultado: 'Profiles of entrepreneurs and daily coverage of innovation and startups.',
    detalhes: ['Curation and writing of the daily news roundup.', 'The “Acelerados” section, on early-stage startups.', 'Interviews and long profiles of major entrepreneurs.', 'Special event coverage.'] },
  { frente: 'cont', tempo: '2013 to 2014', casa: 'Startupi', papel: 'Editor',
    resultado: 'Editing, audience management and special reports on startups.',
    detalhes: ['A specialist startup portal, during the sector’s rapid expansion in Brazil.', 'Writing and editing of stories.', 'Special event coverage.'] },
  { frente: 'cont', tempo: '2012 to 2013', casa: 'Olhar Digital', papel: 'Staff Writer',
    resultado: 'Technology news and features, plus scripts for the TV show.',
    detalhes: ['Hard news on technology and science.', 'Special features.', 'Story suggestions for the TV show.'] },
];
export const formacao = '<li><b>BA in Journalism</b><span>Cásper Líbero, with a grade of 10 out of 10 for the final project</span><time>2010 to 2013</time></li>';

// Conferência: os dois idiomas têm os mesmos itens, na mesma ordem
for (const [a, b, campo] of [[pt.cargos, cargos, 'frente'], [pt.pubs, pubs, 'ano']]) if (a.length !== b.length || a.some((x, i) => x[campo] !== b[i][campo])) throw new Error(`dados.en.mjs não acompanha dados.mjs (${campo})`);
for (const [i, c] of cargos.entries()) if (c.detalhes.length !== pt.cargos[i].detalhes.length) throw new Error(`detalhes diferentes em ${c.casa}`);
for (const c of pt.casos) if (!projetos[c.id]) throw new Error(`projeto sem inglês: ${c.id}`);
for (const t of pt.textos) if (!posts[t.id] || posts[t.id].corpo.length !== t.corpo.length || posts[t.id].min !== t.min) throw new Error(`texto sem inglês ou diferente: ${t.id}`);

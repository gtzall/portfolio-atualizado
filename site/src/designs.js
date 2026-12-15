// Pranchas de marca (Brand Project) da página Designs, que abre só pelo menu.
// Projeto novo = uma entrada nova aqui; a página monta a prancha sozinha (sections/design.js).
// Fonte de cada prancha: o código do próprio projeto (tokens de CSS, tailwind, logos do repositório). Nada inventado.
// Ordem da prancha: capa, paleta, tipografia, telas, marca em três fundos, persona e cartazes (só o portfólio).
//   mark: { gt: true } desenha a marca deste portfólio; { img, word, font, weight, grad } monta a dos outros.
//   cover: cores da capa [fundo, texto]. surfaces: os três fundos da linha "marca" [fundo, cor da marca].
//   page: fundo e texto das páginas do manual [fundo, texto]. accent: cor dos títulos de seção e fios.
//   type: [família, font-family do CSS, uso]. As fontes de fora só carregam quando a prancha abre.
//   concept: a ideia da marca em uma palavra, tirada do texto real do projeto. intro: a luz da primeira tela (ink, grid, glow, paper, night).
import { t } from './core/i18n.js';

export const DESIGNS = [
  {
    id: 'portfolio', concept: t('Colagem.', 'Collage.'), intro: 'ink', name: t('Este portfólio', 'This portfolio'), year: '2026', kind: t('Identidade pessoal', 'Personal identity'),
    lead: t('O carmim e o cinza das minhas colagens viraram o site: fotos em duotom, gótico nos títulos, a marca gt com órbita e a persona que eu desenhei, com rig de expressões.',
      'The carmine and grey of my collages became the site: duotone photos, blackletter titles, the gt mark with its orbit and the persona I drew, with an expression rig.'),
    line: t('Sistemas web da tela ao banco, com cara de colagem.', 'Web systems from screen to database, with a collage look.'),
    mark: { gt: true },
    cover: ['var(--red)', 'var(--cream)'], page: ['#EFE4D6', '#240509'], accent: '#D7192D',
    surfaces: [['var(--cream)', 'var(--red)'], ['var(--red)', 'var(--cream)'], ['var(--blood-ink)', 'var(--red-hi)']],
    palette: [
      [t('carmim', 'carmine'), '#D7192D', 'var(--red)'],
      [t('carmim fundo', 'deep carmine'), '#9A0F1F', 'var(--red-deep)'],
      [t('tinta', 'ink'), '#240509', 'var(--blood-ink)'],
      [t('papel', 'paper'), '#EFE4D6', 'var(--cream)'],
    ],
    type: [
      ['UnifrakturMaguntia', 'var(--f-goth)', t('títulos', 'titles')],
      ['Grenze Gotisch', 'var(--f-mark)', t('a marca gt', 'the gt mark')],
      ['Hanken Grotesk', 'var(--f-sans)', t('texto e interface', 'text and interface')],
    ],
    screens: ['portfolio-capa-1280'],
    faces: ['neutral', 'smirk', 'surprised'],
    // as fotos que o site usa de verdade: o palco do hero (colagem 23), a medusa do manifesto e a rosácea do contato
    posters: [
      ['/img/hero-bg-960.webp', t('eu desenho a interface', 'I design the interface')],
      ['/img/medusa-bg.webp', t('e escrevo o sistema', 'and write the system')],
      ['/img/rose-bg.webp', t('que faz ela funcionar', 'that makes it work')],
    ],
  },
  {
    id: 'sadec', concept: t('Precisão suave.', 'Soft precision.'), intro: 'grid', name: 'SADEC', year: '2026', kind: t('Sistema de design / acadêmico', 'Design system / academic'),
    lead: t('O sistema se chama Precisão suave: uma gramática só para as quatro áreas do portal, e cada área troca apenas o acento. Azul no Delivery, teal na Saúde, lilás no Drone Bot e o painel escuro na Central.',
      'The system is called Soft precision: one grammar for the four areas of the portal, and each area only swaps the accent. Blue for Delivery, teal for Health, lilac for the Drone Bot and the dark panel for the operations center.'),
    line: t('Rede de drones de entrega e cuidado, do portal ao banco.', 'A delivery and care drone network, from the portal to the database.'),
    mark: { img: '/img/brands/sadec-drone-bot.svg', word: 'SADEC', font: '"Inter Tight Variable"', weight: 700 },
    cover: ['#EEEFF2', '#0B1424'], page: ['#FFFFFF', '#0B1424'], accent: '#2868D7',
    surfaces: [['#FFFFFF', '#0B1424'], ['#2868D7', '#FFFFFF'], ['#111A2B', '#E6EBF2']],
    palette: [
      [t('tinta', 'ink'), '#0B1424'],
      [t('azul SADEC', 'SADEC blue'), '#2868D7'],
      [t('teal da Saúde', 'Health teal'), '#0F6E7A'],
      [t('lilás do Drone Bot', 'Drone Bot lilac'), '#C4B8E5'],
      [t('painel da Central', 'operations panel'), '#111A2B'],
      [t('fundo', 'background'), '#EEEFF2'],
    ],
    type: [
      ['Inter Tight', '"Inter Tight Variable"', t('títulos', 'titles')],
      ['Inter', '"Inter Variable"', t('texto', 'text')],
      ['JetBrains Mono', '"JetBrains Mono Variable"', t('dados da Central', 'operations data')],
    ],
    screens: ['sadec-inicio-1280', 'sadec-central-1280', 'sadec-rastreamento-1280'],
  },
  {
    id: 'quizmaster', concept: t('Estudar.', 'Study.'), intro: 'glow', name: 'QuizMaster', year: '2025', kind: t('Web app / TCC', 'Web app / final project'),
    lead: t('Tema escuro em ardósia, com o gradiente de azul para roxo no nome e o de ciano para azul nos botões. Tudo em Inter.',
      'A dark slate theme, with the blue to purple gradient on the name and the cyan to blue one on the buttons. All set in Inter.'),
    line: t('Plataforma de quizzes para estudar e se preparar para provas.', 'A quiz platform for studying and getting ready for exams.'),
    mark: { word: 'QuizMaster', font: '"Inter Variable"', weight: 800, grad: 'linear-gradient(90deg, #60A5FA, #9333EA)' },
    cover: ['#0F172A', '#FFFFFF'], page: ['#1E293B', '#FFFFFF'], accent: '#22D3EE',
    surfaces: [['#0F172A', ''], ['#1E293B', ''], ['#FFFFFF', '']],
    palette: [
      [t('ardósia 900', 'slate 900'), '#0F172A'],
      [t('ardósia 800', 'slate 800'), '#1E293B'],
      [t('ciano', 'cyan'), '#22D3EE'],
      [t('azul', 'blue'), '#60A5FA'],
      [t('roxo', 'purple'), '#9333EA'],
      [t('azul do botão', 'button blue'), '#2563EB'],
    ],
    type: [['Inter', '"Inter Variable"', t('títulos, texto e interface', 'titles, text and interface')]],
    screens: ['quizmaster-inicio-800'],
  },
  {
    id: 'garimpario', concept: t('Garimpo.', 'Treasure hunt.'), intro: 'paper', name: 'Garimpário', year: '2026', kind: 'Full stack / e-commerce',
    lead: t('Garimpo vintage com cara de loja grande: papel quente, terracota, sálvia e mostarda. Playfair Display no nome e nos títulos, Space Grotesk no resto.',
      'Vintage thrifting that feels like a big store: warm paper, terracotta, sage and mustard. Playfair Display for the name and titles, Space Grotesk for the rest.'),
    line: t('Marketplace de moda circular, um brechó online com estética de garimpo.', 'A circular fashion marketplace, an online thrift store that feels like a treasure hunt.'),
    mark: { word: 'Garimpário', font: '"Playfair Display Variable"', weight: 700 },
    cover: ['#F7F3EE', '#281D15'], page: ['#F7F3EE', '#281D15'], accent: '#D45D35',
    surfaces: [['#F7F3EE', '#281D15'], ['#D45D35', '#F7F3EE'], ['#281D15', '#E2B736']],
    palette: [
      [t('papel', 'paper'), '#F7F3EE'],
      [t('tinta', 'ink'), '#281D15'],
      [t('terracota', 'terracotta'), '#D45D35'],
      [t('sálvia', 'sage'), '#C9D9CE'],
      [t('mostarda', 'mustard'), '#E2B736'],
    ],
    type: [
      ['Playfair Display', '"Playfair Display Variable"', t('nome e títulos', 'name and titles')],
      ['Space Grotesk', '"Space Grotesk Variable"', t('texto e interface', 'text and interface')],
    ],
    screens: ['garimpario-inicio-800'],
  },
  {
    id: 'conecta', concept: t('Noite.', 'Night.'), intro: 'night', name: 'Conecta Campus', year: '2026', kind: t('Site estático / acadêmico', 'Static site / academic'),
    lead: t('Noite quase preta, carmim no acento e rosa nos links. O ícone CC com o sublinhado carmim abre a marca, e o site inteiro é Roboto, só HTML e CSS.',
      'Almost black night, carmine for the accent and pink for the links. The CC icon with its carmine underline opens the brand, and the whole site is Roboto, only HTML and CSS.'),
    line: t('Guia estudantil da FIAP Paulista em quatro páginas.', 'A student guide to FIAP Paulista in four pages.'),
    mark: { img: '/img/brands/conecta-icone.svg', word: 'Conecta Campus', font: '"Roboto Variable"', weight: 700 },
    cover: ['#02060E', '#F5F5F7'], page: ['#02060E', '#F5F5F7'], accent: '#FF5C85',
    surfaces: [['#02060E', '#F5F5F7'], ['#C50337', '#F5F5F7'], ['#F5F5F7', '#02060E']],
    palette: [
      [t('noite', 'night'), '#02060E'],
      [t('carmim', 'carmine'), '#C50337'],
      [t('rosa dos links', 'link pink'), '#FF5C85'],
      [t('texto', 'text'), '#F5F5F7'],
      [t('apoio', 'muted'), '#B7BFCB'],
    ],
    type: [['Roboto', '"Roboto Variable"', t('títulos e texto', 'titles and text')]],
    screens: ['conecta-inicio-1280', 'conecta-locais-1280', 'conecta-detalhes-1280'],
  },
];

// Pranchas de marca (Brand Project) da página Designs, que abre só pelo menu.
// Projeto novo = uma entrada nova aqui; a página monta a prancha sozinha (sections/design.js).
// Fonte de cada prancha: o código do próprio projeto (tokens de CSS, tailwind, logos do repositório). Nada inventado.
// Ordem da prancha: capa, paleta, tipografia, telas, marca em três fundos, persona e cartazes (só o portfólio).
//   mark: { gt: true } desenha a marca deste portfólio; { svg, icon } usa o vetor do projeto; { img, word, font, weight } monta a dos outros.
//   sub: índice de type usado no subtítulo quando a letra do título não serve para frase longa. no: cor do risco de "não faça".
//   QuizMaster, Garimpário e Martins têm abertura e tela próprias em sections/scenes.js.
//   cover: cores da capa [fundo, texto]. surfaces: os três fundos da linha "marca" [fundo, cor da marca].
//   page: fundo e texto das páginas do manual [fundo, texto]. accent: cor dos títulos de seção e fios.
//   type: [família, font-family do CSS, uso]. As fontes de fora só carregam quando a prancha abre.
//   share: quanto cada cor da paleta ocupa nas telas do projeto, medido nas capturas; dá a largura das faixas do mosaico.
//   site: endereço no ar. plate: fundo do quadro do ícone, quando a cor da capa o esconderia. hero: imagem do quadro grande no lugar da tela.
//   concept: a ideia da marca em uma palavra, tirada do texto real do projeto. intro: a luz da primeira tela (chrome, grid, glow, paper, night).
import { t } from './core/i18n.js';
import { MM, QUIZ_ICON, QUIZ_NAME } from './brand-marks.js';

export const DESIGNS = [
  {
    id: 'portfolio', concept: t('Colagem.', 'Collage.'), intro: 'chrome', name: t('Este portfólio', 'This portfolio'), year: '2026', kind: t('Identidade pessoal', 'Personal identity'),
    lead: t('O carmim e o cinza das minhas colagens viraram o site: fotos em duotom, gótico nos títulos, a marca gt com órbita e a persona que eu desenhei, com rig de expressões.',
      'The carmine and grey of my collages became the site: duotone photos, blackletter titles, the gt mark with its orbit and the persona I drew, with an expression rig.'),
    line: t('Sistemas web da tela ao banco, com cara de colagem.', 'Web systems from screen to database, with a collage look.'),
    mark: { gt: true },
    cover: ['var(--red)', 'var(--cream)'], page: ['#EFE4D6', '#240509'], accent: '#D7192D',
    surfaces: [['var(--cream)', 'var(--red)'], ['var(--red)', 'var(--cream)'], ['var(--blood-ink)', 'var(--red-hi)']],
    share: [18, 61, 11, 5],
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
    site: 'gustavo-almeida-dev.vercel.app', plate: '#EFE4D6', hero: 'gtz-largo', screens: ['portfolio-capa-1280'],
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
    share: [19, 4, 4, 4, 4, 42],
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
    site: 'global-solution-site.vercel.app', screens: ['sadec-inicio-1280', 'sadec-central-1280', 'sadec-rastreamento-1280'],
  },
  {
    id: 'quizmaster', concept: t('Espiar.', 'Peek.'), intro: 'tape', name: 'QuizMaster', year: '2025', kind: t('Web app / TCC', 'Web app / final project'),
    lead: t('A marca é um Q que olha de lado, como quem espia a carteira vizinha. O nome dele é Espia. As faixas levam o nome das provas, e a turma aparece por trás delas.',
      'The mark is a Q glancing sideways, like someone peeking at the next desk. Its name is Espia. The tapes carry the names of the exams, and the class shows up from behind them.'),
    line: t('Estudar para o ENEM é melhor com a turma.', 'Studying for the entrance exam is better with the class.'),
    mark: { svg: QUIZ_NAME, icon: QUIZ_ICON }, markColor: '#2430F0', sub: 1,
    cover: ['#F3F4F8', '#17131C'], page: ['#FFFFFF', '#17131C'], accent: '#2430F0',
    surfaces: [['#FFFFFF', '#2430F0'], ['#2430F0', '#FFFFFF'], ['#17131C', '#FFFFFF']],
    share: [6, 8, 7, 4, 4, 63],
    palette: [
      [t('azul caneta', 'pen blue'), '#2430F0'],
      [t('tinta', 'ink'), '#17131C'],
      [t('coral', 'coral'), '#FF5B45'],
      [t('lilás', 'lilac'), '#CFC4FF'],
      [t('verde lousa', 'board green'), '#1D7A5F'],
      [t('chão', 'ground'), '#F3F4F8'],
    ],
    type: [
      ['Fenda', '"Fenda"', t('faixas, placar e títulos curtos; alfabeto desenhado para o projeto', 'tapes, score and short titles; an alphabet drawn for the project')],
      ['Gabarito', '"Gabarito Variable"', t('perguntas e botões', 'questions and buttons')],
      ['Figtree', '"Figtree Variable"', t('texto', 'text')],
    ],
    site: 'quizmaster-teste.vercel.app', screens: ['quizmaster-capa-1280', 'quizmaster-provas-1280', 'quizmaster-ranking-1280'],
  },
  {
    id: 'garimpario', concept: t('Uma peça de cada.', 'One of each.'), intro: 'rack', name: 'Garimpário', year: '2026', kind: 'Full stack / e-commerce',
    lead: t('Laranja de laca, berinjela de noite e letra gorda de placa antiga. Como nenhuma peça se repete, a loja também não fica igual: ela muda de cor com a roupa que está à mostra.',
      'Lacquer orange, night aubergine and the fat lettering of an old shop sign. No piece repeats, so the shop never looks the same either: it changes colour with whatever is on show.'),
    line: t('Brechó online em que a cor de cada peça pinta a loja.', 'An online thrift store where the colour of each piece paints the shop.'),
    mark: { word: 'garimpário', font: '"Caprasimo"', weight: 400, appImg: '/img/brands/garimpario-filo.svg' }, sub: 1, no: '#F6FAFC',
    cover: ['#F4701F', '#260A1C'], page: ['#F4701F', '#260A1C'], accent: '#260A1C',
    surfaces: [['#F4701F', '#260A1C'], ['#260A1C', '#F4701F'], ['#BDE4F4', '#260A1C']],
    share: [53, 15, 5, 9],
    palette: [
      [t('laranja de laca', 'lacquer orange'), '#F4701F'],
      [t('berinjela', 'aubergine'), '#260A1C'],
      [t('luar', 'moonlight'), '#BDE4F4'],
      [t('painel', 'panel'), '#F6FAFC'],
    ],
    type: [
      ['Caprasimo', '"Caprasimo"', t('nome e títulos', 'name and titles')],
      ['Literata', '"Literata Variable"', t('texto e interface', 'text and interface')],
      ['Courier Prime', '"Courier Prime"', t('etiquetas de preço', 'price tags')],
    ],
    body: 1,
    site: 'garimpario-demo.vercel.app', plate: '#F6FAFC', screens: ['garimpario-capa-1280', 'garimpario-arara-1280', 'garimpario-entrar-1280'],
  },
  {
    id: 'martins', concept: t('Carro à vista.', 'Cars in plain sight.'), intro: 'door', name: 'Martins Motors', year: '2025', kind: t('Loja de carros', 'Car dealership'),
    lead: t('Um estúdio claro: chão cinza, tinta preta e folha branca, para a cor ficar só no carro. Uma família de letra faz tudo. O verde aparece em um lugar, marcando o melhor valor.',
      'A light studio: grey floor, black ink and white sheets, so the only colour is the car. One type family does everything. Green shows up in one place, marking the best value.'),
    line: t('Carro usado em Guarulhos. Compra, troca e financia.', 'Used cars in Guarulhos. Buy, trade and finance.'),
    mark: { svg: MM, icon: MM }, recolor: 'filter:invert(.5) sepia(1) saturate(9) hue-rotate(310deg)',
    cover: ['#ECEEF2', '#111317'], page: ['#F6F7F9', '#111317'], accent: '#111317',
    surfaces: [['#FFFFFF', '#111317'], ['#111317', '#FFFFFF'], ['#DBDEE5', '#111317']],
    share: [10, 60, 17, 6, 4],
    palette: [
      [t('tinta', 'ink'), '#111317'],
      [t('chão', 'floor'), '#ECEEF2'],
      [t('folha', 'sheet'), '#FFFFFF'],
      [t('apoio', 'muted'), '#5A5F69'],
      [t('melhor valor', 'best value'), '#0B7038'],
    ],
    type: [['Host Grotesk', '"Host Grotesk Variable"', t('títulos, texto e interface', 'titles, text and interface')]],
    site: 'martins-motors-demo.vercel.app', screens: ['martins-capa-1280', 'martins-estoque-1280', 'martins-carro-1280'],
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
    site: 'gtzall.github.io', screens: ['conecta-inicio-1280', 'conecta-locais-1280', 'conecta-detalhes-1280'],
  },
];

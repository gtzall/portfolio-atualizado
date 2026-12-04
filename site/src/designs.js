// Pranchas de marca (Brand Project) da página Designs, que abre só pelo menu.
// Projeto novo = uma entrada nova aqui; a página monta a prancha sozinha (sections/design.js).
// Ordem da prancha: marca, paleta, tipografia, persona (se houver), cartazes.
// mark: 'gt' desenha a marca deste portfólio em HTML; outro valor é o caminho de uma imagem da marca.
import { t } from './core/i18n.js';

export const DESIGNS = [
  {
    id: 'portfolio', name: t('Este portfólio', 'This portfolio'), year: '2026', kind: t('Identidade pessoal', 'Personal identity'),
    lead: t('A identidade do site: a marca gt com a órbita, o carmim das minhas colagens, o gótico nos títulos e a persona com rig de expressões.',
      'The identity of this site: the gt mark with its orbit, the carmine of my collages, blackletter titles and the persona with an expression rig.'),
    mark: 'gt',
    palette: [
      [t('carmim', 'carmine'), '#D7192D', 'var(--red)'],
      [t('carmim fundo', 'deep carmine'), '#9A0F1F', 'var(--red-deep)'],
      [t('tinta', 'ink'), '#240509', 'var(--blood-ink)'],
      [t('papel', 'paper'), '#EFE4D6', 'var(--cream)'],
    ],
    type: [
      ['UnifrakturMaguntia', t('títulos e marca', 'titles and the mark'), 'goth'],
      ['Hanken Grotesk', t('texto e interface', 'text and interface'), 'sans'],
    ],
    faces: ['neutral', 'smirk', 'surprised'],
    posters: [
      ['/img/paradise-poster.webp', t('eu desenho a interface', 'I design the interface')],
      ['/img/cross-poster.webp', t('e escrevo o sistema', 'and write the system')],
      ['/img/roses-poster.webp', t('que faz ela funcionar', 'that makes it work')],
    ],
  },
];

// Ferramentas, tiradas dos repositórios públicos de github.com/gtzall (linguagens e package.json de cada um, nov. 2026).
// "where" lista os repositórios onde a ferramenta aparece; a etiqueta mostra o primeiro e quantos mais.
// Nomes curtos: os projetos em destaque pelo nome, os outros pelo nome do repositório. t(pt, en): texto no idioma da página.
import { t } from './core/i18n.js';

const ME = t('este portfólio', 'this portfolio');
const REACT = ['QuizMaster', 'Garimpário', 'toxicologico', 'carta-online', 'MM', 'gn1', 'atualiza-projeto1'];
// Ordem pensada para quem contrata estágio: primeiro as linguagens, depois as camadas e, por fim, a IA no fluxo.
const JS = ['SADEC', 'QuizMaster', 'Garimpário', 'toxicologico', 'carta-online', 'MM', 'calendario', 'web-portfolio', 'gn1', 'atualiza-projeto1', ME];
export const LAYERS = [
  {
    id: 'linguagens', name: t('linguagens', 'languages'), tools: [
      { sym: 'Jv', name: 'Java', where: ['SADEC'] },
      { sym: 'Py', name: 'Python', where: ['SADEC'], note: t('também no técnico', 'also in my technical course') },
      { sym: 'Sq', name: 'SQL', where: ['SADEC', 'Garimpário'], note: t('SQLite e PostgreSQL', 'SQLite and PostgreSQL') },
      { sym: 'Js', name: 'JavaScript', where: JS },
      { sym: 'Ts', name: 'TypeScript', where: ['QuizMaster', 'Garimpário', 'toxicologico', 'carta-online', 'gn1', 'atualiza-projeto1', 'conecta-cp2'] },
      { sym: 'Ht', name: t('HTML e CSS', 'HTML and CSS'), where: [...JS, 'Conecta Campus', 'conecta-cp2'] },
    ],
  },
  {
    id: 'front', name: 'front-end', tools: [
      { sym: 'Re', name: 'React', where: REACT },
      { sym: 'Nx', name: 'Next.js', where: ['QuizMaster', 'toxicologico', 'carta-online', 'gn1', 'atualiza-projeto1'] },
      { sym: 'Tw', name: 'Tailwind', where: REACT },
      { sym: 'Rx', name: 'Radix UI', where: REACT },
      { sym: 'Fm', name: 'Framer Motion', where: ['QuizMaster', 'Garimpário', 'MM'] },
      { sym: 'Gs', name: 'GSAP', where: [ME] },
    ],
  },
  {
    id: 'back', name: t('back-end e dados', 'back end and data'), tools: [
      { sym: 'Nd', name: 'Node.js', where: ['SADEC'] },
      { sym: 'Nr', name: 'Node-RED', where: ['SADEC'] },
      { sym: 'Sl', name: 'SQLite', where: ['SADEC'] },
      { sym: 'Pg', name: 'PostgreSQL', where: ['Garimpário'], note: t('com segurança por linha (RLS)', 'with row level security (RLS)') },
      { sym: 'Sb', name: 'Supabase', where: ['Garimpário', 'gn1', 'atualiza-projeto1'] },
      { sym: 'Zd', name: 'Zod', where: REACT },
      { sym: 'Tq', name: 'TanStack Query', where: ['Garimpário'] },
    ],
  },
  {
    id: 'entrega', name: t('entrega e qualidade', 'shipping and quality'), tools: [
      { sym: 'Gt', name: t('Git e GitHub', 'Git and GitHub'), where: Array(18).fill(''), all: t('todos os 18 repositórios públicos', 'all 18 public repositories') },
      { sym: 'Te', name: t('Testes', 'Testing'), note: t('node:test, Jest e Vitest', 'node:test, Jest and Vitest'), where: ['SADEC', 'QuizMaster', 'Garimpário'] },
      { sym: 'Dk', name: 'Docker', where: ['SADEC'] },
      { sym: 'Vc', name: 'Vercel', where: ['SADEC', 'QuizMaster', 'Garimpário', 'toxicologico', 'carta-online', 'MM', 'web-portfolio'] },
      { sym: 'Rw', name: 'Railway', where: ['SADEC'] },
      { sym: 'Es', name: 'ESLint', where: ['SADEC', 'QuizMaster', 'Garimpário', 'MM'] },
    ],
  },
  {
    // a IA entra como ferramenta de trabalho, com o que ela fez de verdade neste portfólio
    id: 'ia', name: t('com IA', 'with AI'), tools: [
      { sym: 'Cc', name: 'Claude Code', where: [ME], note: t('agentes que leem, editam e testam o código comigo; eu decido e reviso', 'agents that read, edit and test the code with me; I decide and review') },
      { sym: 'Pe', name: t('Engenharia de prompt', 'Prompt engineering'), where: [ME], note: t('regras e especificações em Markdown guiando cada entrega', 'rules and specs in Markdown guiding every change') },
      { sym: 'Mc', name: 'MCP', where: [ME], note: t('navegador e GitHub ligados ao agente para testar e pesquisar', 'browser and GitHub wired to the agent for testing and research') },
    ],
  },
];


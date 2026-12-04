// Idioma da página: português ou inglês. A escolha fica no localStorage; sem escolha, vale o idioma do navegador.
// O HTML é escrito em português; cada texto traduzível leva o inglês em data-en (texto) ou data-en-<atributo>.
// Trocar de idioma recarrega a página: os módulos montam o texto uma vez só, já no idioma certo.
import { reduced } from './prefs.js';

let stored = null;
try { stored = localStorage.getItem('lang'); } catch {}

export const lang = stored === 'en' || stored === 'pt' ? stored : (navigator.language || '').toLowerCase().startsWith('pt') ? 'pt' : 'en';
export const t = (pt, en) => (lang === 'en' ? en : pt);

// troca os textos estáticos antes de qualquer módulo ler o DOM
export function applyLang() {
  document.documentElement.lang = t('pt-BR', 'en');
  if (lang !== 'en') return;
  for (const el of document.querySelectorAll('*')) {
    for (const a of [...el.attributes]) {
      if (!a.name.startsWith('data-en')) continue;
      const target = a.name.slice(8); // "data-en" troca o texto; "data-en-aria-label" troca aria-label
      if (target) el.setAttribute(target, a.value); else el.textContent = a.value;
    }
  }
}

// a troca não trava a tela: uma cortina carmim com o nome do idioma desce, a página recarrega por baixo dela
// e volta para o mesmo ponto do scroll (finishSwap). instant: a cortina já entra inteira (sobre o menu carmim)
const LABEL = { pt: 'Português', en: 'English' };
export function setLang(next, { instant = false } = {}) {
  const root = document.documentElement;
  try {
    localStorage.setItem('lang', next);
    sessionStorage.setItem('swap', String(Math.round(scrollY)));
    sessionStorage.setItem('swap-label', LABEL[next]);
  } catch {} // sem armazenamento vale só até recarregar, e a volta ao mesmo ponto não acontece
  root.dataset.swap = LABEL[next];
  root.classList.add(instant || reduced ? 'swapping' : 'swap-in');
  setTimeout(() => location.reload(), instant || reduced ? 0 : 380);
}

// chamada no fim do boot: volta ao ponto onde a pessoa estava e levanta a cortina
export function finishSwap(lenis) {
  const root = document.documentElement;
  if (!root.classList.contains('swapping')) return false;
  let y = 0;
  try { y = Number(sessionStorage.getItem('swap')) || 0; sessionStorage.removeItem('swap'); sessionStorage.removeItem('swap-label'); } catch {}
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y);
  requestAnimationFrame(() => {
    root.classList.replace('swapping', 'swap-out');
    setTimeout(() => root.classList.remove('swap-out'), 900);
  });
  return true;
}

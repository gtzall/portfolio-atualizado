// Fragmentos: a capa do estudo de caso chega em pedaços fora do lugar e se monta (ref. "fragment photography").
import { gsap } from 'gsap';
import { reduced } from '../core/motion.js';

const COLS = 12, ROWS = 6;

export async function assemble(hero) {
  const img = hero?.querySelector('img');
  if (reduced || !img) return;
  try { await img.decode(); } catch { return; } // sem imagem não há o que montar
  if (!hero.isConnected) return; // a pessoa já passou para outro projeto
  const w = img.clientWidth, h = img.clientHeight, cw = w / COLS, ch = h / ROWS;
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const bw = img.naturalWidth * scale, bh = img.naturalHeight * scale;
  const layer = document.createElement('div');
  layer.className = 'frags';
  layer.setAttribute('aria-hidden', 'true');
  // blocos de 1 a 3 colunas: a grade regular ficaria com cara de azulejo
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS;) {
    const span = Math.min(gsap.utils.random(1, 3, 1), COLS - c), x = c * cw, y = r * ch;
    const el = document.createElement('i');
    // mesmo recorte do object-fit: cover com object-position: top
    el.style.cssText = `left:${x}px;top:${y}px;width:${span * cw + 1}px;height:${ch + 1}px;background-image:url("${img.currentSrc}");background-size:${bw}px ${bh}px;background-position:${(w - bw) / 2 - x}px ${-y}px`;
    layer.append(el);
    c += span;
  }
  hero.append(layer);
  img.style.opacity = 0;
  gsap.from(layer.children, {
    x: () => gsap.utils.random(-w * 0.16, w * 0.16), y: () => gsap.utils.random(-h * 0.3, h * 0.3),
    scale: () => gsap.utils.random(0.35, 1), autoAlpha: 0,
    duration: 1, ease: 'expo.inOut', stagger: { amount: 0.35, from: 'random' },
    onComplete: () => { img.style.opacity = ''; layer.remove(); },
  });
}

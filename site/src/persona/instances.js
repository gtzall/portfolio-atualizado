// Monta o sprite compartilhado e as três personas fixas da página (hero, sobre, companheiro).
// Quem precisa delas importa heroPersona, aboutPersona ou buddyPersona depois de initPersonas().
import { $ } from '../core/dom.js';
import { reduced } from '../core/motion.js';
import { mountSprite, personaMarkup, createPersona } from './persona.js';

export let heroPersona = null;
export let aboutPersona = null;
export let buddyPersona = null;

const mount = (sel) => {
  const el = $(sel);
  el.innerHTML = personaMarkup();
  return createPersona($('.persona', el), { interactive: !reduced });
};

/* ---------- Montagem: persona (hero, sobre, companheiro) ---------- */
export function initPersonas() {
  mountSprite();
  heroPersona = mount('[data-hero-ava]');
  aboutPersona = mount('[data-about-ava]');
  buddyPersona = mount('[data-buddy-ava]');
}

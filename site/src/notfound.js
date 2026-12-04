// Página 404: a persona fica tonta (estática se a pessoa pediu menos movimento).
import './styles.css';
import { reduced } from './core/prefs.js';
import { mountSprite, personaMarkup, createPersona } from './persona/persona.js';

mountSprite();
const host = document.querySelector('[data-ava]');
host.innerHTML = personaMarkup({ label: 'Avatar do Gustavo, tonto' });
const p = createPersona(host.querySelector('.persona'), { interactive: !reduced });
p.setBase(reduced ? 'sad' : 'dizzy');

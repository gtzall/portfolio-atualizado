// Relógio de São Paulo: mantém todo [data-clock] da página na hora certa.
import { $$ } from './dom.js';

/* ---------- Relógio de São Paulo ---------- */
const clockFmt = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' });

export function initClock() {
  const tick = () => $$('[data-clock]').forEach((el) => { el.textContent = clockFmt.format(new Date()); });
  tick();
  setInterval(tick, 30_000);
}

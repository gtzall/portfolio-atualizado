// Preferências da pessoa, lidas uma vez: fonte única para o site e a 404.
// A mesma regra de movimento roda inline no <head> das duas páginas (classe no-motion antes do CSS).

// escolha explícita no rodapé ('reduced' | 'full') vence a preferência do sistema
// com os dados do site bloqueados o getItem lança: cai na preferência do sistema
let stored = null;
try { stored = localStorage.getItem('motion'); } catch {}
export const reduced = stored ? stored === 'reduced' : matchMedia('(prefers-reduced-motion: reduce)').matches;

export const finePointer = matchMedia('(pointer: fine)').matches;

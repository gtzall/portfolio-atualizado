// Atalhos de consulta ao DOM usados por todos os módulos.
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];

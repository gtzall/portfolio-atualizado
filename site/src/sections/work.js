// Projetos: monta os saves a partir de projects.js, filtra com Flip, mostra a prévia no cursor e abre o estudo de caso.
// Também cuida dos efeitos dos nomes (distorção pela velocidade do scroll e embaralhar no hover).
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$ } from '../core/dom.js';
import { reduced, finePointer, lenis } from '../core/motion.js';
import { PROJECTS } from '../projects.js';
import { t } from '../core/i18n.js';
import { liquid } from '../fx/liquid.js';
import { assemble } from '../fx/fragments.js';

gsap.registerPlugin(Flip);

/* ---------- Projetos: saves (repositórios do GitHub), filtro com Flip, prévia no cursor, estudo de caso ---------- */
const img = (name, widths, alt = '', sizes = '(max-width: 760px) 92vw, 34vw') => {
  if (!widths) return `<img src="/img/${name}.webp" alt="${alt}" loading="lazy">`;
  const srcset = widths.map((w) => `/img/${name}-${w}.webp ${w}w`).join(', ');
  return `<img src="/img/${name}-${widths[0]}.webp" srcset="${srcset}" sizes="${sizes}" alt="${alt}" loading="lazy">`;
};
const pad = (n) => String(n);
// link externo; "of" entra só para o leitor de tela (vários "ver no ar" na mesma lista precisam dizer de qual projeto)
const ext = (href, label, of = '', cls = 'chip') => href
  ? `<a class="${cls}" href="${href}" target="_blank" rel="noopener">${label}<span class="sr-only">${of ? ` ${t('do', 'for')} ${of}` : ''} ${t('(abre em nova aba)', '(opens in a new tab)')}</span></a>`
  : '';

export function initWork() {
  const list = $('[data-slots]');
  // a linha inteira abre o estudo de caso; os links embaixo levam direto ao site no ar e ao código
  list.innerHTML = PROJECTS.map((p) => `<li class="slot" data-id="${p.id}" data-cat="${p.cat}">
    <button class="slot__open" type="button" data-case="${p.id}" aria-haspopup="dialog" aria-label="${p.name}: ${t('abrir o estudo de caso', 'open the case study')}">
      <span class="slot__no">${p.kind}</span>
      ${img(p.cover, p.widths, '', '92vw').replace('<img', '<img class="slot__thumb"')}
      <span class="slot__name">${p.name}</span>
      <span class="slot__meta">${p.line} <span class="sr-only">.</span>${p.stack}.</span>
      <span class="slot__year">${p.year}</span>
    </button>
    ${p.live || p.repo ? `<p class="slot__links">${ext(p.live, t('ver no ar', 'see it live'), p.name)}${ext(p.repo, t('código no GitHub', 'code on GitHub'), p.name)}</p>` : ''}
  </li>`).join('');
  const slots = $$('.slot', list);
  const count = $('[data-count]');
  count.textContent = pad(slots.length);

  // indicador do filtro ativo: uma pílula só, que desliza até o botão clicado
  const filters = $('.dock__filters'), ind = document.createElement('span');
  ind.className = 'dock__ind';
  ind.setAttribute('aria-hidden', 'true');
  filters.prepend(ind);
  filters.classList.add('has-ind');
  const slideInd = (b, instant) => gsap.to(ind, {
    x: b.offsetLeft, y: b.offsetTop, width: b.offsetWidth, height: b.offsetHeight,
    duration: instant || reduced ? 0 : 0.5, ease: 'expo.out', overwrite: true,
  });
  new ResizeObserver(() => slideInd($('[data-filter][aria-pressed="true"]'), true)).observe(filters);

  $$('[data-filter]').forEach((btn) => btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    $$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    const state = reduced ? null : Flip.getState(slots);
    let shown = 0;
    slots.forEach((c) => {
      const on = f === '*' || c.dataset.cat.split(' ').includes(f);
      c.hidden = !on;
      if (on) shown++;
    });
    count.textContent = pad(shown);
    slideInd(btn);
    if (!state) ScrollTrigger.refresh(); // sem Flip a lista muda de altura na hora: os gatilhos de baixo também
    if (state) Flip.from(state, {
      duration: 0.6,
      ease: 'expo.out',
      absolute: true,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5 }),
      onLeave: (els) => gsap.to(els, { autoAlpha: 0, duration: 0.25 }),
      onComplete: () => ScrollTrigger.refresh(), // a lista mudou de altura: os gatilhos do preenchimento também
    });
  }));

  // prévia da capa num painel fixo à direita (só mouse; no toque a capa aparece dentro do save):
  // acompanha o projeto que está no meio da tela, e o mouse sobre uma linha passa na frente
  if (finePointer && !reduced) {
    const prev = $('.slot-preview'), pimg = $('img', prev), canvas = document.createElement('canvas');
    const src = (p) => `/img/${p.cover}${p.widths ? `-${p.widths.at(-1)}` : ''}.webp`;
    let glass, active = -1, hovering = false;
    const set = (i) => {
      if (i === active || i < 0) return;
      active = i;
      slots.forEach((li, k) => li.classList.toggle('is-active', k === i));
      prev.dataset.caseOpen = PROJECTS[i].id;
      if (glass) glass.go(i);
      else pimg.src = src(PROJECTS[i]);
    };
    // roda: cada nome cresce e avança conforme chega ao centro, sem degrau. As posições são medidas no refresh,
    // não a cada quadro, para o scroll não forçar layout.
    const rows = slots.map((li) => ({ li, name: $('.slot__name', li), meta: $('.slot__meta', li), k: 0, y: 0, h: 1 }));
    const measure = () => rows.forEach((r) => { const b = r.li.getBoundingClientRect(); r.y = b.top + scrollY + b.height / 2; r.h = b.height; });
    ScrollTrigger.addEventListener('refresh', measure);
    const off = (r) => (r.y - scrollY - innerHeight / 2) / innerHeight;
    const nearest = () => rows.reduce((best, r, i) => (r.li.hidden || (best >= 0 && Math.abs(off(rows[best])) <= Math.abs(off(r))) ? best : i), -1);
    let rolling = false, since = 0;
    const roll = (time) => {
      if (!rolling) return;
      rows.forEach((r, i) => {
        if (r.li.hidden) return;
        const want = hovering ? Number(i === active) : Math.max(0, 1 - Math.abs(off(r)) * 2.4);
        const d = want - r.k;
        if (Math.abs(d) < 0.001) return;
        r.k += d * 0.14;
        const e = r.k * r.k * (3 - 2 * r.k);
        r.name.style.transform = `translate3d(${e * 34}px,0,0) scale(${0.8 + e * 0.34})`;
        r.meta.style.transform = `translate3d(${e * 34}px,0,0)`;
        r.li.style.setProperty('--on', (0.5 + e * 0.5).toFixed(3));
      });
      if (active < 0) return;
      // o site rola dentro da tela: acompanha a linha; com o mouse parado em cima, desce sozinho e volta
      const r = rows[active];
      glass?.pan(active, hovering ? (1 - Math.cos((time - since) * 0.42)) / 2 : gsap.utils.clamp(0, 1, 0.5 - (off(r) * innerHeight) / (r.h * 0.9)));
    };
    gsap.ticker.add(roll);
    const show = (v) => { prev.classList.toggle('is-on', v); glass?.show(v); };
    // as capas só baixam quando a lista chega perto
    ScrollTrigger.create({ trigger: list, start: 'top bottom+=60%', once: true, onEnter: () => {
      prev.prepend(canvas);
      glass = liquid(canvas, PROJECTS.map((p) => (p.tall ? `/img/${p.tall}.webp` : src(p))));
      if (glass) { prev.classList.add('is-liquid'); if (active > 0) glass.go(active); glass.show(prev.classList.contains('is-on')); } else canvas.remove();
    } });
    ScrollTrigger.create({
      trigger: list, start: 'top 55%', end: 'bottom 62%',
      onToggle: (st) => { rolling = st.isActive; if (rolling) measure(); show(st.isActive); if (!st.isActive) slots.forEach((li) => li.classList.remove('is-active')), active = -1; else set(nearest()); },
      onUpdate: (st) => { if (st.isActive && !hovering) set(nearest()); },
    });
    slots.forEach((li, i) => {
      li.addEventListener('pointerenter', () => { hovering = true; since = gsap.ticker.time; set(i); });
      li.addEventListener('pointerleave', () => { hovering = false; });
    });
    // rolar com o mouse parado sobre a lista não prende a prévia numa linha só
    addEventListener('wheel', () => { hovering = false; }, { passive: true });
    list.classList.add('is-wheel');
  }

  // no toque, cada capa entra se abrindo e desliza por dentro da moldura enquanto sobe
  if (!finePointer && !reduced) $$('.slot__thumb', list).forEach((el) => {
    gsap.from(el, { clipPath: 'inset(18% 12% 18% 12% round 18px)', duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 86%' } });
    gsap.fromTo(el, { objectPosition: '50% 0%' }, { objectPosition: '50% 60%', ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // estudo de caso: um <dialog> só, preenchido com o projeto
  const dlg = $('#case'), body = $('[data-case-body]', dlg);
  let at = 0;
  // a tela que a pessoa clicou vira a capa do estudo de caso, e volta ao fechar (transição nativa do navegador)
  const screenOf = (id) => {
    const prev = $('.slot-preview');
    if (prev.classList.contains('is-on') && prev.dataset.caseOpen === id) return prev;
    const th = $(`.slot[data-id="${id}"] .slot__thumb`, list);
    return th?.offsetWidth ? th : null;
  };
  const morph = async (from, to, change) => {
    if (from) from.style.viewTransitionName = 'case-screen';
    const vt = document.startViewTransition(async () => {
      if (from) from.style.viewTransitionName = '';
      await change();
      const el = to();
      if (el) el.style.viewTransitionName = 'case-screen';
    });
    vt.ready.catch(() => {}); // outra transição pode atropelar esta: a troca de tela acontece do mesmo jeito
    await vt.finished.catch(() => {});
    const el = to();
    if (el) el.style.viewTransitionName = '';
  };
  const open = (i) => {
    i = (i + PROJECTS.length) % PROJECTS.length; at = i;
    const p = PROJECTS[i];
    history.replaceState(null, '', `#save-${p.id}`);
    $('[data-case-ep]', dlg).textContent = p.kind;
    // as capturas se chamam <nome>-1280 e também existem em 640: o navegador escolhe pelo tamanho da coluna
    const shots = p.shots.map(([n, alt]) => img(n.replace(/-1280$/, ''), [640, 1280], alt, '(max-width: 760px) 92vw, 540px')).join('');
    const cover = img(p.cover, p.widths, '', '(max-width: 1100px) 100vw, 1100px');
    // a capa também leva ao site no ar: é o primeiro lugar onde a pessoa clica
    body.innerHTML = `<div class="case__hero">${p.live
      ? `<a href="${p.live}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">${cover}<span class="case__go">${t('abrir o site', 'open the site')}</span></a>`
      : cover}</div>
      <div class="case__body">
        <h2 id="case-title" class="case__title" tabindex="-1">${p.name}</h2>
        <p class="case__role">${p.role.includes(p.year) ? p.role : `${p.role}, ${p.year}`}</p>
        ${p.live || p.repo
          ? `<div class="case__links">${ext(p.live, t('abrir o site', 'open the site'), p.name, 'cta cta--main')}${ext(p.repo, t('código no GitHub', 'code on GitHub'), p.name, 'cta')}</div>`
          : `<p class="case__role">${t('Você está nele agora.', 'You are looking at it.')}</p>`}
        <div class="case__cols">
          <div><h3>${t('Sinopse', 'Overview')}</h3><p>${p.synopsis}</p></div>
          <div><h3>${t('Decisões', 'Decisions')}</h3><p>${p.decisions}</p></div>
          ${p.pending ? `<div class="pending"><h3>${t('Sua parte', 'Your part')}</h3><p>${t('Pendente', 'Pending')}: ${p.pending}</p></div>` : ''}
        </div>
        ${p.shots.length ? `<div class="case__shots">${shots}</div>` : ''}
        ${p.note ? `<p class="case__note">${p.note}</p>` : ''}
        <nav class="case__nav" aria-label="${t('Outros projetos', 'Other projects')}">
          <button class="chip" type="button" data-case-step="-1">${t('projeto anterior', 'previous project')}</button>
          <button class="chip" type="button" data-case-step="1">${t('próximo projeto', 'next project')}</button>
        </nav>
      </div>`;
    $$('[data-case-step]', body).forEach((b) => b.addEventListener('click', () => {
      open(at + Number(b.dataset.caseStep));
      // o botão clicado sumiu com o innerHTML: o foco vai para o título do novo save, não para o <body>
      $('#case-title', body).focus({ preventScroll: true });
      dlg.scrollTop = 0;
    }));
    if (dlg.open) { assemble($('.case__hero', body)); return; }
    const hero = $('.case__hero img', body), from = screenOf(p.id);
    lenis?.stop();
    if (from && !reduced && document.startViewTransition) {
      morph(from, () => hero, async () => { dlg.showModal(); await hero.decode().catch(() => {}); });
      return;
    }
    dlg.showModal();
    assemble($('.case__hero', body));
    if (!reduced) gsap.fromTo(dlg, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'expo.out', clearProps: 'clipPath' });
  };
  // fechar: a capa volta para a tela da lista. Só quando a capa e a tela estão à vista; senão fecha direto
  const shut = (e) => {
    const hero = $('.case__hero img', body), to = screenOf(PROJECTS[at].id);
    if (!to || reduced || !document.startViewTransition || dlg.scrollTop > hero.offsetHeight) return;
    e.preventDefault();
    morph(hero, () => to, () => dlg.close());
  };
  dlg.addEventListener('cancel', shut);
  dlg.addEventListener('submit', shut);
  $$('[data-case]', list).forEach((btn, i) => btn.addEventListener('click', () => open(i)));
  // cartões da órbita do hero (e qualquer outro gatilho fora da lista)
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-case-open]');
    if (b) open(PROJECTS.findIndex((p) => p.id === b.dataset.caseOpen));
  });
  dlg.addEventListener('close', () => { lenis?.start(); history.replaceState(null, '', location.pathname + location.search); }); // mantém ?draft
  // link direto para um save (ex.: /#save-quizmaster)
  const fromHash = PROJECTS.findIndex((p) => location.hash === `#save-${p.id}`);
  if (fromHash >= 0) setTimeout(() => open(fromHash), 400);

  // os gatilhos medem a página ao nascer: numa tarefa à parte, para não somar à montagem numa tarefa longa só
  if (!reduced) setTimeout(() => {
    // cada nome se preenche da esquerda para a direita enquanto sobe pela tela
    $$('.slot__name', list).forEach((el) => gsap.fromTo(el, { '--fill': '0%' }, {
      '--fill': '100%',
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 88%', end: 'top 48%', scrub: 0.6 },
    }));
    gsap.from('.work__title', {
      clipPath: 'inset(0 100% 0 0)',
      duration: 1.3,
      ease: 'power2.inOut',
      scrollTrigger: { trigger: '.work__head', start: 'top 85%' },
    });
  });

}

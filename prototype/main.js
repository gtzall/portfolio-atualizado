/* Protótipo visual v0.1 — interações. Sem dependências. */
(() => {
  const root = document.documentElement;
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = document.getElementById('motion-toggle');
  const isReduced = () => root.dataset.motion === 'reduced';

  /* ---------- Abertura: o nome se forma a partir de pontos ---------- */
  const hero = document.querySelector('.hero');
  const canvas = hero.querySelector('.hero__dots');
  const ctx = canvas.getContext('2d', { willReadFrequently: false });
  const nameEl = hero.querySelector('.hero__name');
  const css = getComputedStyle(root);
  const COLORS = [css.getPropertyValue('--text').trim(), css.getPropertyValue('--blue').trim(), css.getPropertyValue('--signal').trim()];
  let groups = [[], [], []];
  let W = 0, H = 0, R = 3, raf = 0, visible = true;
  const pointer = { x: -1e4, y: -1e4 };
  const K = 0.045, DAMP = 0.82, PUSH_R = 90;

  function sampleTargets() {
    const hr = hero.getBoundingClientRect();
    const off = document.createElement('canvas');
    off.width = W; off.height = H;
    const o = off.getContext('2d', { willReadFrequently: true });
    const cs = getComputedStyle(nameEl);
    o.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    o.fillStyle = '#fff';
    for (const span of nameEl.children) {
      const r = span.getBoundingClientRect();
      const m = o.measureText(span.textContent);
      const asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
      const x = r.left - hr.left + parseFloat(getComputedStyle(span).paddingLeft);
      const y = r.top - hr.top + (r.height - (asc + desc)) / 2 + asc;
      o.fillText(span.textContent, x, y);
    }
    const gap = Math.max(4, Math.round(parseFloat(cs.fontSize) / 30));
    R = gap * 0.38;
    const data = o.getImageData(0, 0, W, H).data;
    const pts = [];
    for (let y = 0; y < H; y += gap) {
      for (let x = 0; x < W; x += gap) {
        if (data[(y * W + x) * 4 + 3] > 128) pts.push([x, y]);
      }
    }
    return pts;
  }

  function build(animate) {
    if (!ctx) return;
    cancelAnimationFrame(raf); raf = 0;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = Math.floor(hero.clientWidth); H = Math.floor(hero.clientHeight);
    if (!W || !H) return; // aba oculta ou layout ainda sem tamanho; o ResizeObserver reconstrói depois
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    groups = [[], [], []];
    for (const [tx, ty] of sampleTargets()) {
      const r = Math.random();
      const c = r < 0.025 ? 2 : r < 0.12 ? 1 : 0; // raros pontos vermelhos, como as flores da I2
      groups[c].push(animate
        ? { tx, ty, x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, wait: (Math.random() * 24) | 0 }
        : { tx, ty, x: tx, y: ty, vx: 0, vy: 0, wait: 0 });
    }
    hero.classList.add('dots-on');
    animate ? kick() : draw();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    groups.forEach((g, i) => {
      ctx.fillStyle = COLORS[i];
      ctx.beginPath();
      for (const p of g) { ctx.moveTo(p.x + R, p.y); ctx.arc(p.x, p.y, R, 0, 6.2832); }
      ctx.fill();
    });
  }

  let last = 0;
  function step(now) {
    // física em passos fixos de ~16,7 ms: converge no mesmo tempo a 30, 60 ou 120 fps
    const n = Math.min(6, Math.max(1, Math.round((now - (last || now - 16.7)) / 16.7)));
    last = now;
    let moving = false;
    for (let i = 0; i < n; i++) moving = physics();
    draw();
    // o loop para sozinho quando os pontos assentam ou o hero sai da tela
    raf = moving && visible ? requestAnimationFrame(step) : (last = 0);
  }

  function physics() {
    let moving = false;
    for (const g of groups) {
      for (const p of g) {
        if (p.wait > 0) { p.wait--; moving = true; continue; }
        const dx = p.x - pointer.x, dy = p.y - pointer.y, d2 = dx * dx + dy * dy;
        if (d2 < PUSH_R * PUSH_R) {
          const d = Math.sqrt(d2) || 1, f = ((PUSH_R - d) / PUSH_R) * 2.2;
          p.vx += (dx / d) * f; p.vy += (dy / d) * f;
        }
        p.vx = (p.vx + (p.tx - p.x) * K) * DAMP;
        p.vy = (p.vy + (p.ty - p.y) * K) * DAMP;
        p.x += p.vx; p.y += p.vy;
        if (!moving && (Math.abs(p.vx) + Math.abs(p.vy) > 0.04 || Math.abs(p.tx - p.x) > 0.4)) moving = true;
      }
    }
    return moving;
  }

  function kick() { if (!raf && visible && !isReduced()) raf = requestAnimationFrame(step); }

  hero.addEventListener('pointermove', (e) => {
    if (isReduced() || e.pointerType === 'touch') return;
    const r = hero.getBoundingClientRect();
    pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
    kick();
  });
  hero.addEventListener('pointerleave', () => { pointer.x = pointer.y = -1e4; kick(); });
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); }).observe(hero);

  let lastW = hero.clientWidth, rt = 0;
  new ResizeObserver(() => {
    if (hero.clientWidth === lastW) return; // ignora a barra de endereço do mobile mudando a altura
    lastW = hero.clientWidth;
    clearTimeout(rt); rt = setTimeout(() => build(false), 150);
  }).observe(hero);

  /* ---------- Navegação: ponto ativo e menu mobile ---------- */
  const links = [...document.querySelectorAll('.nav__list a')];
  const dot = document.querySelector('.nav__dot');
  function setActive(id) {
    let hit = null;
    for (const a of links) {
      const on = a.hash === '#' + id;
      on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
      if (on) hit = a;
    }
    dot.style.opacity = hit ? '1' : '0';
    if (hit) dot.style.transform = `translateX(${hit.offsetLeft + hit.offsetWidth / 2 - 3}px)`;
  }
  const spy = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) setActive(en.target.id);
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main > section').forEach((s) => spy.observe(s));

  const menu = document.getElementById('menu');
  document.querySelector('.nav__menu').addEventListener('click', () => menu.showModal());
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => menu.close()));

  /* ---------- Estudo de caso expansível ---------- */
  document.querySelectorAll('.case-toggle').forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Fechar estudo de caso' : 'Abrir estudo de caso';
      panel.classList.toggle('open', open);
      panel.inert = !open;
    });
  });

  /* ---------- Copiar e-mail ---------- */
  const status = document.querySelector('.contact__status');
  document.querySelectorAll('[data-copy]').forEach((btn) => btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      status.classList.remove('is-error');
      status.textContent = 'E-mail copiado.';
    } catch {
      status.classList.add('is-error');
      status.textContent = 'Não foi possível copiar. Selecione o endereço acima e copie manualmente.';
    }
  }));

  /* ---------- Reveal de títulos e assinatura (só com movimento completo) ---------- */
  const once = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) { en.target.classList.add('in'); once.unobserve(en.target); }
  }, { threshold: 0.4 });
  document.querySelectorAll('.reveal, .foot__sig').forEach((el) => once.observe(el));

  /* ---------- Modo de movimento ---------- */
  function applyMotion(reduced, animateHero) {
    reduced ? (root.dataset.motion = 'reduced') : delete root.dataset.motion;
    root.classList.toggle('reveal-ready', !reduced);
    root.classList.toggle('sig-ready', !reduced);
    toggle.setAttribute('aria-pressed', String(reduced));
    build(animateHero && !reduced);
  }
  toggle.addEventListener('click', () => applyMotion(!isReduced(), true));
  mq.addEventListener('change', (e) => applyMotion(e.matches, false));

  const start = () => applyMotion(mq.matches, true);
  document.fonts.load(`400 100px Gloock`).then(start, start);
})();

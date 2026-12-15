// Duas páginas no build: o site e a 404 (persona-lab.html fica de fora, é só de dev).
// O boot espera as fontes (main.js): as duas do primeiro quadro, só o subconjunto latino, já começam a baixar no <head>.
const firstPaintFonts = /^assets\/(hanken-grotesk|grenze-gotisch)-latin-wght-normal-.*\.woff2$/;

export default {
  build: { rollupOptions: { input: { main: 'index.html', notfound: '404.html' } } },
  plugins: [{
    name: 'preload-first-fonts',
    apply: 'build',
    transformIndexHtml(html, ctx) {
      if (!ctx.bundle || !ctx.filename.endsWith('index.html')) return;
      return Object.keys(ctx.bundle).filter((f) => firstPaintFonts.test(f)).map((f) => ({
        tag: 'link', injectTo: 'head',
        attrs: { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: '', href: `/${f}` },
      }));
    },
  }],
};

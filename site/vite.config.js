// Duas páginas no build: o site e a 404 (persona-lab.html fica de fora, é só de dev).
export default {
  build: { rollupOptions: { input: { main: 'index.html', notfound: '404.html' } } },
};

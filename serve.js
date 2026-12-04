// Servidor estático mínimo do laboratório visual: node serve.js [pasta] [porta]
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.resolve(process.argv[2] || "prototype"), PORT = +(process.argv[3] || 4792);
const T = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".mp4": "video/mp4" };
http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split("?")[0]); if (p.endsWith("/")) p += "index.html";
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT)) return r.writeHead(403).end();
  fs.readFile(f, (e, b) => e ? r.writeHead(404).end("404") : r.writeHead(200, { "Content-Type": T[path.extname(f)] || "application/octet-stream" }).end(b));
}).listen(PORT, "127.0.0.1");

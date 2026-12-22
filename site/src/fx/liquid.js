// Prévia líquida: uma tela em WebGL puro que escorre de uma capa para a outra, ondula com a velocidade do scroll
// e cede ao mouse. Só desenha enquanto há algo se mexendo. Devolve null sem WebGL (a prévia em <img> continua valendo).
import { gsap } from 'gsap';
import { lenis } from '../core/motion.js';

const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;
varying vec2 v;uniform sampler2D a,b;uniform vec2 ra,rb,m,mv;uniform float p,t,vel,dir,box,oa,ob;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec2 fit(vec2 u,vec2 r,float o){return vec2((u.x-.5)*r.x+.5,1.-(1.-u.y)*r.y-o*(1.-r.y));}
void main(){
  // a tela tem uma margem para as bordas poderem ondular
  vec2 u=(v-.5)*1.16+.5;
  u.x+=sin(u.y*3.1416)*vel*.07;
  u.y+=sin(u.x*3.1416)*vel*.09+sin(u.x*7.+t*3.)*abs(vel)*.012;
  vec2 d=u-m;u-=mv*exp(-dot(d,d)*14.);
  vec2 e=abs(vec2((u.x-.5)*box,u.y-.5))-vec2(.5*box,.5)+.03;
  float k=length(max(e,0.))-.03;float al=1.-smoothstep(-.002,.002,k);
  // frente da troca: sobe ou desce com a direção do scroll, com a borda quebrada por ruído
  float w=n(u*vec2(3.,2.)+t*.25)*.6+n(u*7.-t*.2)*.25;
  float y=dir>0.?u.y:1.-u.y;
  float q=smoothstep(0.,.45,p*1.9-y*.6-w);
  float bend=q*(1.-q)*4.;
  vec2 g=vec2(n(u*4.+t*.3)-.5,(n(u*4.+9.)-.5)-dir*.35)*bend*.22;
  vec3 c=mix(texture2D(a,fit(u+g*q,ra,oa)).rgb,texture2D(b,fit(u-g*(1.-q),rb,ob)).rgb,q);
  c+=bend*vec3(.12,.02,.03);
  gl_FragColor=vec4(c*al,al);
}`;

export function liquid(canvas, sources) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(['a', 'b', 'ra', 'rb', 'm', 'mv', 'p', 't', 'vel', 'dir', 'box', 'oa', 'ob'].map((k) => [k, gl.getUniformLocation(prog, k)]));
  gl.uniform1i(U.a, 0); gl.uniform1i(U.b, 1);

  const tex = sources.map((src) => {
    const o = { id: gl.createTexture(), ratio: 1, pan: 0, to: 0, ready: null };
    o.ready = (async () => {
      const im = new Image(); im.src = src; await im.decode();
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, o.id);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      o.ratio = im.naturalWidth / im.naturalHeight;
    })();
    o.ready.catch(() => {});
    return o;
  });

  const s = { from: 0, to: 0, p: 1, dir: 1, vel: 0, mx: .5, my: .5, mvx: 0, mvy: 0 };
  let on = false, box = 1.6, still = 0, want = 0, tween = null;
  const size = () => {
    const dpr = Math.min(devicePixelRatio, 1.5);
    canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr;
    box = canvas.clientWidth / canvas.clientHeight || 1.6;
    gl.viewport(0, 0, canvas.width, canvas.height); still = 0;
  };
  // mesmo recorte de object-fit: cover, preso no topo
  const cover = (r) => (r > box ? [box / r, 1] : [1, r / box]);
  const draw = (time) => {
    if (!on) return;
    s.vel += (gsap.utils.clamp(-1, 1, (lenis?.velocity ?? 0) / 45) - s.vel) * 0.12;
    s.mvx *= 0.92; s.mvy *= 0.92;
    // a capa alta rola por dentro da tela, um pouco atrás do scroll
    const step = (tex[s.to].to - tex[s.to].pan) * 0.09;
    tex[s.to].pan += step;
    const moving = s.p < 1 || Math.abs(step) > 0.0002 || Math.abs(s.vel) > 0.002 || Math.abs(s.mvx) + Math.abs(s.mvy) > 0.0005;
    still = moving ? 0 : still + 1;
    if (still > 3) return; // parado: a última imagem fica na tela sem custar nada
    [s.from, s.to].forEach((i, unit) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex[i].id); });
    gl.uniform2fv(U.ra, cover(tex[s.from].ratio)); gl.uniform2fv(U.rb, cover(tex[s.to].ratio));
    gl.uniform1f(U.oa, tex[s.from].pan); gl.uniform1f(U.ob, tex[s.to].pan);
    gl.uniform2f(U.m, s.mx, s.my); gl.uniform2f(U.mv, s.mvx, s.mvy);
    gl.uniform1f(U.p, s.p); gl.uniform1f(U.t, time % 1000); gl.uniform1f(U.vel, s.vel); gl.uniform1f(U.dir, s.dir); gl.uniform1f(U.box, box);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  gsap.ticker.add(draw);
  new ResizeObserver(size).observe(canvas);
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height;
    const lim = gsap.utils.clamp(-0.09, 0.09);
    s.mvx = lim(s.mvx + (x - s.mx) * 0.5); s.mvy = lim(s.mvy + (y - s.my) * 0.5); s.mx = x; s.my = y;
  });
  canvas.addEventListener('pointerenter', (e) => {
    const r = canvas.getBoundingClientRect();
    s.mx = (e.clientX - r.left) / r.width; s.my = 1 - (e.clientY - r.top) / r.height;
  });

  return {
    // 0 é o topo do site, 1 é o fim da captura
    pan(i, v) { if (Math.abs(tex[i].to - v) > 0.0005) { tex[i].to = v; still = 0; } },
    show(v) { on = v; still = 0; },
    // uma troca por vez: se pedirem outra no meio, a atual acelera e a última pedida vem em seguida (sem salto de imagem)
    async go(i) {
      want = i;
      if (tween) { tween.timeScale(2.6); return; }
      if (s.to === i) return;
      try { await Promise.all([tex[i].ready, tex[s.to].ready]); } catch { return; }
      if (want !== i || tween) return; // já pediram outro
      Object.assign(s, { from: s.to, to: i, p: 0, dir: i >= s.to ? 1 : -1 });
      tween = gsap.to(s, { p: 1, duration: 0.95, ease: 'sine.inOut', onComplete: () => { tween = null; if (want !== s.to) this.go(want); } });
    },
  };
}

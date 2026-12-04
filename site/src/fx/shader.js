// Retícula animada em WebGL para fundos. Porte vanilla do "Halftone Dots" do 21st.dev Shader Builder,
// adaptado de Paper Shaders (https://shaders.paper.design/halftone-dots), licença Apache-2.0.
// Simplificado: só o modo de cursor "ripple", sem blur/hue/oklab. Pausa fora da tela e com a aba oculta.

const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FRAG = `precision mediump float;
uniform vec3 u_colors[4];
uniform vec4 u_scene;   // res.xy, time, intensity
uniform vec4 u_shape;   // scale, radius, warp, grain
uniform vec4 u_cursor;  // mouse.xy (-1..1), presence, strength
float hash21(vec2 p){p=mod(p,31.);p=fract(p*vec2(234.34,435.345));p+=dot(p,p+34.23);return fract(p.x*p.y);}
float grainHash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
  return mix(mix(hash21(i),hash21(i+vec2(1,0)),u.x),mix(hash21(i+vec2(0,1)),hash21(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+vec2(17.,9.2);a*=.5;}return v;}
vec3 palette(float x){float f=clamp(x,0.,1.)*3.;vec3 c=u_colors[0];
  c=mix(c,u_colors[1],smoothstep(0.,1.,clamp(f,0.,1.)));
  c=mix(c,u_colors[2],smoothstep(0.,1.,clamp(f-1.,0.,1.)));
  c=mix(c,u_colors[3],smoothstep(0.,1.,clamp(f-2.,0.,1.)));return c;}
void main(){
  vec2 res=u_scene.xy;float t=u_scene.z;float inten=u_scene.w;
  vec2 p=(gl_FragCoord.xy-.5*res)/min(res.x,res.y);
  vec2 cur=(.5*u_cursor.xy*res)/min(res.x,res.y);
  vec2 d=p-cur;float dist=length(d);
  float m=u_cursor.z*(1.-smoothstep(0.,.42,dist));
  p-=d/max(dist,1e-4)*sin(dist/.42*18.-t*5.)*m*u_cursor.w*.07;
  p*=u_shape.x;
  float cr=cos(1.94),sr=sin(1.94);p=mat2(cr,-sr,sr,cr)*p;
  p+=u_shape.z*(vec2(fbm(p*2.6+1.),fbm(p*2.6+vec2(5.2,1.3)))-.5);
  float cells=13.+inten*42.;vec2 g=p*cells;vec2 id=floor(g);vec2 l=fract(g)-.5;
  if(mod(id.y,2.)>.5)l.x+=.5;l.x=fract(l.x+.5)-.5;
  float src=fbm(p*2.1+vec2(t*.025,-t*.018)+1.);src=mix(src,.5+.5*sin(p.x*2.7+p.y*1.9),.35);
  float r=(.08+src*.36)*u_shape.y;
  float gr=(hash21(id+1.)-.5)*inten*.08;
  float dotm=1.-smoothstep(r-.055,r+.025,length(l)+gr);
  vec3 col=mix(u_colors[0],palette(src),dotm);
  col+=(grainHash(gl_FragCoord.xy)-.5)*u_shape.w;
  gl_FragColor=vec4(clamp(col,0.,1.),1.);
}`;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/**
 * Monta o shader num <canvas> e devolve uma função de limpeza com .pause(bool) (ou null se não houver WebGL).
 * colors: 4 hex (fundo, ..., ponto mais claro). still: desenha um quadro só (movimento reduzido).
 */
export function halftone(canvas, {
  colors, scale = 1.9, radius = 0.8, warp = 0.08, grain = 0.09, intensity = 0.86, speed = 1.3, still = false, cursor = true,
} = {}) {
  const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(prog, n);
  const uScene = U('u_scene'), uCursor = U('u_cursor');
  gl.uniform3fv(U('u_colors'), new Float32Array(colors.flatMap(rgb)));
  gl.uniform4f(U('u_shape'), scale, radius, warp, grain);

  let raf = 0, inView = true, paused = false, bounds = canvas.getBoundingClientRect();
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, p: 0, tp: 0 };
  const start = performance.now();
  const size = () => {
    bounds = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 1); // retícula não precisa de densidade alta: o fbm por pixel é caro
    const w = Math.max(1, Math.round(bounds.width * dpr)), h = Math.max(1, Math.round(bounds.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
  };
  const draw = (now) => {
    raf = 0;
    const k = 0.12; // cursor segue com atraso suave
    mouse.x += (mouse.tx - mouse.x) * k; mouse.y += (mouse.ty - mouse.y) * k; mouse.p += (mouse.tp - mouse.p) * k;
    gl.uniform4f(uScene, canvas.width, canvas.height, still ? 4 : ((now - start) / 1000) * speed, intensity);
    gl.uniform4f(uCursor, mouse.x, mouse.y, mouse.p, 0.65);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!still && inView && !paused && !document.hidden) raf = requestAnimationFrame(draw);
  };
  const go = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const onMove = (e) => {
    const inside = e.clientX >= bounds.left && e.clientX <= bounds.right && e.clientY >= bounds.top && e.clientY <= bounds.bottom;
    mouse.tp = inside ? 1 : 0;
    if (inside) { mouse.tx = ((e.clientX - bounds.left) / bounds.width) * 2 - 1; mouse.ty = -(((e.clientY - bounds.top) / bounds.height) * 2 - 1); }
  };
  const ro = new ResizeObserver(() => { size(); go(); });
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) { bounds = canvas.getBoundingClientRect(); go(); } });
  io.observe(canvas);
  const onVis = () => { if (!document.hidden) go(); };
  document.addEventListener('visibilitychange', onVis);
  const onScroll = () => { if (inView) bounds = canvas.getBoundingClientRect(); }; // fora da tela não mede (evita layout forçado)
  if (cursor && !still) { addEventListener('pointermove', onMove, { passive: true }); addEventListener('scroll', onScroll, { passive: true }); }
  size(); go();
  const destroy = () => {
    cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    removeEventListener('pointermove', onMove); removeEventListener('scroll', onScroll);
  };
  // pausa sem desmontar: o quadro atual fica na tela
  destroy.pause = (v) => { paused = v; if (!v) go(); };
  return destroy;
}

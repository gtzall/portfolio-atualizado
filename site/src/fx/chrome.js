// O letreiro GTZ em cromo: letras desenhadas ponto a ponto, correntes e o olho da marca no vão do G.
// Só carrega quando a prancha do portfólio abre, num computador com WebGL; nos outros casos fica a imagem parada.
import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const LETTERS = [
  { at: [-18.2, -4.3, 0], turn: 0.05, pts: [[11.6,12.3],[4.6,10.0],[1.6,9.2],[-4.6,11.2],[-1.0,7.0],[-2.0,3.4],[0,.6],[-3.8,-3.6],[3.2,-1.3],[8.2,-1.5],[10.9,.6],[10.9,4.9],[3.9,4.9],[5.0,2.95],[7.9,2.95],[7.7,1.7],[6.7,1.15],[3.9,1.25],[2.2,3.2],[2.3,6.2],[4.2,7.6],[8.6,8.3]] },
  { at: [-5.6, -3.6, 1.5], turn: 0.03, pts: [[-2.6,7.0],[-.3,10.3],[4.9,9.7],[12.6,12.9],[9.7,8.9],[11.2,7.0],[7.1,7.1],[6.7,2.6],[8.0,.3],[4.3,-6.4],[3.4,.5],[2.3,2.6],[3.3,6.8]] },
  { at: [5, -4.4, 0], turn: 0.05, pts: [[.2,9.7],[5.2,9.3],[13.6,12.2],[10.6,7.3],[5.9,3.0],[9.4,3.4],[17.2,1.1],[10.0,-1.0],[4.2,-.6],[-3.4,-2.9],[.1,2.2],[4.4,6.5],[2.0,6.2]] },
];
// correntes: pontos da curva, tamanho do elo e quanto balança
const CHAINS = [
  { size: 1.15, sway: 1, pts: [[-52, 15, 14], [-36, 7, 8], [-27, -6, 4], [-21, -11, 2], [-16.5, -7, -2]] },
  { size: 0.72, sway: 0.5, pts: [[-20, 78, -5], [-15, 36, -5], [-13, 14, -4], [-12, 5, -3]] },
  { size: 1.05, sway: 1, pts: [[52, 10, 15], [38, 8, 8], [28, 11.5, 2], [21, 8.5, -2], [14.5, 4.5, -3]] },
  { size: 0.85, sway: 0.9, pts: [[14, -2, -2.5], [21, -5, 0], [28, -10, 4], [29, -19, 8], [27, -29, 12]] },
  { size: 0.5, sway: 0.35, front: true, pts: [[-15.5, -6.4, 4.6], [-6, -9.2, 5.4], [3, -7.6, 5.2], [13, -5.2, 4.4], [20, -3.6, 2]] },
];

const NOISE = 'float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}';
const UV = 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';

// o estúdio que o cromo reflete: horizonte claro, chão carmim e seis faixas de luz
function studio(renderer) {
  const room = new T.Scene();
  room.add(new T.Mesh(new T.SphereGeometry(60, 32, 16), new T.ShaderMaterial({
    side: T.BackSide,
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 p;void main(){float y=p.y;vec3 c=mix(vec3(.012,.006,.01),vec3(.13,.135,.165),smoothstep(-.02,.55,y));c=mix(c,vec3(.95,.95,1.),smoothstep(.02,.0,abs(y-.06))*.9);c=mix(c,vec3(.34,.02,.045),smoothstep(-.1,-.7,y));gl_FragColor=vec4(c,1.);}`,
  })));
  [[-22, 16, 18, 16, 5, '#fff', 9], [20, 20, 10, 22, 3, '#eef1ff', 11], [0, -20, 16, 40, 3, '#d7192d', 7], [30, -4, 10, 3, 26, '#fff', 5],
    [-32, 0, 6, 3, 24, '#ff2a40', 5], [-16, 15, 30, 9, 1.2, '#fff', 6], [18, -9, 34, 12, 0.9, '#ff3a4e', 4]].forEach(([x, y, z, w, hh, color, power]) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, hh), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), side: T.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  });
  const pmrem = new T.PMREMGenerator(renderer), env = pmrem.fromScene(room, 0.012).texture;
  pmrem.dispose();
  return env;
}

const shape = (pts) => new T.Shape(pts.map((p) => new T.Vector2(...p)));
// letra lapidada: um chanfro reto só, e a face levemente curva para o reflexo correr por ela
function solid(pts, depth, bevel, offset) {
  const g = new T.ExtrudeGeometry(shape(pts), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.9, bevelOffset: offset, bevelSegments: 1, curveSegments: 2 });
  const p = g.attributes.position, nn = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    if (nn.getZ(i) < 0.9) continue;
    const x = (p.getX(i) - 5) * 0.045, y = (p.getY(i) - 4) * 0.085 + Math.sin(p.getX(i) * 0.9) * 0.03, l = Math.hypot(x, y, 1);
    nn.setXYZ(i, x / l, y / l, 1 / l);
  }
  return g;
}
// a mesma letra encolhida por dentro, onde mora o cromo desenhado
function inset(pts, off) {
  const s = pts.map((p) => new T.Vector2(...p)), side = T.ShapeUtils.area(s) > 0 ? 1 : -1;
  return new T.ShapeGeometry(new T.Shape(s.map((b, i) => {
    const u = b.clone().sub(s[(i + s.length - 1) % s.length]).normalize(), w = s[(i + 1) % s.length].clone().sub(b).normalize();
    const nu = new T.Vector2(-u.y, u.x).multiplyScalar(side), m = new T.Vector2(-w.y, w.x).multiplyScalar(side).add(nu).normalize();
    return b.clone().addScaledVector(m, Math.min(off / Math.max(0.28, m.dot(nu)), off * 2.6));
  })));
}
const almond = (w, hh) => { const s = new T.Shape(); s.moveTo(-w, 0); s.quadraticCurveTo(0, hh * 2, w, 0); s.quadraticCurveTo(0, -hh * 2, -w, 0); return s; };

export function mountChrome(box, { still = false } = {}) {
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: still });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 400), env = studio(renderer);
  scene.environment = env;

  const chrome = new T.MeshStandardMaterial({ metalness: 1, roughness: 0.09, color: '#eceef2', envMapIntensity: 1.25 });
  const dark = new T.MeshStandardMaterial({ metalness: 1, roughness: 0.2, color: '#3a3c44', envMapIntensity: 1.1 });
  const red = new T.MeshStandardMaterial({ metalness: 1, roughness: 0.16, color: '#e01b31', envMapIntensity: 1.7 });
  const face = new T.ShaderMaterial({
    uniforms: { s: { value: 0 }, k: { value: 1 } }, side: T.DoubleSide,
    vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `varying vec3 w;uniform float s,k;${NOISE}
void main(){float y=(w.y+1.2*sin(w.x*.23+.6)+.55*sin(w.x*.61)+s)/8.5;vec3 c;
vec3 sky=mix(vec3(.90,.92,.97),vec3(.045,.05,.085),smoothstep(.02,.95,y));vec3 gr=mix(vec3(.012,.006,.01),vec3(.62,.10,.15),smoothstep(-.18,-.98,y));
c=mix(gr,sky,smoothstep(-.006,.006,y));c+=vec3(.9,.95,1.)*exp(-pow((y-.66)*13.,2.))*.5;c+=vec3(1.,.5,.55)*exp(-pow((y+.52)*18.,2.))*.35;
float d=w.x*.72+w.y*.9;c+=vec3(.9,.92,1.)*(smoothstep(.985,1.,sin(d*.52+k))*.55);
float sc=n(vec2(w.x*.8+w.y*9.,w.y*.7-w.x*5.));c*=.9+.16*sc;gl_FragColor=vec4(c,1.);}`,
  });

  const logo = new T.Group();
  const letters = LETTERS.map(({ at, turn, pts }) => {
    const g = new T.Group();
    g.add(new T.Mesh(solid(pts, 1.6, 0.95, -0.62), chrome));
    const f = new T.Mesh(inset(pts, 0.95), face); f.position.z = 2.62; g.add(f);
    const rim = new T.Mesh(solid(pts, 1.1, 0.22, 0.42), dark); rim.position.z = -0.95; g.add(rim);
    const line = new T.Mesh(solid(pts, 0.5, 0.16, 0.78), red); line.position.z = -1.5; g.add(line);
    g.position.set(...at);
    g.rotation.z = turn;
    logo.add(g);
    return g;
  });

  // o olho, que acompanha o mouse
  const eye = new T.Group(), gaze = new T.Group(), ring = almond(3.5, 1.55);
  ring.holes.push(almond(2.75, 1.1));
  eye.add(new T.Mesh(new T.ExtrudeGeometry(ring, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.22, bevelSize: 0.16, bevelSegments: 4, curveSegments: 48 }), chrome));
  const back = new T.Mesh(new T.ShapeGeometry(almond(3.1, 1.3), 48), new T.MeshStandardMaterial({ color: '#0a0203', metalness: 0.6, roughness: 0.35 })); back.position.z = 0.1; eye.add(back);
  gaze.add(new T.Mesh(new T.SphereGeometry(1.06, 48, 32), red));
  const pupil = new T.Mesh(new T.SphereGeometry(0.5, 32, 24), new T.MeshStandardMaterial({ color: '#050102', metalness: 0.9, roughness: 0.1 })); pupil.position.set(0.1, 0, 0.77); gaze.add(pupil);
  gaze.position.z = 0.25;
  eye.add(gaze);
  eye.position.set(-11.4, 2.35, 2.2);
  eye.rotation.z = 0.13;
  logo.add(eye);
  logo.scale.setScalar(0.98);
  scene.add(logo);

  // correntes: elos alternados ao longo de uma curva, refeitos a cada quadro para balançar
  const link = new T.TorusGeometry(1, 0.27, 14, 36); link.scale(1.38, 0.92, 1);
  const tmp = new T.Object3D(), ex = new T.Vector3(1, 0, 0), tan = new T.Vector3();
  const chains = CHAINS.map(({ size, sway, pts, front }) => {
    const base = pts.map((p) => new T.Vector3(...p)), curve = new T.CatmullRomCurve3(base.map((p) => p.clone()));
    const n = Math.round(curve.getLength() / (size * 1.9)), mesh = new T.InstancedMesh(link, chrome, n + 1);
    mesh.frustumCulled = false;
    (front ? logo : scene).add(mesh);
    return { base, curve, n, mesh, size, sway };
  });
  const swing = (time, pull) => chains.forEach((c, j) => {
    c.curve.points.forEach((p, i) => {
      const mid = Math.sin((i / (c.base.length - 1)) * Math.PI) * c.sway;
      p.copy(c.base[i]);
      p.y += mid * (Math.sin(time * 0.9 + j * 1.7 + i * 0.6) * 0.5 - pull * 9);
      p.x += mid * Math.cos(time * 0.7 + j + i) * 0.32;
    });
    c.curve.updateArcLengths();
    for (let i = 0; i <= c.n; i++) {
      const u = i / c.n;
      c.curve.getPointAt(u, tmp.position);
      tmp.quaternion.setFromUnitVectors(ex, c.curve.getTangentAt(u, tan));
      tmp.rotateX((i % 2 ? Math.PI / 2 : 0) + 0.25);
      tmp.scale.setScalar(c.size);
      tmp.updateMatrix();
      c.mesh.setMatrixAt(i, tmp.matrix);
    }
    c.mesh.instanceMatrix.needsUpdate = true;
  });

  // serra ao longe, chão molhado e rachaduras no céu
  const land = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ vertexShader: UV, fragmentShader: `varying vec2 v;${NOISE}
float f(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){vec2 p=vec2(v.x*2.84,v.y);float e=abs(v.x-.5)*2.;
vec3 c=vec3(.006,.003,.004)+vec3(.05,.038,.046)*f(p*3.+f(p*5.))*smoothstep(1.,.2,v.y);
float hz=.36;c+=vec3(.26,.012,.03)*exp(-abs(v.y-hz)*8.)*smoothstep(1.,.1,e);c+=vec3(.5,.36,.4)*exp(-abs(v.y-hz-.012)*42.)*smoothstep(.9,.05,e)*.42;
for(int k=0;k<3;k++){float K=float(k);float m=hz-.035*K+(.11-.02*K)*(f(vec2(p.x*(2.4+K)+K*9.,K*3.))*2.-.95)*(.35+e*1.25);float in_=smoothstep(.003,-.003,v.y-m);float t=f(vec2(p.x*14.,(v.y-m)*26.+K));c=mix(c,mix(vec3(.055,.03,.04),vec3(.012,.005,.008),K/2.)*(.5+t),in_);}
if(v.y<hz-.07){float d=hz-.07-v.y;float g=f(vec2((v.x-.5)/(d+.05)*1.6,1./(d+.05)*2.));c=mix(c,vec3(.02,.008,.012)+vec3(.15,.018,.032)*pow(g,2.6)*exp(-d*4.)*smoothstep(1.,.1,e)*1.8,smoothstep(0.,.03,d));}
float cr=abs(f(p*2.3+3.)-.5);c+=vec3(.10,.08,.09)*smoothstep(.0035,.0,cr)*smoothstep(.6,1.1,v.y+e*.4)*.6;
gl_FragColor=vec4(c,1.);}` }));
  land.position.z = -62;
  scene.add(land);

  // brasas
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, dots = new Float32Array(170 * 3);
  for (let i = 0; i < 170; i++) dots.set([(rnd() - 0.5) * 90, (rnd() - 0.5) * 50, rnd() * 36 - 14], i * 3);
  const emberGeo = new T.BufferGeometry(); emberGeo.setAttribute('position', new T.BufferAttribute(dots, 3));
  const embers = new T.Points(emberGeo, new T.PointsMaterial({ color: '#ff5560', size: 0.16, transparent: true, opacity: 0.75 }));
  scene.add(embers);

  const fxc = new EffectComposer(renderer);
  fxc.addPass(new RenderPass(scene, cam));
  fxc.addPass(new UnrealBloomPass(new T.Vector2(1, 1), 0.14, 0.35, 1));
  fxc.addPass(new OutputPass());
  fxc.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: UV, fragmentShader: 'varying vec2 v;uniform sampler2D tDiffuse;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){vec3 c=texture2D(tDiffuse,v).rgb;c+=(h(gl_FragCoord.xy)-.5)*.045;c*=1.-.55*pow(distance(v,vec2(.5))*1.25,2.4);gl_FragColor=vec4(c,1.);}' }));

  const size = () => {
    const w = box.clientWidth, hh = box.clientHeight;
    if (!w || !hh) return;
    renderer.setSize(w, hh, false);
    fxc.setPixelRatio(renderer.getPixelRatio());
    fxc.setSize(w, hh);
    cam.aspect = w / hh;
    cam.position.z = Math.max(64, 55 / (0.536 * cam.aspect)); // o nome cabe inteiro também em tela alta
    cam.updateProjectionMatrix();
    const view = 0.536 * (cam.position.z + 62) * 1.12;
    land.scale.set(Math.max(190, view * cam.aspect), Math.max(67, view), 1);
  };
  size();
  box.append(renderer.domElement);
  const ro = new ResizeObserver(() => { size(); if (still) fxc.render(); });
  ro.observe(box);

  // entrada: cada letra cai de perto e crava, as correntes esticam, o olho abre por último
  const out = (x) => 1 - (1 - x) ** 4, clamp = (x) => Math.max(0, Math.min(1, x));
  let mx = 0, my = 0, tx = 0, ty = 0, t0 = 0, last = 0, raf = 0, on = true;
  const pose = (time) => {
    letters.forEach((g, i) => {
      const k = out(clamp((time - 0.15 - i * 0.2) / 0.75)), [x, y, z] = LETTERS[i].at;
      g.position.set(x, y + (1 - k) * 5, z + (1 - k) * 46);
      g.rotation.set((1 - k) * -0.9, (1 - k) * (i - 1) * 0.9, LETTERS[i].turn);
      g.visible = k > 0;
    });
    const hit = clamp((time - 0.75) / 1.5), pull = (1 - out(clamp(time / 1.1))) + Math.exp(-hit * 6) * Math.sin(hit * 26) * 0.1 * (hit > 0 ? 1 : 0);
    swing(time, pull);
    const open = out(clamp((time - 1.35) / 0.5)), blink = Math.max(0, 1 - Math.abs(((time + 2) % 5.2) - 0.12) / 0.12);
    eye.scale.set(0.8, 0.8 * Math.max(0.04, open * (1 - blink * 0.94)), 0.8);
    eye.visible = time > 1.2;
    gaze.position.x = 0.42 + tx * 0.85;
    gaze.position.y = ty * -0.16;
    logo.rotation.set(-0.09 + ty * 0.09, 0.12 + tx * 0.2, 0.045);
    logo.position.y = 0.2 + Math.sin(time * 0.8) * 0.16;
    face.uniforms.s.value = tx * 1.6 + ty * 1.2;
    face.uniforms.k.value = 1 + tx * 1.5 + (1 - out(clamp((time - 1) / 1.6))) * 5;
    embers.position.y = (time * 0.5) % 8;
  };
  const move = (e) => { const r = box.getBoundingClientRect(); mx = clamp((e.clientX - r.left) / r.width) * 2 - 1; my = clamp((e.clientY - r.top) / r.height) * 2 - 1; };
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (!on) { last = now; return; }
    t0 += Math.min(0.12, (now - (last || now)) / 1000); // fora da tela o tempo para; a aba que volta não pula
    last = now;
    tx += (mx - tx) * 0.07; ty += (my - ty) * 0.07;
    pose(t0);
    fxc.render();
  };
  const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; });
  if (still) { pose(30.9); fxc.render(); } else { io.observe(box); addEventListener('pointermove', move, { passive: true }); raf = requestAnimationFrame(frame); }

  return () => {
    cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener('pointermove', move);
    scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
    env.dispose(); fxc.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
  };
}

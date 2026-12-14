// The home page's three.js scene, run in a Web Worker on an OffscreenCanvas so it never blocks the page.
// A night city in the rain, seen from street level down a long avenue: lit windows, sodium street lamps
// reflected on wet asphalt, and a SpaceView-style measurement on the tallest tower.
// main.js starts it once the page is idle and forwards size, scroll, pointer and visibility as messages.
// Bundled by scripts/build.mjs (three.js included).
import {
  WebGLRenderer, Scene, PerspectiveCamera, InstancedMesh, BoxGeometry, ShaderMaterial, Object3D,
  InstancedBufferAttribute, BufferGeometry, Float32BufferAttribute, LineSegments, Points, PlaneGeometry,
  Mesh, Vector3, AdditiveBlending, Color, Line, LineDashedMaterial, Sprite, SpriteMaterial, CanvasTexture, SRGBColorSpace,
} from 'three';

const FOG = new Color('#1a1117');
const SKY = new Color('#05060a');

// Small deterministic random so the city is the same on every visit.
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

const fogGlsl = /* glsl */ `
uniform vec3 uFog; uniform float uFogNear; uniform float uFogFar; uniform float uTime;
vec3 applyFog(vec3 c, float d) { return mix(c, uFog, smoothstep(uFogNear, uFogFar, d)); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
`;

// Yield to the browser between setup steps so no single task blocks input for long.
const breathe = () => new Promise((r) => setTimeout(r, 0));

const post = (m) => self.postMessage(m);
const nextFrame = self.requestAnimationFrame ? (f) => self.requestAnimationFrame(f) : (f) => setTimeout(() => f(performance.now()), 16);
const cancelFrame = self.cancelAnimationFrame ? (id) => self.cancelAnimationFrame(id) : (id) => clearTimeout(id);
let api = null;
const queue = [];
self.onmessage = (e) => {
  const d = e.data;
  if (d.t === 'init') start(d).then((a) => { api = a; queue.splice(0).forEach((m) => api.on(m)); });
  else if (api) api.on(d);
  else queue.push(d);
};

async function start({ canvas, w: w0, h: h0, dpr = 1, reduced = false, force = false }) {
  const small = w0 < 760;
  let renderer;
  try {
    // Software-rendered WebGL fails here (failIfMajorPerformanceCaveat), and the poster frame stays.
    renderer = new WebGLRenderer({ canvas, antialias: !small, powerPreference: 'low-power', alpha: false, stencil: false, failIfMajorPerformanceCaveat: !force });
  } catch {
    post({ t: 'fail' });
    return null;
  }
  await breathe();
  renderer.setPixelRatio(Math.min(dpr, small ? 1.25 : 1.6));
  renderer.setClearColor(SKY, 1);

  const scene = new Scene();
  const camera = new PerspectiveCamera(small ? 62 : 48, 1, 0.1, 400);
  scene.add(camera);
  const common = { uFog: { value: FOG }, uFogNear: { value: 20 }, uFogFar: { value: 175 }, uTime: { value: 0 } };

  // ---- Sky: a big gradient card behind the city, glowing warm at the horizon ----
  const sky = new Mesh(
    new PlaneGeometry(900, 260),
    new ShaderMaterial({
      uniforms: { uFog: common.uFog, uTop: { value: SKY } },
      depthWrite: false,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
      fragmentShader: `uniform vec3 uFog; uniform vec3 uTop; varying vec2 vUv;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
        void main(){
          float h = smoothstep(0.0, 0.55, vUv.y);
          vec3 c = mix(uFog * 1.35, uTop, h);
          vec2 g = floor(vUv * vec2(900., 260.) / 1.6);
          float s = step(0.9965, hash(g)) * smoothstep(0.35, 0.9, vUv.y);
          gl_FragColor = vec4(c + s * 0.55, 1.);
        }`,
    })
  );
  sky.position.set(0, 100, -230);
  scene.add(sky);

  // ---- Ground: wet asphalt with a faint warm sheen down the avenue ----
  const ground = new Mesh(
    new PlaneGeometry(400, 400),
    new ShaderMaterial({
      uniforms: common,
      vertexShader: `varying vec3 vW; varying float vD;
        void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; vec4 mv = viewMatrix * w; vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `${fogGlsl} varying vec3 vW; varying float vD;
        void main(){
          float lane = exp(-abs(vW.x) * 0.35);
          vec3 c = vec3(0.016, 0.017, 0.022) + vec3(0.09, 0.05, 0.03) * lane * 0.55;
          float dash = step(0.5, fract(vW.z * 0.12)) * step(abs(vW.x), 0.08);
          c += dash * vec3(0.12, 0.1, 0.08);
          gl_FragColor = vec4(applyFog(c, vD), 1.);
        }`,
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.z = -120;
  scene.add(ground);

  // ---- City: one instanced box per building, windows drawn in the shader ----
  const rand = rng(7);
  const blocks = [];
  const lim = small ? 0.55 : 1;
  for (let z = 8; z > -190; z -= 7) {
    for (let side = -1; side <= 1; side += 2) {
      for (let col = 0; col < 7; col++) {
        if (rand() > lim) continue;
        // Sizes and jitter keep every box inside its own 7.5 x 7 cell, so no two faces ever overlap (no z-fighting).
        const w = 3 + rand() * 3;
        const d = 3 + rand() * 3;
        const x = side * (7 + col * 7.5 + rand());
        const far = Math.min(1, -z / 170);
        const h = 3 + rand() * (8 + far * 34) + (col > 2 ? rand() * 10 : 0);
        blocks.push([x, z + rand() * 0.8, w, h, d]);
      }
    }
  }
  const towerX = 15;
  const towerZ = -78;
  const towerH = 62;
  const towers = [[towerX, towerZ, 9, towerH, 9], [-26, -110, 8, 48, 8]];
  const hits = (a, b) => Math.abs(a[0] - b[0]) < (a[2] + b[2]) / 2 + 0.3 && Math.abs(a[1] - b[1]) < (a[4] + b[4]) / 2 + 0.3;
  for (let i = blocks.length - 1; i >= 0; i--) if (towers.some((t) => hits(blocks[i], t))) blocks.splice(i, 1);
  blocks.push(...towers);

  const box = new BoxGeometry(1, 1, 1);
  box.translate(0, 0.5, 0);
  const seeds = new Float32Array(blocks.length);
  const city = new InstancedMesh(
    box,
    new ShaderMaterial({
      uniforms: common,
      vertexShader: `attribute float aSeed;
        varying vec3 vL; flat varying vec3 vN; varying float vD; flat varying float vSeed; varying float vY;
        void main(){
          vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
          vL = (position + vec3(0.5, 0.0, 0.5)) * sc;
          vN = normal; vSeed = aSeed;
          vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.);
          vY = w.y;
          vec4 mv = viewMatrix * w; vD = -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `${fogGlsl}
        varying vec3 vL; flat varying vec3 vN; varying float vD; flat varying float vSeed; varying float vY;
        void main(){
          vec3 c = vec3(0.03, 0.032, 0.045) * (abs(vN.x) > 0.5 ? 0.75 : 1.0);
          if (vN.y < 0.5) {
            float u = abs(vN.x) > 0.5 ? vL.z : vL.x;
            vec2 cell = floor(vec2(u / 0.85, vL.y / 1.05));
            vec2 f = fract(vec2(u / 0.85, vL.y / 1.05));
            float win = step(0.22, f.x) * step(f.x, 0.78) * step(0.28, f.y) * step(f.y, 0.82) * step(0.9, vL.y);
            // floor() everything: hash() amplifies tiny interpolation errors into per-pixel noise otherwise
            vec2 id = cell + floor(vec2(vSeed * 17.3, vSeed * 5.1)) + floor(vN.xz * 9.0 + 0.5);
            float r = hash(id);
            float lit = step(0.78, r);
            lit *= 1.0 - step(0.993, hash(id + floor(uTime * 1.5))) * step(0.9, r);
            float k = hash(id * 1.31);
            vec3 wc = k < 0.62 ? vec3(1.0, 0.66, 0.34) : (k < 0.84 ? vec3(0.6, 0.8, 1.0) : vec3(1.0, 0.3, 0.2));
            c += win * (lit * wc * (0.55 + 0.7 * hash(id + 3.1)) + (1.0 - lit) * vec3(0.018, 0.02, 0.03));
          } else {
            c = vec3(0.02, 0.021, 0.03);
          }
          c += vec3(0.08, 0.045, 0.03) * smoothstep(6.0, 0.0, vY) * 0.6;
          gl_FragColor = vec4(applyFog(c, vD), 1.);
        }`,
    }),
    blocks.length
  );
  const o = new Object3D();
  blocks.forEach(([x, z, w, h, d], i) => {
    o.position.set(x, 0, z);
    o.scale.set(w, h, d);
    o.updateMatrix();
    city.setMatrixAt(i, o.matrix);
    seeds[i] = ((i * 0.618) % 1) * 40;
  });
  box.setAttribute('aSeed', new InstancedBufferAttribute(seeds, 1));
  city.frustumCulled = false;
  scene.add(city);
  await breathe();

  // ---- Street lamps, and their reflections in the wet road (mirrored below y = 0, dimmer) ----
  const lampPos = [];
  const lampA = [];
  for (let z = 6; z > -190; z -= 9) {
    for (const x of [-4.6, 4.6]) {
      lampPos.push(x, 4.2, z); lampA.push(1);
      lampPos.push(x, -4.2, z); lampA.push(0.28);
    }
  }
  const lampGeo = new BufferGeometry();
  lampGeo.setAttribute('position', new Float32BufferAttribute(lampPos, 3));
  lampGeo.setAttribute('aA', new Float32BufferAttribute(lampA, 1));
  const lamps = new Points(
    lampGeo,
    new ShaderMaterial({
      uniforms: { ...common, uPx: { value: renderer.getPixelRatio() } },
      transparent: true, depthWrite: false, blending: AdditiveBlending,
      vertexShader: `attribute float aA; uniform float uPx; varying float vA; varying float vD;
        void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); vD = -mv.z; vA = aA;
          gl_PointSize = uPx * 260.0 / vD; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uFogFar; varying float vA; varying float vD;
        void main(){ vec2 p = gl_PointCoord - 0.5; p.y *= mix(1.0, 0.35, step(vA, 0.5));
          float g = exp(-dot(p, p) * 18.0);
          float f = 1.0 - smoothstep(30.0, uFogFar, vD);
          gl_FragColor = vec4(vec3(1.0, 0.62, 0.3) * g * vA * (0.25 + 0.75 * f), 1.0); }`,
    })
  );
  scene.add(lamps);

  // ---- Rain: line segments that live in camera space so they follow the scroll ----
  const N = small ? 650 : 1500;
  const rp = new Float32Array(N * 6);
  const rk = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    const x = (rand() - 0.5) * 34;
    const y = rand() * 30;
    const z = -2 - rand() * 34;
    rp.set([x, y, z, x, y, z], i * 6);
    rk[i * 2] = 0; rk[i * 2 + 1] = 1;
  }
  const rainGeo = new BufferGeometry();
  rainGeo.setAttribute('position', new Float32BufferAttribute(rp, 3));
  rainGeo.setAttribute('aEnd', new Float32BufferAttribute(rk, 1));
  const rain = new LineSegments(
    rainGeo,
    new ShaderMaterial({
      uniforms: common,
      transparent: true, depthWrite: false, blending: AdditiveBlending,
      vertexShader: `uniform float uTime; attribute float aEnd; varying float vA;
        void main(){ vec3 p = position;
          float y = mod(p.y - uTime * 22.0, 30.0) - 12.0;
          p.y = y - aEnd * 0.9; p.x += aEnd * 0.12;
          vA = (1.0 - aEnd) * smoothstep(-36.0, -4.0, p.z);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
      fragmentShader: `varying float vA; void main(){ gl_FragColor = vec4(vec3(0.55, 0.65, 0.8) * vA * 0.5, 1.); }`,
    })
  );
  rain.frustumCulled = false;
  camera.add(rain);

  // ---- Layout and pointer (sent by main.js) ----
  let w = w0, h = h0;
  const resize = (nw, nh) => {
    w = nw; h = nh;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (reduced) draw(0);
  };
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };

  // ---- SpaceView-style measurement on the tall tower: dashed line, two anchors and a ± label ----
  // Drawn in WebGL (not HTML) so the page itself does no work per frame. Hidden on small screens.
  const A = new Vector3(towerX - 4.5, 0, towerZ + 4.5);
  const B = new Vector3(towerX - 4.5, towerH, towerZ + 4.5);
  const YELLOW = new Color('#ffd400');
  const measure = [];
  if (!small) {
    const mLine = new Line(
      new BufferGeometry().setFromPoints([A, B]),
      new LineDashedMaterial({ color: YELLOW, dashSize: 1.1, gapSize: 0.9, transparent: true, depthTest: false })
    );
    mLine.computeLineDistances();
    const anchors = new Points(
      new BufferGeometry().setFromPoints([A, B]),
      new ShaderMaterial({
        uniforms: { uPx: { value: renderer.getPixelRatio() }, uO: { value: 0 } },
        transparent: true, depthTest: false,
        vertexShader: `uniform float uPx; void main(){ gl_PointSize = 22.0 * uPx; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
        fragmentShader: `uniform float uO; void main(){ float r = length(gl_PointCoord - 0.5);
          float ring = smoothstep(0.5, 0.42, r) * smoothstep(0.26, 0.34, r);
          float fill = smoothstep(0.34, 0.3, r) * 0.25;
          gl_FragColor = vec4(1.0, 0.83, 0.0, (ring + fill) * uO); }`,
      })
    );
    const lc = new OffscreenCanvas(560, 92);
    const g = lc.getContext('2d');
    g.fillStyle = 'rgba(9,9,13,0.82)';
    g.strokeStyle = 'rgba(255,212,0,0.7)';
    g.lineWidth = 3;
    g.beginPath(); g.roundRect(2, 2, 556, 88, 16); g.fill(); g.stroke();
    g.font = '600 40px ui-monospace, Menlo, Consolas, monospace';
    g.textBaseline = 'middle';
    const cw = g.measureText('0000000000').width / 10; // monospace cell width
    g.fillStyle = '#ffd400'; g.fillText('186.4 m', 26, 48);
    g.fillStyle = '#f1efe9'; g.fillText('± 0.9 m', 26 + cw * 8.4, 48);
    const tex = new CanvasTexture(lc);
    tex.colorSpace = SRGBColorSpace;
    const label = new Sprite(new SpriteMaterial({ map: tex, transparent: true, depthTest: false, sizeAttenuation: false }));
    label.center.set(-0.08, 0.5);
    label.position.copy(A).lerp(B, 0.62);
    const k = 2 * Math.tan((camera.fov * Math.PI) / 360) * (30 / 900); // ~30 px tall at any size
    label.scale.set(k * (560 / 92), k, 1);
    for (const o of [mLine, anchors, label]) { o.renderOrder = 10; o.frustumCulled = false; scene.add(o); }
    measure.push(mLine.material, label.material, anchors.material.uniforms.uO);
  }
  const fadeMeasure = (t) => {
    const o = Math.min(1, Math.max(0, (t - 1.2) / 1.2));
    if (!measure.length) return;
    measure[0].opacity = o * 0.9; measure[1].opacity = o; measure[2].value = o;
  };

  let rise = 0;

  function draw(t) {
    common.uTime.value = t;
    ptr.x += (ptr.tx - ptr.x) * 0.04;
    ptr.y += (ptr.ty - ptr.y) * 0.04;
    const drift = reduced ? 0 : Math.sin(t * 0.07) * 0.6;
    camera.position.set(drift + ptr.x * 2.2, 2.4 + rise * 16 - ptr.y * 1.2, 22 - rise * 26);
    camera.lookAt(ptr.x * 6, 9 + rise * 10 - ptr.y * 3, -90);
    fadeMeasure(reduced ? 9 : t);
    renderer.render(scene, camera);
  }

  // ---- Loop: only while the hero is on screen and the tab is visible ----
  let raf = 0, visible = true;
  const t0 = performance.now();
  const loop = (now) => { draw((now - t0) / 1000); raf = nextFrame(loop); };
  const run = () => { if (!raf && visible && !reduced) raf = nextFrame(loop); };
  const stop = () => { cancelFrame(raf); raf = 0; };
  resize(w, h);
  await breathe();
  // Compile shaders in parallel where the GPU driver allows (KHR_parallel_shader_compile).
  await renderer.compileAsync(scene, camera).catch(() => {});
  await breathe();
  draw(0);
  post({ t: 'live' });
  run();

  return {
    on(d) {
      if (d.t === 'size') resize(d.w, d.h);
      else if (d.t === 'ptr') { ptr.tx = d.x; ptr.ty = d.y; }
      else if (d.t === 'rise') { rise = d.v; if (reduced) draw(0); }
      else if (d.t === 'vis') { visible = d.v; visible ? run() : stop(); }
      else if (d.t === 'reduced') { reduced = d.v; reduced ? (stop(), draw(0)) : run(); }
    },
  };
}

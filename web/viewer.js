import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const $ = (id) => document.getElementById(id);
const canvas = $('scene');
const scene = new THREE.Scene();
// Transparent canvas reveals the lightweight blueprint background in CSS.
scene.fog = new THREE.Fog(0x172b3b, 4, 12);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
// IBL baked from three softbox panels — sharper highlights than a plain room probe.
{
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new THREE.Scene();
  const softbox = (size, color, intensity, x, y, z) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
    });
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
    panel.position.set(x, y, z);
    panel.lookAt(0, 0.4, 0);
    env.add(panel);
  };
  softbox(3.2, [1, 0.97, 0.92], 1.25, 2.5, 2.2, 1.5); // key, warm
  softbox(4.5, [0.72, 0.84, 1], 0.35, -3, 1.6, -1.5); // fill, cool
  softbox(2.4, [1, 1, 1], 1.7, 0.5, 3.4, -2.5); // top highlight
  softbox(9, [0.55, 0.5, 0.45], 0.16, 0, -0.6, 0); // dim ground bounce
  scene.environment = pmrem.fromScene(env, 0.05).texture;
  scene.environmentIntensity = 0.85;
  pmrem.dispose();
}
scene.add(new THREE.HemisphereLight(0xffffff, 0x777968, 1.6));
const key = new THREE.DirectionalLight(0xfff7ed, 1.8);
key.position.set(-3, 5, 4);
scene.add(key);
const fill = new THREE.DirectionalLight(0xffffff, 1);
fill.position.set(3, 2, 3);
scene.add(fill);
const rim = new THREE.DirectionalLight(0xffffff, 0.8);
rim.position.set(-1.2, 3.2, -4);
scene.add(rim);
// Soft shadows from the key light only; skipped on touch devices to protect perf.
const coarse = matchMedia('(pointer:coarse)').matches;
renderer.shadowMap.enabled = !coarse;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false; // escena y luces estáticas: el mapa solo se regenera al cambiar (ahorra ~40% de draw calls)
key.castShadow = !coarse;
key.shadow.mapSize.set(1024, 1024);
key.shadow.camera.left = -1.8;
key.shadow.camera.right = 1.8;
key.shadow.camera.top = 1.8;
key.shadow.camera.bottom = -1.8;
key.shadow.camera.near = 0.1;
key.shadow.camera.far = 12;
key.shadow.bias = -0.0004;
key.shadow.normalBias = 0.02;
key.target.position.set(0, 0.4, 0);
scene.add(key.target);
key.shadow.camera.updateProjectionMatrix();
// Ground disc that fades into the page background; keeps the model visually grounded.
{
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d'),
    grad = g.createRadialGradient(128, 128, 36, 128, 128, 128);
  grad.addColorStop(0, 'rgba(43,64,80,0.45)');
  grad.addColorStop(0.55, 'rgba(33,54,70,0.15)');
  grad.addColorStop(1, 'rgba(23,43,59,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(3.6, 48),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.004;
  floor.receiveShadow = !coarse;
  scene.add(floor);
  // Soft contact shadow that anchors the model to the floor.
  const s = document.createElement('canvas');
  s.width = s.height = 256;
  const sg = s.getContext('2d'),
    sgrad = sg.createRadialGradient(128, 128, 20, 128, 128, 128);
  sgrad.addColorStop(0, 'rgba(0,0,0,.38)');
  sgrad.addColorStop(0.6, 'rgba(0,0,0,.15)');
  sgrad.addColorStop(1, 'rgba(0,0,0,0)');
  sg.fillStyle = sgrad;
  sg.fillRect(0, 0, 256, 256);
  const stex = new THREE.CanvasTexture(s);
  stex.colorSpace = THREE.SRGBColorSpace;
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.85, 48),
    new THREE.MeshBasicMaterial({ map: stex, transparent: true }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.002;
  scene.add(shadow);
}
const camera = new THREE.PerspectiveCamera(34, 1, 0.005, 30);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.minDistance = 0.12;
controls.maxDistance = 5;
controls.maxPolarAngle = Math.PI * 0.49;
controls.enablePan = false;
controls.enableZoom = false;
// Horizontal touch drag or mouse drag rotates; vertical touch scrolls the page.
canvas.style.touchAction = 'pan-y';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const vector = (a) => new THREE.Vector3(...a);
const ORBIT_SECONDS = 90; // ciclo de cámara: 360° / 90 s — misma velocidad angular que el arco de entrada (12°/3 s)
let root,
  phases = [],
  current = 0,
  pinned = 0,
  transition = null,
  intro = null,
  orbit = null,
  ghostAnim = null,
  titleTimer,
  previewTimer,
  inviteDismissed = false;
const meshes = [],
  raycaster = new THREE.Raycaster();
let selected = [],
  pointerStart = null;
const base = new Map();
// Selection is amber; the location guide is green and stays anchored in world space.
const SELECTION_COLOR = 0xffc63f;
const LOCATION_COLOR = 0x9cc47e;
const leaderGeometry = new LineGeometry();
leaderGeometry.setPositions([0, 0, 0, 0, 0, 0]);
const leaderLine = new Line2(
  leaderGeometry,
  new LineMaterial({
    color: LOCATION_COLOR,
    linewidth: 1.5,
    transparent: true,
    opacity: 0.85,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  }),
);
leaderLine.frustumCulled = false;
leaderLine.renderOrder = 10;
leaderLine.visible = false;
scene.add(leaderLine);
const dotCanvas = document.createElement('canvas');
dotCanvas.width = dotCanvas.height = 32;
const dotContext = dotCanvas.getContext('2d');
dotContext.fillStyle = '#9CC47E';
dotContext.beginPath();
dotContext.arc(16, 16, 15, 0, Math.PI * 2);
dotContext.fill();
const dotTexture = new THREE.CanvasTexture(dotCanvas);
dotTexture.colorSpace = THREE.SRGBColorSpace;
const leaderDot = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: dotTexture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  }),
);
leaderDot.renderOrder = 11;
leaderDot.visible = false;
scene.add(leaderDot);
// Lluvia decorativa de la fase rebosaderos: nube blanca sobre el módulo y lluvia acotada al
// área del cultivo (1 nube fusionada + 1 LineSegments ⇒ 2 draw calls, coste por frame mínimo).
// Con prefers-reduced-motion se oculta por completo (es animación continua).
const smokeCanvas = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  let seed = 19;
  const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 110; i++) {
    const x = 24 + random() * 80,
      y = 28 + random() * 72;
    const r = 8 + random() * 23;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(230,238,245,.09)');
    g.addColorStop(1, 'rgba(230,238,245,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return c;
})();
const rain = (() => {
  const group = new THREE.Group();
  group.visible = false;
  const cloud = new THREE.Group();
  const smokeMap = new THREE.CanvasTexture(smokeCanvas);
  smokeMap.colorSpace = THREE.SRGBColorSpace;
  for (let i = 0; i < 12; i++) {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: smokeMap,
        color: 0xcbd5dd,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        rotation: i * 2.4,
      }),
    );
    const angle = i * 2.4;
    sprite.position.set(Math.cos(angle) * 0.19, Math.sin(i * 1.7) * 0.045, Math.sin(angle) * 0.08);
    sprite.scale.set(0.27 + (i % 3) * 0.025, 0.17 + (i % 2) * 0.035, 1);
    cloud.add(sprite);
  }
  cloud.position.y = 1.22;
  group.add(cloud);
  const DROPS = 64; // -25% de gotas (feedback r10b)
  const Y0 = 1.1; // base de la nube
  const Y1 = 0.79; // interior del módulo (el agua cae al área de cultivo)
  const positions = new Float32Array(DROPS * 6);
  const colors = new Float32Array(DROPS * 6);
  const line = new THREE.LineSegments(
    new THREE.BufferGeometry(),
    new THREE.LineBasicMaterial({
      color: 0xb9d6e2,
      vertexColors: true, // variación de brillo por gota (feedback r10c) — se lee como opacidad
      transparent: true,
      opacity: 0.65, // feedback r10b: 60–75%
      depthWrite: false,
      toneMapped: false,
    }),
  );
  line.geometry.setAttribute(
    'position',
    new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage),
  );
  line.geometry.setAttribute(
    'color',
    new THREE.BufferAttribute(colors, 3).setUsage(THREE.DynamicDrawUsage),
  );
  line.frustumCulled = false;
  group.add(line);
  const drops = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const spawn = (d) => {
    // Zona fija sobre el módulo (0.72 × 0.48 m): ninguna gota cae fuera de la silueta.
    d.x = rnd(-0.27, 0.2);
    d.z = rnd(-0.17, 0.17);
    d.y = Y0 - rnd(0, 0.12);
    d.speed = rnd(0.9, 1.9); // variación un poco mayor (feedback r10b)
    d.len = rnd(0.018, 0.042); // longitud ±25% (feedback r10c)
    d.vx = rnd(-0.012, 0.012); // deriva lateral mínima por gota (feedback r10c)
    d.tint = 0.82 + Math.random() * 0.18; // brillo ±20% (feedback r10c)
  };
  for (let i = 0; i < DROPS; i++) {
    spawn((drops[i] = {}));
    drops[i].y = rnd(Y1, Y0);
  }
  let last = 0;
  group.update = (now) => {
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    group.position.x = Math.sin(now * 0.00028) * 0.09; // deriva lenta de la nube (~13 s por ciclo)
    cloud.children.forEach((sprite, i) => {
      sprite.material.rotation = i * 2.4 + now * 0.000018 * (i % 2 ? 1 : -1);
      sprite.material.opacity = 0.22 + Math.sin(now * 0.0006 + i) * 0.025;
    });
    for (let i = 0; i < DROPS; i++) {
      const d = drops[i];
      d.y -= d.speed * dt;
      d.x += d.vx * dt;
      if (d.y < Y1) spawn(d);
      positions.set([d.x, d.y, d.z, d.x, Math.min(Y0, d.y + d.len), d.z], i * 6);
      const fade = Math.min(1, (Y0 - d.y) / 0.06, (d.y - Y1) / 0.035);
      const tint = d.tint * Math.max(0, fade);
      colors.set([tint, tint, tint, tint * 0.12, tint * 0.12, tint * 0.12], i * 6);
    }
    line.geometry.attributes.position.needsUpdate = true;
    line.geometry.attributes.color.needsUpdate = true;
  };
  return group;
})();
scene.add(rain);
// Fase "Cómo funciona": el recorrido del agua en bucle sobre el modelo completo
// (lluvia → sustrato → drenaje → depósito → bomba → goteo). Esquema técnico: las perlas y la
// ruta se dibujan a través del módulo (depthTest:false, renderOrder 6/7 — por encima del agua,
// bajo la guía verde). 1 instanced mesh (48 perlas) + 1 Line = 2 draw calls solo en esta fase;
// no toca el sistema lluvia/nube congelado. Con prefers-reduced-motion la fase es accesible y
// estática (perlas en pose inicial, sin animación).
const cycle = (() => {
  const group = new THREE.Group();
  group.visible = false;
  // Puntos de la ruta (mundo, metros, Y-up), anclados al modelo del generador:
  // bajo el gotero este para cerrar el bucle en la misma columna de infiltración.
  const P = [
    [0.08, 1.08, 0], // 0 lluvia en el aire — la caída (~0.3 m ≈ 80–120 px en esta cámara)
    // hace que "1 · Lluvia" se lea como agua cayendo sin añadir un meteorológico (review r11b)
    [0.08, 0.775, 0], // 1 superficie del sustrato
    [0.08, 0.36, 0], // 2 percolación (sustrato → célula drenante 0.414 → cassette 0.3675)
    [0, 0.14, 0], // 3 entrada al depósito (cerca de la superficie, entre h=90 y 150)
    [0.3, 0.075, 0.17], // 4 succión de la bomba
    [0.3, 0.115, 0.17], // 5 cuerpo de la bomba
    [0.37, 0.15, 0.17], // 6 riser
    [0.37, 0.535, 0.17], // 7 riser arriba
    [0.37, 0.535, 0.015], // 8
    [0.3, 0.535, 0.015], // 9
    [0.3, 0.63, 0.015], // 10 filtro de riego
    [0.3, 0.7, 0.015], // 11
    [0.3, 0.7, -0.05], // 12 válvula NC
    [0.355, 0.7, -0.05], // 13
    [0.355, 0.77, -0.05], // 14
    [0.19, 0.77, -0.05], // 15
    [0.135, 0.782, -0.05], // 16
    [0.08, 0.782, 0], // 17 anillo de goteo / gotero este
    [0.08, 0.775, 0], // 18 goteo al sustrato (cierra el bucle hacia 0)
  ];
  const cum = [0];
  for (let i = 1; i < P.length; i++) {
    const dx = P[i][0] - P[i - 1][0],
      dy = P[i][1] - P[i - 1][1],
      dz = P[i][2] - P[i - 1][2];
    cum.push(cum[i - 1] + Math.sqrt(dx * dx + dy * dy + dz * dz));
  }
  const totalLen = cum[cum.length - 1];
  const at = (d, out) => {
    d = Math.max(0, Math.min(totalLen, d));
    let i = 1;
    while (i < cum.length - 1 && cum[i] <= d) i++;
    const s = i >= cum.length ? cum.length - 1 : i;
    const a = cum[s - 1],
      seg = cum[s] - a || 1,
      t = (d - a) / seg;
    out.set(
      P[s - 1][0] + (P[s][0] - P[s - 1][0]) * t,
      P[s - 1][1] + (P[s][1] - P[s - 1][1]) * t,
      P[s - 1][2] + (P[s][2] - P[s - 1][2]) * t,
    );
  };
  // Ruta muestreada densamente: la intensidad por vértice (grayscale × color teal)
  // marca el tramo de la etapa activa, sin ocultar el resto del recorrido.
  const NSAMP = 240;
  const lineCol = new Float32Array(NSAMP * 3).fill(0.35);
  const tmpV = new THREE.Vector3();
  const lineGeo = new THREE.BufferGeometry();
  const linePos = new Float32Array(NSAMP * 3);
  for (let s = 0; s < NSAMP; s++) {
    at((s / (NSAMP - 1)) * totalLen, tmpV);
    linePos[s * 3] = tmpV.x;
    linePos[s * 3 + 1] = tmpV.y;
    linePos[s * 3 + 2] = tmpV.z;
  }
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
  lineGeo.setAttribute('color', new THREE.BufferAttribute(lineCol, 3));
  const path = new THREE.Line(
    lineGeo,
    new THREE.LineBasicMaterial({
      color: 0x3f93a8,
      vertexColors: true,
      transparent: true,
      opacity: 0.28, // guía secundaria (feedback revisor r11)
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
    }),
  );
  path.renderOrder = 6;
  path.frustumCulled = false;
  group.add(path);
  const DROPS = 48;
  // Variación determinista por perla (no cambia de una vuelta a otra): espaciado
  // orgánico ±0.008, velocidad ±5% y escala ±10% — flujo, no nodos de diagrama.
  const frac = (x) => x - Math.floor(x);
  const off = [],
    spd = [],
    scl = [];
  for (let i = 0; i < DROPS; i++) {
    off.push(frac(Math.sin(i * 12.9898) * 43758.5453) * 0.016 - 0.008);
    spd.push(1 + 0.05 * Math.sin(i * 2.399));
    scl.push(0.9 + 0.2 * frac(Math.sin(i * 78.233) * 43758.5453));
  }
  const pearls = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.0075, 10, 8), // −37% diámetro (feedback revisor r11)
    new THREE.MeshBasicMaterial({
      color: 0x5fc4d9,
      transparent: true,
      opacity: 0.6, // suave: la etapa activa lleva la intensidad
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
    }),
    DROPS,
  );
  pearls.renderOrder = 7;
  pearls.frustumCulled = false;
  pearls.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  pearls.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(DROPS * 3).fill(1), 3);
  const pearlI = pearls.instanceColor.array;
  group.add(pearls);
  // El nivel del agua simula la reserva que sube con la lluvia y baja al bombear
  // (misma fórmula del generador: scale.y = h/200; y = 0.055 + 0.1·scale.y; reposo h=200).
  const setWater = (h) => {
    const w = meshes.find((o) => o.name === 'RAINLAB_WATER');
    if (w) {
      w.scale.set(1, h / 200, 1);
      w.position.y = 0.055 + (h / 200) * 0.1;
    }
  };
  const hAt = (t) =>
    t < 0.2 ? 70 + (150 - 70) * (t / 0.2) : t < 0.43 ? 150 : 150 - (150 - 90) * ((t - 0.43) / 0.57);
  // Etapas para el subtítulo, por fracción de longitud recorrida.
  const stages = [
    [0, cum[1] / totalLen, '1 · Lluvia'],
    [cum[1] / totalLen, cum[2] / totalLen, '2 · Se infiltra en la base'],
    [cum[2] / totalLen, cum[4] / totalLen, '3 · Se almacena en el depósito'],
    [cum[4] / totalLen, 1, '4 · La bomba riega por goteo'],
  ];
  const smooth01 = (x) => {
    const t = Math.max(0, Math.min(1, x));
    return t * t * (3 - 2 * t);
  };
  // Etapa activa: tramo al 100% de intensidad, resto de la ruta a 0.35–0.55
  // (guía tenue — presencia de agua en TODO el recorrido se conserva). En etapa 1
  // las primeras perlas brillan un punto más para marcar la entrada del agua.
  const applyColors = (t) => {
    const s = stages.find(([a, b]) => t >= a && t <= b) || stages[stages.length - 1];
    const [A, B] = s;
    for (let i = 0; i < DROPS; i++) {
      const phi = frac(t * spd[i] + off[i] + i / DROPS);
      // inactivo a 0.42 (antes 0.55) — la etapa activa se distingue antes (review r11b)
      let g = phi >= A && phi <= B ? 1 : 0.42;
      if (s[2] === '1 · Lluvia' && (phi < 0.03 || phi > 0.99)) g = Math.min(1.35, g * 1.35);
      pearlI[i * 3] = pearlI[i * 3 + 1] = pearlI[i * 3 + 2] = g;
    }
    pearls.instanceColor.needsUpdate = true;
    const r = 0.02;
    for (let k = 0; k < NSAMP; k++) {
      const u = k / (NSAMP - 1);
      const e1 = A === 0 ? 1 : smooth01((u - (A - r)) / (2 * r));
      const e2 = B === 1 ? 1 : 1 - smooth01((u - (B - r)) / (2 * r));
      // inactivo a 0.28 (antes 0.35) — ruta secundaria más baja (review r11b)
      const g = 0.28 + 0.72 * Math.min(e1, e2);
      lineCol[k * 3] = lineCol[k * 3 + 1] = lineCol[k * 3 + 2] = g;
    }
    lineGeo.attributes.color.needsUpdate = true;
  };
  const dummy = new THREE.Object3D();
  let stage = -1;
  let last = 0;
  let phaseT = 0;
  group.begin = () => {
    setWater(200); // reposo (fase estática si reduced)
    stage = -1;
    phaseT = 0;
    last = reduced ? 0 : performance.now();
    for (let i = 0; i < DROPS; i++) {
      at(frac(off[i] + i / DROPS) * totalLen, dummy.position);
      dummy.scale.setScalar(scl[i]);
      dummy.updateMatrix();
      pearls.setMatrixAt(i, dummy.matrix);
    }
    pearls.instanceMatrix.needsUpdate = true;
    applyColors(0);
  };
  group.update = (now) => {
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    phaseT = (phaseT + dt / 16) % 1; // bucle completo ~16 s
    for (let i = 0; i < DROPS; i++) {
      at(frac(phaseT * spd[i] + off[i] + i / DROPS) * totalLen, dummy.position);
      dummy.scale.setScalar(scl[i]);
      dummy.updateMatrix();
      pearls.setMatrixAt(i, dummy.matrix);
    }
    pearls.instanceMatrix.needsUpdate = true;
    applyColors(phaseT);
    setWater(hAt(phaseT));
    const s = stages.find(([a, b]) => phaseT >= a && phaseT <= b);
    if (s && s[2] !== stage) {
      stage = s[2];
      $('phase-note').textContent = stage;
    }
  };
  return group;
})();
scene.add(cycle);
const leaderBase = new THREE.Vector3();
let leaderEnabled = false;
const guideParts = () => selected.filter((o) => o.name !== 'RAINLAB_PUMP_POWER_CABLE');
// Resalte de pieza: pulso amarillo ámbar en el emissive del material de las piezas enfocadas
// (sustituye al focus-dot DOM, que se movía raro al orbitar). Niveles por material (feedback ronda-7):
// pleno 1.0 (pieza); sutil .28 para hojas/arándanos que acompañan a Northsky; agua solo sutil .2
// salvo que sea la pieza clicada (evita que el tanque parezca "crema").
let pulseParts = []; // materiales activos: {m, baseEm, baseInt, k}
const SUBTLE_EMIT = /(LEAF|BERRY|CALYX|FRUIT)/;
function setPulse(focus) {
  for (const p of pulseParts) {
    p.m.emissive.setHex(p.baseEm);
    p.m.emissiveIntensity = p.baseInt;
  }
  pulseParts = [];
  if (!selected.length) return;
  const seen = new Set();
  for (const o of selected) {
    if (o.name === 'RAINLAB_PUMP_POWER_CABLE') continue; // Physical cable retains its material; the relation is a separate green guide.
    const isWater = o.name === 'RAINLAB_WATER';
    const k = o.name.startsWith('RAINLAB_EC5')
      ? 0.38
      : isWater
        ? o.name === focus
          ? 1
          : 0.14
        : o.name === 'RAINLAB_TANK_BOTTOM'
          ? 0.08
          : SUBTLE_EMIT.test(o.name)
            ? 0.045
            : phases[current]?.id === 'plant'
              ? 0.45
              : 1;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (!m || m.emissive === undefined || seen.has(m)) continue;
      seen.add(m);
      pulseParts.push({ m, baseEm: m.emissive.getHex(), baseInt: m.emissiveIntensity ?? 1, k });
      m.emissive.setHex(isWater ? 0x238fac : SELECTION_COLOR);
      if (reduced) m.emissiveIntensity = (m.emissiveIntensity ?? 1) * 0.72 * k;
    }
  }
}
// Nombre y función de cada pieza enfocable; al hacer clic el título grande muestra el nombre y el texto su función.
const PARTS = {
  WATER: [
    'Agua almacenada',
    'El estado DEMO inicia en h = 200 mm: Z de agua 255 mm y 82,50 L brutos. El volumen neto queda pendiente de calibración física.',
  ],
  TANK_BOTTOM: [
    'Depósito de agua',
    'Almacena el agua filtrada que baja por el cassette. En DEMO contiene 82,50 L brutos.',
  ],
  GRAVEL_LAYER: [
    'Grava',
    'Capa de grava entre drenaje y sustrato. Es una revisión visual del diseño; no representa un sistema hortícola validado.',
  ],
  DRAIN_CELL: [
    'Célula drenante',
    'El agua baja por sustrato, geotextil, célula drenante, soporte perforado y cassette extraíble antes de llegar al depósito.',
  ],
  ROOT_GEOTEXTILE: [
    'Geotextil',
    'Separa el sustrato de la capa drenante y deja pasar el agua sin arrastrar finos.',
  ],
  ROOT_SUPPORT: [
    'Soporte perforado',
    'Sostiene el sustrato sobre el cassette y deja pasar el agua filtrada.',
  ],
  RAIN_FILTER_CASSETTE: [
    'Cassette extraíble',
    'Bandeja removible que recoge el agua filtrada antes del depósito; se saca para limpieza.',
  ],
  PUMP: [
    'Bomba de impulsión',
    'Impulsa el agua a través del filtro y la válvula normalmente cerrada hacia el anillo de goteo.',
  ],
  IRRIGATION_FILTER: [
    'Filtro de riego',
    'Retiene partículas antes de la válvula para proteger emisores y sondas.',
  ],
  NC_VALVE: [
    'Válvula normalmente cerrada',
    'Abre el circuito de riego solo cuando la lógica lo ordena; en reposo permanece cerrada.',
  ],
  DRIP_RING: [
    'Anillo de goteo',
    'Distribuye el agua en la superficie del sustrato, alrededor de la planta.',
  ],
  DRIP_EMITTER: ['Emisor de goteo', 'Punto de salida del agua sobre el sustrato.'],
  EC5_HEAD: [
    'Sensor METER EC-5',
    'Mide contenido volumétrico de agua localmente. Envolvente documentada: 89 × 18 × 7 mm, con dos púas de 50 mm.',
  ],
  EC5_PRONG: ['Púas del EC-5', 'Dos púas de 50 mm miden la humedad del sustrato entre ellas.'],
  PLS_BODY: [
    'Sensor de nivel OTT PLS',
    'Sonda fija de 22 × 195 mm para nivel hidrostático. La referencia de presión y la variante comercial deben confirmarse.',
  ],
  OVERFLOW_MAIN_STANDPIPE: [
    'Rebose principal',
    'Inicia geométricamente a h = 250 mm y evacúa el exceso hacia la salida.',
  ],
  OVERFLOW_BACKUP_STANDPIPE: [
    'Rebose de respaldo',
    'Se mantiene independiente a h = 275 mm por si el principal se obstruye.',
  ],
  ELECTRONICS: [
    'Caja técnica',
    'Mantiene separados los cables, la alimentación y la referencia atmosférica del PLS. Las dimensiones de esta envolvente son provisionales.',
  ],
  DESICCANT_BOX: ['Desecante', 'Protege la referencia atmosférica del PLS de la humedad.'],
};
function partInfo(name) {
  const n = name.replace(/^RAINLAB_/, '');
  for (const [k, v] of Object.entries(PARTS)) if (n === k || n.startsWith(k + '_')) return v;
  return null;
}
function matches(name, patterns = []) {
  return patterns.some((p) => name === p || name.startsWith(p + '_'));
}
function phaseParts(phase) {
  return meshes.filter((o) => matches(o.name, phase.parts));
}
// Invitación a navegar: pulsa el botón de la derecha (#next) hasta la primera interacción
// real del usuario (selects del código, previews y resize no lo apagan).
function dismissInvite() {
  inviteDismissed = true;
  $('next').classList.remove('inviting');
}
function showError(error) {
  $('loading').hidden = false;
  $('loading').textContent = 'No se pudo cargar la escena. Recarga para intentar de nuevo.';
  console.error(error);
  document.body.dataset.status = 'error';
}
function setGhost(mesh, opacity) {
  const solid = opacity >= 1;
  mesh.userData.ghostOpacity = opacity;
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  for (const m of mats) {
    const original = m.userData.presentation;
    const transparent = !solid || original.transparent,
      depthWrite = solid && original.depthWrite;
    if (m.transparent !== transparent || m.depthWrite !== depthWrite) {
      m.transparent = transparent;
      m.depthWrite = depthWrite;
      m.needsUpdate = true;
    }
    m.opacity = opacity * original.opacity;
  }
  mesh.visible = opacity > 0;
  mesh.castShadow = solid && mesh.name !== 'RAINLAB_WATER';
}
// Warm-up de shaders r18 (Hermann 2026-09-08): el primer clic a fases aislantes se estancaba
// ~1.3 s compilando las variantes transparentes del ghost (`opaque→0.16`) y las de los objetos
// invisibles (guías/lluvia/ciclo). Compila TODO en boot, bajo el loader, antes de `ready`.
// `root.visible=false` evita el flash fantasma a 0.16 mientras compileAsync hace poll.
async function warmupShaders() {
  root.visible = false;
  for (const mesh of meshes) setGhost(mesh, 0.16); // la clave del programa es `opaque`, no la opacidad
  try {
    // Sin KHR_parallel_shader_compile (SwiftShader) compileAsync resuelve al primer poll y el
    // coste ya quedó pagado en compile() síncrono — el boot se alarga, el clic deja de estancarse.
    await Promise.race([
      renderer.compileAsync(scene, camera),
      new Promise((r) => setTimeout(r, 3500)), // nunca colgar el boot
    ]);
  } catch (e) {
    console.warn('warmup: compile falló; se compila en el primer uso', e);
  }
}
function changeTitle(title, copy, immediate = false) {
  clearTimeout(titleTimer);
  const update = () => {
    $('product-title').textContent = title;
    $('feature-copy').textContent = copy;
    $('story').classList.remove('fading');
  };
  if (immediate || reduced) update();
  else {
    $('story').classList.add('fading');
    titleTimer = setTimeout(update, 180);
  }
}
function destination(o, phase) {
  const p = base.get(o).clone();
  for (const move of phase.moves || [])
    if (matches(o.name, move.parts)) {
      const delta = vector(move.offset);
      if (o.parent)
        delta.applyQuaternion(o.parent.getWorldQuaternion(new THREE.Quaternion()).invert());
      p.add(delta);
    }
  return p;
}
function select(index, { preview = false, instant = false, part = null, focus = null } = {}) {
  if (!root || !phases.length) return;
  intro = null;
  orbit = null;
  current = (index + phases.length) % phases.length;
  if (!preview) pinned = current;
  const phase = phases[current];
  controls.maxPolarAngle = phase.id === 'overflow' ? Math.PI / 2 : Math.PI * 0.49;
  // La lluvia solo aparece en la fase rebosaderos (oculta con reduced-motion por ser animación continua).
  const rainOn = phase.id === 'overflow' && !reduced;
  if (rain.visible !== rainOn) {
    rain.visible = rainOn;
    if (rainOn) rain.position.x = Math.sin(performance.now() * 0.00028) * 0.09;
  }
  // Fase "Cómo funciona": el ciclo del agua (accesible y estática con reduced-motion). Al salir
  // se restaura el agua con su ESCALA antes de capturar `starts` — la transición solo interpola
  // position, nunca scale, y sin esto el agua quedaba congelada a h≠200 en el resto de fases.
  const cycleOn = phase.id === 'cycle';
  if (cycle.visible !== cycleOn) {
    if (cycleOn) cycle.begin();
    else {
      const w = meshes.find((o) => o.name === 'RAINLAB_WATER');
      if (w) {
        w.scale.set(1, 1, 1);
        w.position.y = 0.155;
      }
    }
    cycle.visible = cycleOn;
  }
  selected = phaseParts(phase);
  const selectedSet = new Set(selected);
  ghostAnim = null;
  changeTitle(part?.[0] ?? phase.label, part?.[1] ?? phase.description, instant);
  $('story-eyebrow').textContent = part ? phase.label : 'RainLab · Diseño modular';
  $('step-count').textContent =
    `${String(current + 1).padStart(2, '0')} / ${String(phases.length).padStart(2, '0')}`;
  $('phase-note').textContent =
    phase.note ??
    (phase.moves?.length
      ? 'Vista de despiece ilustrativa'
      : current
        ? 'Corte funcional'
        : 'Vista general');
  [...$('feature-list').children].forEach((b, i) => {
    b.classList.toggle('active', i === current);
    b.setAttribute('aria-pressed', String(i === current));
  });
  // Compute the destination from the complete component, including its exploded position.
  const starts = meshes.map((o) => o.position.clone());
  const ends = meshes.map((o) => destination(o, phase));
  // Isolating phases ghost the rest of the model (opacity fade) instead of hiding it.
  const isolating = ['pls', 'ec5', 'pump'].includes(phase.id);
  const ghostEntries = [];
  meshes.forEach((o, i) => {
    o.position.copy(ends[i]);
    const to = matches(o.name, phase.hide) ? 0 : isolating && !selectedSet.has(o) ? 0.16 : 1;
    const from = o.userData.ghostOpacity ?? 1;
    // Dense gravel/root layers otherwise accumulate into an opaque ghost.
    const opacity = to > 0 && to < 1 && /GRAVEL|ROOT/.test(o.name) ? 0.035 : to;
    ghostEntries.push({ mesh: o, from, to: opacity });
  });

  root.updateMatrixWorld(true);
  const bounds = new THREE.Box3();
  for (const o of selected) bounds.union(new THREE.Box3().setFromObject(o));
  const target = bounds.isEmpty() ? vector(phase.target) : bounds.getCenter(new THREE.Vector3());
  if (current === 0 || phase.fixedTarget) target.copy(vector(phase.target));
  const size = bounds.isEmpty()
    ? new THREE.Vector3(0.2, 0.2, 0.2)
    : bounds.getSize(new THREE.Vector3());
  const vfov = THREE.MathUtils.degToRad(camera.fov);
  const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
  const mobile = camera.aspect < 0.8;
  const fit =
    (size.length() * 0.5) /
    Math.sin(Math.min(vfov * (mobile ? 0.52 : 0.74), hfov * (mobile ? 0.82 : 0.52)) / 2);
  const distance =
    current === 0
      ? 3.3 * Math.max(1, 0.72 / camera.aspect)
      : phase.distance // rebosaderos: distancia que deja ver la nube; en móvil se conserva el fit por ancho (~4.1 m)
        ? phase.distance * (mobile ? 1.55 : 1)
        : Math.max(
            phase.minDistance || 0.18,
            fit *
              (phase.fitScale ?? 1) *
              (mobile ? 1.08 : 1) *
              (phase.id === 'plant' && !mobile ? 1.22 : 1),
          );
  const pos = target.clone().add(vector(phase.direction).normalize().multiplyScalar(distance));
  meshes.forEach((o, i) => o.position.copy(starts[i]));
  root.updateMatrixWorld(true);
  // Zona de texto protegida: sobre el área izquierda (story) el fantasma no pasa de 5% (feedback 05/06).
  if (isolating) {
    const cam = camera.position.clone(),
      quat = camera.quaternion.clone();
    camera.position.copy(pos);
    camera.lookAt(target);
    camera.updateMatrixWorld(true);
    const v = new THREE.Vector3();
    for (const e of ghostEntries) {
      if (e.to < 1 && !selectedSet.has(e.mesh)) {
        v.copy(e.mesh.position).project(camera);
        if (v.x < -0.3) e.to = Math.min(e.to, 0.05);
      }
    }
    camera.position.copy(cam);
    camera.quaternion.copy(quat);
    camera.updateMatrixWorld(true);
  }
  if (instant || preview || reduced) for (const e of ghostEntries) setGhost(e.mesh, e.to);
  else ghostAnim = { start: performance.now(), duration: 1000, entries: ghostEntries };
  if (isolating && selected.length) {
    // GLB geometry may be baked into vertices: object origins are not component centres.
    const originalBounds = new THREE.Box3();
    selected.forEach((o) => o.position.copy(base.get(o)));
    root.updateMatrixWorld(true);
    guideParts().forEach((o) => originalBounds.expandByObject(o));
    originalBounds.getCenter(leaderBase);
    meshes.forEach((o, i) => o.position.copy(starts[i]));
    root.updateMatrixWorld(true);
    leaderEnabled = true;
  } else {
    leaderEnabled = false;
    leaderLine.visible = false;
    leaderDot.visible = false;
  }
  setPulse(focus);
  transition = {
    start: performance.now(),
    duration: instant || reduced ? 0 : 1000,
    starts,
    ends,
    from: camera.position.clone(),
    to: pos,
    fromTarget: controls.target.clone(),
    target,
    phase: current,
    preview: !!preview,
    instant: !!instant,
  };
  renderer.shadowMap.needsUpdate = true;
  dirty = true;
  controls.enabled = false;
  document.body.dataset.phase = phase.id;
}
function addNavigation() {
  phases.forEach((phase, index) => {
    const b = document.createElement('button');
    b.textContent = phase.nav || phase.label;
    b.onclick = () => {
      clearTimeout(previewTimer);
      select(index);
      $('navigation').classList.remove('open');
      $('nav-toggle').setAttribute('aria-expanded', 'false');
      b.blur();
    };
    b.onmouseenter = () => {
      clearTimeout(previewTimer);
      previewTimer = setTimeout(() => select(index, { preview: true }), 220);
    };
    b.onmouseleave = () => clearTimeout(previewTimer);
    $('feature-list').append(b);
  });
  $('navigation').onmouseleave = () => {
    clearTimeout(previewTimer);
    if (current !== pinned) select(pinned, { preview: true });
  };
  $('nav-toggle').onclick = () => {
    const open = $('navigation').classList.toggle('open');
    $('nav-toggle').setAttribute('aria-expanded', String(open));
  };
  $('prev').onclick = () => {
    dismissInvite();
    select(pinned - 1);
  };
  $('next').onclick = () => {
    dismissInvite();
    select(pinned + 1);
  };
  $('reset').onclick = () => {
    dismissInvite();
    select(0);
  };
  addEventListener('keydown', (e) => {
    if (
      !['ArrowLeft', 'ArrowRight', 'Escape'].includes(e.key) ||
      /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) ||
      $('viewer').getBoundingClientRect().bottom < 100
    )
      return;
    e.preventDefault();
    dismissInvite();
    clearTimeout(previewTimer);
    select(e.key === 'Escape' ? 0 : pinned + (e.key === 'ArrowRight' ? 1 : -1));
  });
}
// These decorative meshes never move/select independently in presentation.json.
// Merge by family AND original material, preserving their exact world geometry.
function batchStaticDetails(model) {
  model.updateMatrixWorld(true);
  const inverse = model.matrixWorld.clone().invert();
  const groups = new Map();
  model.traverse((mesh) => {
    if (!mesh.isMesh || Array.isArray(mesh.material)) return;
    const family = mesh.name.match(/^RAINLAB_(BARK|ROOT|ROOTLET)_\d/);
    if (!family) return;
    // Blender exported identical root materials under hundreds of numbered names.
    // Compare their actual settings, not generated identity/name.
    const { uuid, name, metadata, ...settings } = mesh.material.toJSON();
    const key = family[1] + ':' + JSON.stringify(settings);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(mesh);
  });
  for (const objects of groups.values()) {
    if (objects.length < 2) continue;
    const geometries = objects.map((mesh) =>
      mesh.geometry
        .clone()
        .applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, mesh.matrixWorld)),
    );
    const geometry = mergeGeometries(geometries, false);
    geometries.forEach((g) => g.dispose());
    if (!geometry) continue;
    const batch = new THREE.Mesh(geometry, objects[0].material);
    batch.name = objects[0].name.replace(/\d.*$/, 'BATCH');
    batch.userData.sourceNames = objects.map((mesh) => mesh.name);
    objects.forEach((mesh) => mesh.removeFromParent());
    model.add(batch);
  }
}
async function boot() {
  const response = await fetch('public/presentation.json', { cache: 'no-store' });
  if (!response.ok) throw new Error(`Presentation HTTP ${response.status}`);
  const data = await response.json();
  phases = data.phases;
  root = (await new GLTFLoader().loadAsync('public/rainlab-northsky.glb?rev=review6')).scene;
  batchStaticDetails(root);
  const palette = {
    bark: 0x765031,
    soil: 0x65462e,
    anthracite: 0x343b39,
    edge: 0x535b57,
    hdpe: 0x323934,
    fabric: 0xa19d80,
    gravel: 0x93917d,
  };
  // Surface detailing only: retain the EC-5 geometry and dimensions from the GLB.
  const sensorLabel = document.createElement('canvas');
  sensorLabel.width = 512;
  sensorLabel.height = 256;
  const label = sensorLabel.getContext('2d');
  label.fillStyle = '#242927';
  label.fillRect(0, 0, 512, 256);
  label.strokeStyle = '#454e48';
  label.lineWidth = 3;
  label.strokeRect(20, 20, 472, 216);
  label.fillStyle = '#bac4bb';
  label.font = '500 32px sans-serif';
  label.fillText('METER', 48, 93);
  label.font = '600 64px sans-serif';
  label.fillText('EC-5', 45, 171);
  const sensorMap = new THREE.CanvasTexture(sensorLabel);
  sensorMap.colorSpace = THREE.SRGBColorSpace;
  sensorMap.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (o.name === 'RAINLAB_EC5_HEAD') {
      o.geometry = o.geometry.clone();
      o.geometry.computeBoundingBox();
      const box = o.geometry.boundingBox;
      const size = box.getSize(new THREE.Vector3());
      const axes = ['x', 'y', 'z'].sort((a, b) => size[b] - size[a]);
      const pos = o.geometry.attributes.position;
      const uv = new Float32Array(pos.count * 2);
      const v = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        uv[i * 2] = (v[axes[0]] - box.min[axes[0]]) / size[axes[0]];
        uv[i * 2 + 1] = (v[axes[1]] - box.min[axes[1]]) / size[axes[1]];
      }
      o.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    }
    const materials = (Array.isArray(o.material) ? o.material : [o.material]).map((source) => {
      const m = source.clone(),
        name = m.name.replace('RAINLAB_', '').replace(/\.\d+$/, '');
      if (palette[name] !== undefined) m.color.setHex(palette[name]);
      m.emissive?.setHex(0);
      m.metalness = Math.min(m.metalness, 0.35);
      m.roughness = Math.max(m.roughness, 0.55);
      if (m.isMeshPhysicalMaterial && ['hdpe', 'anthracite', 'edge'].includes(name)) {
        m.clearcoat = 0.5;
        m.clearcoatRoughness = 0.25;
      }
      if (o.name === 'RAINLAB_EC5_HEAD') {
        m.map = sensorMap;
        m.color.setHex(0xffffff);
        m.roughness = 0.46;
        m.metalness = 0.04;
      }
      if (o.name.startsWith('RAINLAB_EC5_PRONG')) {
        m.roughness = 0.3;
        m.metalness = 0.65;
      }
      // A single front-sided water volume: no alpha hash, transmission pass or shadow noise.
      // Water v2 (r17, Hermann 2026-09-08): el agua era "losa teal plana". Sin texturas ni
      // pasadas extra — dos efectos de shader sobre el mismo material:
      //  • Fresnel: mirando de frente se vuelve MÁS transparente (se ve el interior del
      //    depósito); rasante refleja el cielo y se densifica, como agua real.
      //  • Ondulación: 3 frentes de onda analíticos lentos en el plano XZ del mundo; solo
      //    deforman donde la superficie mira hacia arriba (la cara superior del volumen) —
      //    las caras laterales quedan planas y sin artefactos.
      if (name === 'water') {
        const m = new THREE.MeshStandardMaterial({
          name: source.name,
          color: 0x3d9faa,
          metalness: 0,
          roughness: 0.32,
          transparent: true,
          opacity: 0.65,
          depthWrite: false,
          side: THREE.FrontSide,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        });
        m.onBeforeCompile = (shader) => {
          shader.uniforms.uWaterTime = waterTime;
          shader.vertexShader = shader.vertexShader
            .replace('#include <common>', '#include <common>\nvarying vec3 vWaterWorldPos;')
            .replace(
              '#include <begin_vertex>',
              '#include <begin_vertex>\n  vWaterWorldPos = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;',
            );
          shader.fragmentShader = shader.fragmentShader
            .replace(
              '#include <common>',
              '#include <common>\nvarying vec3 vWaterWorldPos;\nuniform float uWaterTime;',
            )
            .replace(
              '#include <normal_fragment_begin>',
              `#include <normal_fragment_begin>
{
  vec3 nWorld = transpose( mat3( viewMatrix ) ) * normal;
  float top = clamp( dot( normalize( nWorld ), vec3( 0.0, 1.0, 0.0 ) ), 0.0, 1.0 );
  float px = vWaterWorldPos.x, pz = vWaterWorldPos.z;
  float p1 = px * 24.0 + pz * 16.0 + uWaterTime * 1.6;
  float p2 = px * 32.0 - pz * 12.0 + uWaterTime * 1.2;
  float p3 = ( px + pz ) * 28.0 + uWaterTime * 0.9;
  float dhx = 0.001 * ( 24.0 * cos( p1 ) + 32.0 * cos( p2 ) ) + 0.0015 * 28.0 * cos( p3 );
  float dhz = 0.001 * ( 16.0 * cos( p1 ) - 12.0 * cos( p2 ) ) + 0.0015 * 28.0 * cos( p3 );
  vec3 nW2 = normalize( nWorld - vec3( dhx, 0.0, dhz ) * top );
  normal = mat3( viewMatrix ) * nW2;
}`,
            )
            .replace(
              '#include <tonemapping_fragment>',
              `{
  float fr = pow( 1.0 - clamp( dot( normalize( normal ), normalize( vViewPosition ) ), 0.0, 1.0 ), 3.0 );
  gl_FragColor.rgb = mix( gl_FragColor.rgb, vec3( 0.60, 0.78, 0.86 ), fr * 0.55 );
  gl_FragColor.a *= ( 0.72 + 0.6 * fr );
}
#include <tonemapping_fragment>`,
            );
          waterShader = shader;
        };
        return m;
      }
      return m;
    });
    for (const m of materials)
      m.userData.presentation = {
        opacity: m.opacity,
        transparent: m.transparent,
        depthWrite: m.depthWrite,
      };
    o.material = Array.isArray(o.material) ? materials : materials[0];
    o.castShadow = !coarse && o.name !== 'RAINLAB_WATER';
    o.receiveShadow = !coarse;
    if (o.name === 'RAINLAB_WATER') o.renderOrder = 2;
    if (o.name.startsWith('RAINLAB_PLS_BAND'))
      for (const m of materials) {
        m.polygonOffset = true;
        m.polygonOffsetFactor = -2;
        m.polygonOffsetUnits = -2;
      }
    meshes.push(o);
    base.set(o, o.position.clone());
  });
  scene.add(root);
  root.updateMatrixWorld(true);
  addNavigation();
  await warmupShaders();
  select(0, { instant: true }); // restaura el ghost exacto (setGhost e.to=1, fase 0)
  root.visible = true;
  // Render de calentamiento = primer frame visible exacto: select no alinea la cámara de forma
  // síncrona (solo el ramal aislante lo hace) pero sí marca sombras (needsUpdate, 811) — alinear
  // y pintar aquí deja compilados opacos, depth y texturas antes del primer frame visible.
  camera.position.copy(transition.to);
  controls.target.copy(transition.target);
  camera.lookAt(transition.target);
  camera.updateMatrixWorld(true);
  renderer.render(scene, camera);
  if (!reduced && !location.hash && window.scrollY < 1) {
    intro = {
      start: performance.now(),
      offset: transition.to.clone().sub(transition.target),
      target: transition.target.clone(),
    };
  }
  $('loading').hidden = true;
  document.body.dataset.status = 'ready';
  if (!inviteDismissed) $('next').classList.add('inviting');
  for (const chapter of data.chapters) {
    const article = document.createElement('article');
    article.className = 'chapter';
    const link = document.createElement('a');
    link.href = `public/${chapter.image}?rev=review6`;
    link.target = '_blank';
    link.rel = 'noopener';
    const img = document.createElement('img');
    img.src = link.href;
    img.alt = chapter.title;
    img.loading = 'lazy';
    link.append(img);
    const text = document.createElement('div');
    const heading = document.createElement('h3');
    heading.textContent = chapter.title;
    const p = document.createElement('p');
    p.textContent = chapter.copy;
    text.append(heading, p);
    if (chapter.specs) {
      const card = document.createElement('div');
      card.className = 'chapter-spec';
      const title = document.createElement('h4');
      title.textContent = 'Claves del componente';
      card.append(title);
      for (const sec of chapter.specs.sections) {
        if (sec.label) {
          const label = document.createElement('h5');
          label.textContent = sec.label;
          card.append(label);
        }
        const dl = document.createElement('dl');
        for (const [term, value] of sec.rows) {
          const dt = document.createElement('dt');
          dt.textContent = term;
          const dd = document.createElement('dd');
          dd.textContent = value;
          dl.append(dt, dd);
        }
        card.append(dl);
      }
      if (chapter.specs.note) {
        const note = document.createElement('p');
        note.className = 'chapter-spec-note';
        note.textContent = chapter.specs.note;
        card.append(note);
      }
      text.append(card);
    }
    if (chapter.verbs) {
      const verbs = document.createElement('div');
      verbs.className = 'chapter-verbs';
      for (const [verb, desc] of chapter.verbs) {
        const item = document.createElement('div');
        item.className = 'verb';
        const strong = document.createElement('strong');
        strong.textContent = verb;
        const span = document.createElement('span');
        span.textContent = desc;
        item.append(strong, span);
        verbs.append(item);
      }
      text.append(verbs);
    }
    if (chapter.phase) {
      const b = document.createElement('button');
      b.textContent = 'Explorar en 3D →';
      b.onclick = () => {
        select(phases.findIndex((p) => p.id === chapter.phase));
        $('viewer').scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
      };
      text.append(b);
    }
    article.append(link, text);
    $('renders').append(article);
  }
}
canvas.addEventListener('pointerdown', (e) => (pointerStart = { x: e.clientX, y: e.clientY }));
canvas.addEventListener('pointerup', (e) => {
  if (
    !root ||
    !pointerStart ||
    Math.hypot(e.clientX - pointerStart.x, e.clientY - pointerStart.y) > 5
  )
    return;
  const rect = canvas.getBoundingClientRect();
  raycaster.setFromCamera(
    new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((e.clientY - rect.top) / rect.height) * 2,
    ),
    camera,
  );
  pointerStart = null;
  const hit = raycaster
    .intersectObjects(meshes, false)
    .find(
      (h) =>
        h.object.visible &&
        (h.object.userData.ghostOpacity ?? 1) >= 1 &&
        h.object.name !== 'RAINLAB_WATER',
    );
  if (hit) {
    dismissInvite();
    const i = phases.findIndex((p, i) => i > 0 && matches(hit.object.name, p.parts));
    if (i > 0) select(i, { part: partInfo(hit.object.name), focus: hit.object.name });
  }
});
controls.addEventListener('start', () => {
  intro = null;
  orbit = null;
  dismissInvite();
  transition = null;
  controls.enabled = true;
});
function resize() {
  const rect = canvas.parentElement.getBoundingClientRect();
  renderer.setSize(rect.width, rect.height, false);
  camera.aspect = rect.width / rect.height;
  const mobile = camera.aspect < 0.8;
  camera.setViewOffset(
    rect.width,
    rect.height,
    mobile ? 0 : -rect.width * 0.165,
    -rect.height * (mobile ? 0.22 : 0.03),
    rect.width,
    rect.height,
  );
  camera.updateProjectionMatrix();
  leaderLine.material.resolution.set(rect.width, rect.height);
  if (root) select(current, { instant: true, preview: true });
}
new ResizeObserver(resize).observe(canvas.parentElement);
// Render bajo demanda + caché de sombras: si nada cambia no se pinta (audit FPS 2026-09-07).
let dirty = true;
let lastNow = null;
let viewerOnscreen = true;
new IntersectionObserver(
  ([entry]) => {
    viewerOnscreen = entry.isIntersecting && entry.intersectionRatio > 0;
    if (viewerOnscreen) dirty = true;
  },
  { threshold: 0.001 },
).observe($('viewer'));
let waterShader = null;
const waterTime = { value: 0 };
let lastWaterFrame = 0;
renderer.setAnimationLoop((now) => {
  if (!viewerOnscreen || document.hidden) {
    lastNow = null;
    return;
  }
  const geometryChanged = !!transition || !!ghostAnim;
  // Paso acotado por frame: las animaciones acumulan tiempo — un frame estancado (GC,
  // compilación de shaders al cambiar de material transparente) no salta transiciones ni
  // el fade del agua (sin esto el fade completo se perdía dentro de un frame de ~1 s).
  const step = lastNow === null ? 0 : Math.min(now - lastNow, 60);
  lastNow = now;
  let moved = !!transition || !!ghostAnim || !!intro || !!orbit;
  if (transition) {
    const t = transition.duration
      ? Math.min(1, (transition.t || 0) + step / transition.duration)
      : 1;
    transition.t = t;
    const e = t * t * (3 - 2 * t);
    meshes.forEach((o, i) => o.position.lerpVectors(transition.starts[i], transition.ends[i], e));
    camera.position.lerpVectors(transition.from, transition.to, e);
    controls.target.lerpVectors(transition.fromTarget, transition.target, e);
    if (t === 1) {
      const done = transition;
      transition = null;
      controls.enabled = true;
      // Volver a "Vista general" re-arma el ciclo de cámara (presentación viva por defecto).
      // EXCEPCIÓN crítica: la transición instantánea del arranque (boot select(0, instant))
      // no debe armar ninguna órbita — la órbita del boot nace SOLO del handoff del arco de
      // entrada; si arrancaba en paralelo, al terminar el arco el start se reseteaba al 0°
      // y la cámara saltaba 12° atrás ("teletransporte" reportado por Hermann, 2026-09-08).
      if (done.phase === 0 && !done.preview && !done.instant && !reduced && !location.hash) {
        orbit = {
          start: now,
          offset: done.to.clone().sub(done.target),
          target: done.target.clone(),
        };
      }
    }
  }
  if (intro) {
    const t = Math.min(1, (intro.t || 0) + step / 3000);
    intro.t = t;
    const ease = t * t * (3 - 2 * t);
    camera.position
      .copy(intro.offset)
      .applyAxisAngle(THREE.Object3D.DEFAULT_UP, THREE.MathUtils.degToRad(-12 * (1 - ease)))
      .add(intro.target);
    controls.target.copy(intro.target);
    if (t === 1) {
      const done = intro;
      intro = null;
      // El arco de entrada inaugura el ciclo: la cámara sigue girando y no solo se mueve al inicio.
      orbit = { start: now, offset: done.offset.clone(), target: done.target.clone() };
    }
  }
  if (orbit) {
    // El ángulo acumula con el paso acotado: el ciclo avanza continuo incluso con un frame
    // estancado (y el wrap de 360° es matemático, sin salto).
    orbit.a = (orbit.a || 0) + (step / 1000) * (360 / ORBIT_SECONDS);
    const a = orbit.a;
    camera.position
      .copy(orbit.offset)
      .applyAxisAngle(THREE.Object3D.DEFAULT_UP, THREE.MathUtils.degToRad(a))
      .add(orbit.target);
    controls.target.copy(orbit.target);
    moved = true;
  }
  if (ghostAnim) {
    const t = Math.min(1, (ghostAnim.t || 0) + step / ghostAnim.duration);
    ghostAnim.t = t;
    const e = t * t * (3 - 2 * t);
    for (const en of ghostAnim.entries) setGhost(en.mesh, en.from + (en.to - en.from) * e);
    if (t === 1) ghostAnim = null;
  }
  if (controls.update()) moved = true;
  // Camera motion, water normals and emissive pulses cannot change shadow geometry.
  if (geometryChanged) renderer.shadowMap.needsUpdate = true;
  if (moved) dirty = true;
  // Pulso amarillo ámbar: respiración sinusoidal suave (~1s); con reduced-motion queda estático (1 render, sin bucle).
  if (pulseParts.length && !reduced) {
    const k = 0.55 + 0.45 * Math.sin(now * 0.006);
    for (const p of pulseParts) p.m.emissiveIntensity = p.baseInt * p.k * k;
    dirty = true;
  }
  // Lluvia: se anima solo cuando la fase la muestra (rebosaderos); 2 draw calls, sin tocar el shadow map.
  if (rain.visible) {
    rain.update(now);
    dirty = true;
  }
  if (cycle.visible && !reduced) {
    cycle.update(now);
    dirty = true;
  }
  // Ondulación del agua (v2): el reloj avanza solo en vivo — con reduced-motion el agua
  // queda estática como el resto de las animaciones.
  if (waterShader && !reduced && !document.hidden && now - lastWaterFrame >= 33) {
    const water = meshes.find((o) => o.name === 'RAINLAB_WATER');
    const rect = canvas.getBoundingClientRect();
    if (water?.visible && water.material.opacity > 0 && rect.bottom > 0 && rect.top < innerHeight) {
      waterTime.value = now / 1000;
      lastWaterFrame = now;
      dirty = true;
    }
  }
  if (!dirty) return;
  dirty = false;
  if (leaderEnabled && selected.length && (moved || geometryChanged)) {
    root.updateMatrixWorld(true);
    const bounds = new THREE.Box3();
    guideParts().forEach((o) => bounds.expandByObject(o));
    const c = bounds.getCenter(new THREE.Vector3());
    leaderLine.geometry.setPositions([c.x, c.y, c.z, leaderBase.x, leaderBase.y, leaderBase.z]);
    leaderLine.computeLineDistances();
    leaderDot.position.copy(leaderBase);
    // Four CSS pixels at any zoom/DPR; a world-sized sprite grew with close-ups.
    const depth = -leaderBase.clone().applyMatrix4(camera.matrixWorldInverse).z;
    const dotSize =
      (4 * 2 * depth * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / canvas.clientHeight;
    leaderDot.scale.set(dotSize, dotSize, 1);
    const vis = c.distanceTo(leaderBase) > 0.02;
    leaderLine.visible = vis;
    leaderDot.visible = vis;
  }
  if (moved || geometryChanged) {
    const centre = new THREE.Vector3();
    for (const mesh of meshes) {
      if ((mesh.userData.ghostOpacity ?? 1) >= 1) {
        mesh.renderOrder = mesh.name === 'RAINLAB_WATER' ? 2 : 0;
        continue;
      }
      if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
      centre
        .copy(mesh.geometry.boundingSphere.center)
        .applyMatrix4(mesh.matrixWorld)
        .applyMatrix4(camera.matrixWorldInverse);
      mesh.renderOrder = 100 + centre.z;
    }
  }
  renderer.render(scene, camera);
});
function visualAudit() {
  const rect = canvas.getBoundingClientRect(),
    points = [];
  for (const o of selected) {
    const b = new THREE.Box3().setFromObject(o);
    for (const x of [b.min.x, b.max.x])
      for (const y of [b.min.y, b.max.y])
        for (const z of [b.min.z, b.max.z]) {
          const p = new THREE.Vector3(x, y, z).project(camera);
          points.push([((p.x + 1) * rect.width) / 2, ((1 - p.y) * rect.height) / 2]);
        }
  }
  const water = meshes.find((o) => o.name === 'RAINLAB_WATER');
  return {
    selectedBounds: points.length
      ? {
          left: Math.min(...points.map((p) => p[0])),
          right: Math.max(...points.map((p) => p[0])),
          top: Math.min(...points.map((p) => p[1])),
          bottom: Math.max(...points.map((p) => p[1])),
        }
      : null,
    guide: {
      visible: leaderLine.visible,
      endpoint: leaderDot.visible,
      color: leaderLine.material.color.getHexString(),
      width: leaderLine.material.linewidth,
    },
    water: {
      time: waterTime.value,
      opacity: water.material.opacity,
      transparent: water.material.transparent,
      depthWrite: water.material.depthWrite,
    },
    ghostTransition: !!ghostAnim,
  };
}
window.rainlab = {
  visualAudit,
  select,
  get allNames() {
    return meshes.map((o) => o.name);
  },
  screenOf(x, y, z) {
    const v = new THREE.Vector3(x, y, z).project(camera);
    const r = canvas.getBoundingClientRect();
    return [Math.round((v.x * 0.5 + 0.5) * r.width), Math.round((0.5 - v.y * 0.5) * r.height)];
  },
  get pulseAll() {
    return pulseParts.map((p) => ({ k: p.k, baseInt: p.baseInt, name: p.m.name }));
  },
  get rainOn() {
    return rain.visible;
  },
  get cycleOn() {
    return cycle.visible;
  },
  get state() {
    return {
      phase: phases[current]?.id,
      transition: !!transition,
      intro: !!intro,
      orbit: !!orbit,
      selected: selected.map((o) => o.name),
      meshCount: meshes.length,
      pulse: pulseParts.length > 0,
      pulseIntensity: pulseParts[0]?.m.emissiveIntensity ?? null,
      camera: camera.position.toArray(),
      target: controls.target.toArray(),
    };
  },
  get perf() {
    const i = renderer.info;
    return {
      frame: i.render.frame,
      calls: i.render.calls,
      triangles: i.render.triangles,
      geometries: i.memory.geometries,
      textures: i.memory.textures,
      programs: (i.programs || []).length, // r18: programas compilados (opaco+ghost bajo loader)
      pixelRatio: renderer.getPixelRatio(),
      caps: renderer.capabilities.isWebGL2,
      renderBBox: [renderer.domElement.width, renderer.domElement.height],
    };
  },
};
boot().catch(showError);

// Only the viewer/documentation boundary snaps; the editorial page scrolls freely.
(() => {
  const doc = $('documentation');
  history.scrollRestoration = 'manual';
  if (!location.hash) window.scrollTo(0, 0);
  let locked = false,
    releaseTimer,
    settleTimer,
    touchY = null,
    direction = 0;
  const unlockAfterGesture = () => {
    clearTimeout(releaseTimer);
    releaseTimer = setTimeout(() => {
      locked = false;
    }, 700);
  };
  const snap = (down) => {
    locked = true;
    unlockAfterGesture();
    window.scrollTo({ top: down ? doc.offsetTop : 0, behavior: reduced ? 'auto' : 'smooth' });
  };
  window.addEventListener(
    'wheel',
    (event) => {
      intro = null;
      if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      if (locked) {
        event.preventDefault();
        unlockAfterGesture();
        return;
      }
      direction = Math.sign(event.deltaY);
      const y = window.scrollY,
        top = doc.offsetTop;
      if ((event.deltaY > 0 && y < top - 1) || (event.deltaY < 0 && y > 0 && y <= top + 2)) {
        event.preventDefault();
        snap(event.deltaY > 0);
      }
    },
    { passive: false },
  );
  // Native touch/keyboard scrolling is settled only if it stops between sections.
  const settle = () => {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      const y = window.scrollY;
      if (!locked && direction && y > 0 && y < doc.offsetTop) snap(direction > 0);
    }, 160);
  };
  window.addEventListener(
    'touchstart',
    (e) => {
      touchY = e.touches[0]?.clientY ?? null;
      direction = 0;
    },
    { passive: true },
  );
  window.addEventListener(
    'touchmove',
    (e) => {
      if (touchY === null || !e.touches.length) return;
      const delta = touchY - e.touches[0].clientY;
      if (Math.abs(delta) > 8) direction = Math.sign(delta);
    },
    { passive: true },
  );
  window.addEventListener('touchend', settle, { passive: true });
  window.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, select, button, a, [contenteditable]')) return;
    const down = e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey) || e.key === 'ArrowDown';
    const up = e.key === 'PageUp' || (e.key === ' ' && e.shiftKey) || e.key === 'ArrowUp';
    if (!down && !up) return;
    direction = down ? 1 : -1;
    const y = window.scrollY;
    if ((down && y < doc.offsetTop) || (up && y > 0 && y <= doc.offsetTop + 2)) {
      e.preventDefault();
      if (!locked) snap(down);
    }
  });
  window.addEventListener(
    'scroll',
    () => {
      if (direction && !locked) settle();
    },
    { passive: true },
  );
})();

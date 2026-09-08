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
let root,
  phases = [],
  current = 0,
  pinned = 0,
  transition = null,
  intro = null,
  ghostAnim = null,
  titleTimer,
  previewTimer;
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
const rain = (() => {
  const group = new THREE.Group();
  group.visible = false;
  const puff = (x, y, z, r, f = 0.55) => {
    const g = new THREE.SphereGeometry(r, 14, 10);
    g.scale(1, f, 1);
    g.translate(x, y, z);
    return g;
  };
  const cloud = new THREE.Mesh(
    mergeGeometries([
      puff(0, 0, 0, 0.16),
      puff(0.21, -0.03, 0.03, 0.11),
      puff(-0.19, -0.02, 0.05, 0.11),
      puff(0.07, 0.08, -0.04, 0.1),
      puff(-0.07, 0.07, -0.06, 0.09),
      puff(0.12, 0.1, -0.09, 0.07),
    ]),
    // Feedback r10b/r10c: gris frío translúcido (nada de blanco puro "emoji"), 0.72 de opacidad.
    new THREE.MeshStandardMaterial({
      color: 0xd7dbde,
      roughness: 1,
      metalness: 0,
      transparent: true,
      opacity: 0.72,
    }),
  );
  cloud.position.y = 1.22;
  cloud.scale.setScalar(0.8); // -20% de tamaño (feedback r10b)
  group.add(cloud);
  const DROPS = 90; // -25% de gotas (feedback r10b)
  const Y0 = 1.1; // base de la nube
  const Y1 = 0.62; // interior del módulo (el agua cae al área de cultivo)
  const positions = new Float32Array(DROPS * 6);
  const colors = new Float32Array(DROPS * 6 * 3);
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
    d.x = rnd(-0.36, 0.36);
    d.z = rnd(-0.24, 0.24);
    d.y = Y0 - rnd(0, 0.12);
    d.speed = rnd(0.9, 1.9); // variación un poco mayor (feedback r10b)
    d.len = rnd(0.065, 0.105); // longitud ±25% (feedback r10c)
    d.vx = rnd(-0.012, 0.012); // deriva lateral mínima por gota (feedback r10c)
    d.tint = 0.82 + Math.random() * 0.18; // brillo ±20% (feedback r10c)
  };
  for (let i = 0; i < DROPS; i++) spawn((drops[i] = {}));
  let last = 0;
  group.update = (now) => {
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    group.position.x = Math.sin(now * 0.00028) * 0.09; // deriva lenta de la nube (~13 s por ciclo)
    for (let i = 0; i < DROPS; i++) {
      const d = drops[i];
      d.y -= d.speed * dt;
      d.x += d.vx * dt;
      if (d.y < Y1) spawn(d);
      positions.set([d.x, d.y, d.z, d.x, d.y + d.len, d.z], i * 6);
      colors.set([d.tint, d.tint, d.tint, d.tint, d.tint, d.tint], i * 6);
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
    const k = isWater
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
    if (matches(o.name, phase.hide)) {
      o.visible = false;
      return;
    }
    const to = isolating && !selectedSet.has(o) ? 0.16 : 1;
    const from = o.userData.ghostOpacity ?? 1;
    ghostEntries.push({ mesh: o, from, to });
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
  $('prev').onclick = () => select(pinned - 1);
  $('next').onclick = () => select(pinned + 1);
  $('reset').onclick = () => select(0);
  addEventListener('keydown', (e) => {
    if (
      !['ArrowLeft', 'ArrowRight', 'Escape'].includes(e.key) ||
      /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) ||
      $('viewer').getBoundingClientRect().bottom < 100
    )
      return;
    e.preventDefault();
    clearTimeout(previewTimer);
    select(e.key === 'Escape' ? 0 : pinned + (e.key === 'ArrowRight' ? 1 : -1));
  });
}
async function boot() {
  const response = await fetch('public/presentation.json', { cache: 'no-store' });
  if (!response.ok) throw new Error(`Presentation HTTP ${response.status}`);
  const data = await response.json();
  phases = data.phases;
  root = (await new GLTFLoader().loadAsync('public/rainlab-northsky.glb?rev=review6')).scene;
  const palette = {
    bark: 0x765031,
    soil: 0x65462e,
    anthracite: 0x343b39,
    edge: 0x535b57,
    hdpe: 0x323934,
    fabric: 0xa19d80,
    gravel: 0x93917d,
  };
  root.traverse((o) => {
    if (!o.isMesh) return;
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
      // A single front-sided water volume: no alpha hash, transmission pass or shadow noise.
      if (name === 'water')
        return new THREE.MeshStandardMaterial({
          name: source.name,
          color: 0x3d9faa,
          metalness: 0,
          roughness: 0.38,
          transparent: true,
          opacity: 0.65,
          depthWrite: false,
          side: THREE.FrontSide,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        });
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
  select(0, { instant: true });
  if (!reduced && !location.hash && window.scrollY < 1) {
    intro = {
      start: performance.now(),
      offset: transition.to.clone().sub(transition.target),
      target: transition.target.clone(),
    };
  }
  $('loading').hidden = true;
  document.body.dataset.status = 'ready';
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
    const i = phases.findIndex((p, i) => i > 0 && matches(hit.object.name, p.parts));
    if (i > 0) select(i, { part: partInfo(hit.object.name), focus: hit.object.name });
  }
});
controls.addEventListener('start', () => {
  intro = null;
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
renderer.setAnimationLoop((now) => {
  let moved = !!transition || !!ghostAnim || !!intro;
  if (transition) {
    const t = transition.duration ? Math.min(1, (now - transition.start) / transition.duration) : 1;
    const e = t * t * (3 - 2 * t);
    meshes.forEach((o, i) => o.position.lerpVectors(transition.starts[i], transition.ends[i], e));
    camera.position.lerpVectors(transition.from, transition.to, e);
    controls.target.lerpVectors(transition.fromTarget, transition.target, e);
    if (t === 1) {
      transition = null;
      controls.enabled = true;
    }
  }
  if (intro) {
    const t = Math.min(1, (now - intro.start) / 3000);
    const ease = t * t * (3 - 2 * t);
    camera.position
      .copy(intro.offset)
      .applyAxisAngle(THREE.Object3D.DEFAULT_UP, THREE.MathUtils.degToRad(-12 * (1 - ease)))
      .add(intro.target);
    controls.target.copy(intro.target);
    if (t === 1) intro = null;
  }
  if (ghostAnim) {
    const t = Math.min(1, (now - ghostAnim.start) / ghostAnim.duration);
    const e = t * t * (3 - 2 * t);
    for (const en of ghostAnim.entries) setGhost(en.mesh, en.from + (en.to - en.from) * e);
    if (t === 1) ghostAnim = null;
  }
  if (controls.update()) moved = true;
  if (moved) {
    renderer.shadowMap.needsUpdate = true;
    dirty = true;
  }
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
  if (!dirty) return;
  dirty = false;
  if (leaderEnabled && selected.length) {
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
  get scrollyOn() {
    return scrolly.on;
  },
  get state() {
    return {
      phase: phases[current]?.id,
      transition: !!transition,
      intro: !!intro,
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
      calls: i.render.calls,
      triangles: i.render.triangles,
      geometries: i.memory.geometries,
      textures: i.memory.textures,
      pixelRatio: renderer.getPixelRatio(),
      caps: renderer.capabilities.isWebGL2,
      renderBBox: [renderer.domElement.width, renderer.domElement.height],
    };
  },
};
// Scrollytelling de la galería (feedback r10b): la NUBE está anclada al capítulo ACTIVO —se
// posiciona sobre la esquina del image panel que da al texto. (Las gotas 2D se QUITARON por
// decisión de Hermann 2026-09-08: «don't do the water drop on the images, maybe it causes lag» —
// el cloud canvas quedaba corriendo sobre los renders; la nube se conserva.) Al cambiar de
// capítulo la nube se desliza con fundido (~700 ms) — nunca se arrastra físicamente por la
// página. Es un canvas 2D (sin WebGL), solo dibuja cuando la galería está realmente en pantalla
// y se oculta con prefers-reduced-motion.
const scrolly = (() => {
  const section = $('documentation');
  if (reduced)
    return {
      get on() {
        return false;
      },
      tick() {},
    };
  const canvas = document.createElement('canvas');
  canvas.className = 'scrolly-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');
  const DPR = Math.min(devicePixelRatio || 1, 1.5);
  let W = 0;
  let H = 0;
  const fit = () => {
    W = innerWidth;
    H = innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  };
  fit();
  addEventListener('resize', fit);
  let articles = [];
  const measure = () => {
    articles = [...section.querySelectorAll('.chapter')].map((el) => ({
      el,
      h3: el.querySelector('h3'),
      img: el.querySelector('img'),
    }));
  };
  measure();
  new ResizeObserver(measure).observe(section);
  // Punto de ancla: esquina del image panel más próxima al texto ("la nube suelta el agua
  // siempre del lado del texto"), calculado en tiempo real porque el lado alterna con el scroll.
  // (Con la lluvia 2D quitada, la nube es el único elemento dibujado.)
  const anchorOf = (a, img) => {
    const h3 = a.h3.getBoundingClientRect();
    const textOnLeft = h3.left + h3.width / 2 <= img.left + img.width / 2;
    return {
      x: textOnLeft ? img.left + img.width * 0.22 : img.right - img.width * 0.22,
      // Feedback r10c: inset vertical 26–52 px desde el borde del image panel (menos "pegada").
      y: img.top + 26 + Math.min(26, img.height * 0.06),
      img,
    };
  };
  const cloudX0 = Math.min(0.82 * W, Math.max(0.18 * W, W * 0.5));
  const cloud = { x: cloudX0, y: 0, fromX: cloudX0, fromY: 0, alpha: 0 };
  // Feedback r10c: escala -10% adicional y alphas a 0.65–0.68 (atmosférico, no protagonista).
  const PUFFS = [
    [0, 2, 23, 0.68],
    [-21, 6, 16, 0.65],
    [21, 5, 18, 0.65],
    [-9, -8, 15, 0.67],
    [11, -7, 14, 0.67],
  ];
  const CLOUD_C = [246, 249, 250]; // blanco roto, no puro
  // (Las gotas 2D se eliminaron aquí — decisión de Hermann 2026-09-08 por rendimiento.)
  // La sección se observa con margen negativo: sin esto, un borde que toca exactamente el
  // viewport (rect.top === innerHeight) reporta isIntersecting:true y la lluvia se dibujaba
  // sobre el visor 3D en TODAS las fases (regresión detectada en el set r10).
  let scrollyIn = false;
  const vis = new IntersectionObserver((e) => (scrollyIn = !!e[0].isIntersecting), {
    rootMargin: '-90px 0px -90px 0px',
  });
  vis.observe(section);
  let anchor = -1; // índice del capítulo activo
  let anchorAt = 0; // instante del último cambio de capítulo
  const SWITCH_MS = 700; // nube: deslizar con fundido
  let last = 0;
  let inView = false;
  return {
    get on() {
      return scrollyIn;
    },
    tick(now) {
      if (!scrollyIn) {
        if (inView) {
          ctx.clearRect(0, 0, W, H);
          inView = false;
        }
        return;
      }
      // Cinturón y tirantes: el estado del IO solo da entrada; el rect de la sección manda.
      const sr = section.getBoundingClientRect();
      if (sr.top >= H - 60 || sr.bottom <= 60) {
        if (inView) ctx.clearRect(0, 0, W, H);
        inView = false;
        return;
      }
      inView = true;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      // Capítulo activo: el más cercano al centro del viewport (peso máximo).
      const mid = H / 2;
      let best = -1;
      let bestW = 0;
      for (let i = 0; i < articles.length; i++) {
        const r = articles[i].el.getBoundingClientRect();
        const w = Math.max(0, 1 - Math.abs(r.top + r.height / 2 - mid) / (H * 0.9));
        if (w > bestW) {
          bestW = w;
          best = i;
        }
      }
      if (best < 0) return;
      const a = articles[best];
      const img = a.img.getBoundingClientRect();
      if (best !== anchor) {
        anchor = best;
        anchorAt = now;
        cloud.fromX = cloud.x;
        cloud.fromY = cloud.y;
      }
      const ac = anchorOf(a, img);
      const t = (now - anchorAt) / SWITCH_MS;
      // Nube: desliza desde su posición anterior y hace fade in (casi 0 en el cambio).
      cloud.alpha = t >= 1 ? 1 : t > 0.2 ? (t - 0.2) / 0.8 : t / 0.2;
      if (t < 1) {
        const e = t * t * (3 - 2 * t); // ease in-out
        cloud.x = cloud.fromX + (ac.x - cloud.fromX) * e;
        cloud.y = cloud.fromY + (ac.y - cloud.fromY) * e;
      } else {
        cloud.x += (ac.x - cloud.x) * Math.min(1, dt * 3);
        cloud.y += (ac.y - cloud.y) * Math.min(1, dt * 3);
      }
      ctx.clearRect(0, 0, W, H);
      // Nube puffs: blancos rotos, semi-transparentes (capa secundaria).
      for (const [dx, dy, r, a] of PUFFS) {
        const g = ctx.createRadialGradient(
          cloud.x + dx,
          cloud.y + dy,
          2,
          cloud.x + dx,
          cloud.y + dy,
          r,
        );
        g.addColorStop(0, `rgba(${CLOUD_C},${a * cloud.alpha})`);
        g.addColorStop(0.55, `rgba(230,236,239,${a * 0.8 * cloud.alpha})`);
        g.addColorStop(1, 'rgba(220,227,231,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cloud.x + dx, cloud.y + dy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  };
})();
const rainLoop = (now) => {
  scrolly.tick(now);
  requestAnimationFrame(rainLoop);
};
requestAnimationFrame(rainLoop);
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

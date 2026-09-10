import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const money = new Intl.NumberFormat('es-ES');

/* ── Contenido ─────────────────────────────────────────────
   Los textos viven aquí para que el marcado quede legible, y las
   profundidades de capa se leen de product.json, no van fijas. */

const JOURNEY = [
  ['Lluvia directa', 'El agua cae sobre la vegetación. La entrada lateral opcional recibe escorrentía a través del prefiltro.'],
  ['Prefiltro', 'Una bandeja extraíble retiene hojas y sedimentos gruesos antes del sustrato.'],
  ['Vegetación', 'Las raíces y la rizosfera intervienen en la filtración mientras la vegetación transpira.'],
  ['Sustrato', 'El medio filtrante retiene partículas finas y parte de los nutrientes.'],
  ['Transición', 'Una capa fina separa el sustrato de la grava y evita que migre hacia abajo.'],
  ['Grava de drenaje', 'El agua ya filtrada desciende y llega al dren perforado.'],
  ['Dren y cámara', 'El tubo recoge el agua y la cámara inferior la guarda temporalmente.'],
  ['Salida regulada', 'Un regulador de caudal controla la velocidad de descarga hacia el drenaje urbano.'],
];

/* El rebosadero no es la novena etapa del recorrido: es una rama de seguridad
   que se abre desde la cámara, y por eso no lleva número. Va al final de la
   lista para no romper la retícula —que se reparte sola— y declara su origen
   en el propio marcador. */
const BRANCH = {
  from: 7, // «Dren y cámara» es la etapa 07
  title: 'Rebosadero',
  copy: 'Si el agua supera el nivel previsto, evacua el exceso sin pasar por el regulador de caudal.',
};

const TASKS = [
  'Levantar la bandeja del prefiltro y vaciarla.',
  'Desenroscar la tapa de inspección superior.',
  'Revisar la T de drenaje y el tubo perforado.',
  'Inspeccionar el regulador de caudal y sustituirlo cuando corresponda.',
];

/* ── Encuadre de la primera pantalla ─────────────────────── */

/* El módulo va centrado, y el pivote de la órbita es su centro.

   Antes la cámara se corría 0,60 m en bloque —posición y objetivo con el mismo
   vector— para despejar el titular, y el módulo caía en la mitad derecha. La
   traslación no deformaba la imagen, pero dejaba el pivote fuera de la pieza:
   al arrastrar, el módulo no giraba sobre sí mismo sino alrededor de un punto
   imaginario a 0,60 m —0,985 m en L explosionado—, así que se iba y volvía por
   el cuadro. Y como `enablePan` está apagado, no había forma de corregirlo a
   mano: era el fallo que se veía como «gira extraño».

   Ahora el corrimiento no existe. `controls.target` es siempre el centro de lo
   que se ve —medido al vuelo en `contentBox()`— y la cámara se guarda como
   vector DESDE ese centro, no como posición absoluta. El titular se lee sobre el
   módulo con la sombra que `.stage-story` ya lleva justo para eso.

   Por debajo del corte el titular ocupa el ancho completo —el mismo corte que
   usa la hoja de estilos— y no hay encuadre que valga: se deja k=1. */
const HERO_FIT_MIN_W = 860;

/* Cuánto hay que retirar la cámara, por vista, para que L entre en el cuadro.

   Medido a 1920x1080, L mide 1387 px de ancho con la cámara compartida y no
   cabe con el titular al lado. Retirarla lo justo lo deja con los MISMOS
   márgenes que M —54 px con el texto, 46 con el canto— para que los dos se lean
   con la misma aireación. S y M no se tocan: su encuadre sigue siendo k=1.

   Los números están medidos, no calculados: el alejamiento no se traduce en un
   ancho predecible, porque el paralaje cambia la escala mientras la cámara se
   mueve. Salen de bisecar sobre la página real hasta que el borde derecho entra
   en 1874 px. Siguen valiendo con el módulo centrado porque escalan el vector
   cámara−centro, y ese vector no ha cambiado.

   El coste, que conviene tener presente: el alejamiento se come justo la
   diferencia de tamaño, así que L deja de parecer más grande que M. Se acepta a
   cambio de que el titular se lea entero en las tres vistas. */
const HERO_FIT_L = {
  assembled: 1.225,
  section: 1.263,
  exploded: 1.0,
};

/* El giro automático va y vuelve dentro de un arco, no da la vuelta completa.

   Con la vuelta entera el módulo pasa por detrás del titular por obligación, y
   lo hace solo: a 2,70°/s entra en el texto a los ~64 s de abrir la página,
   sin que nadie arrastre. Medido a 1920x1080 en el sentido en que gira, desde
   la postura inicial y exigiendo que la holgura con la tinta no baje de 20 px,
   los tres tamaños aguantan de sobra: S entre 113° y 140°, M entre 95° y 139°.
   Se toma 90° —unos 33 s de recorrido en cada sentido— para todas.

   OJO: esto NO arregla L. Su borde izquierdo ya pisa el titular en reposo
   (holgura -65 a -92 px según la vista): mide 1387 px de ancho y el hueco
   entre la tinta y el canto es de 1163, así que no cabe y correrlo más lo saca
   por la derecha. Eso es un problema de encuadre, no de giro. */
const AUTO_ARC = Math.PI / 2;

/* ── Static sections ─────────────────────────────────────── */

function fillJourney() {
  const list = document.getElementById('steps');
  if (!list) return;
  list.replaceChildren(
    ...JOURNEY.map(([title, copy], i) => {
      const li = document.createElement('li');
      const n = document.createElement('span');
      n.className = 'step-n';
      n.textContent = String(i + 1).padStart(2, '0');
      const h = document.createElement('h3');
      h.textContent = title;
      const p = document.createElement('p');
      p.textContent = copy;
      li.append(n, h, p);
      return li;
    }),
    (() => {
      const li = document.createElement('li');
      li.className = 'step-branch';
      const n = document.createElement('span');
      n.className = 'step-n';
      n.textContent = `↳ rama desde ${String(BRANCH.from).padStart(2, '0')}`;
      const h = document.createElement('h3');
      h.textContent = BRANCH.title;
      const p = document.createElement('p');
      p.textContent = BRANCH.copy;
      li.append(n, h, p);
      return li;
    })()
  );
}

function fillTasks() {
  const list = document.getElementById('tasks');
  if (!list) return;
  list.replaceChildren(
    ...TASKS.map((text) => {
      const li = document.createElement('li');
      li.textContent = text;
      return li;
    })
  );
}

function fillLayers(product) {
  const list = document.getElementById('layers');
  if (!list) return;
  const l = product.layers;
  const rows = [
    ['Francobordo', l.freeboard],
    ['Sustrato', l.substrate],
    ['Transición', l.transition],
    ['Grava de drenaje', l.gravel],
    ['Cámara de almacenamiento', l.storage_chamber],
    ['Base estructural', l.structural_base],
  ];
  list.replaceChildren(
    ...rows.map(([name, depth]) => {
      const li = document.createElement('li');
      const a = document.createElement('span');
      a.className = 'l-name';
      a.textContent = name;
      const b = document.createElement('span');
      b.className = 'l-depth';
      b.textContent = `${money.format(Math.round(depth * 1000))} mm`;
      li.append(a, b);
      return li;
    })
  );
}

function renderSpecs(product, variant) {
  const box = document.getElementById('specs');
  if (!box) return;
  const v = product.variants[variant];
  const fmt = (n) => n.toFixed(2).replace('.', ',');
  const cells = [
    ['Largo', `${fmt(v.length)} m`, null],
    ['Ancho', `${fmt(v.width)} m`, null],
    ['Alto', `${fmt(v.height)} m`, 'Constante en toda la familia'],
    [
      'Almacenamiento',
      `≈ ${money.format(v.reference_storage_liters)} L`,
      'Valor de referencia',
    ],
  ];
  box.replaceChildren(
    ...cells.map(([label, value, note]) => {
      const wrap = document.createElement('div');
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = value;
      if (note) {
        const small = document.createElement('small');
        small.textContent = note;
        dd.append(small);
      }
      wrap.append(dt, dd);
      return wrap;
    })
  );
}

/* ── Segmented control ───────────────────────────────────── */

function setupSegmented(onChange) {
  const group = document.querySelector('.segmented');
  const thumb = document.getElementById('thumb');
  if (!group || !thumb) return () => {};

  const buttons = [...group.querySelectorAll('button')];
  let active = group.querySelector('[aria-pressed="true"]') || buttons[1] || buttons[0];

  function place(button, animate) {
    if (!animate) thumb.style.transition = 'none';
    thumb.style.left = `${button.offsetLeft}px`;
    thumb.style.width = `${button.offsetWidth}px`;
    if (!animate) {
      void thumb.offsetWidth;
      thumb.style.transition = '';
    }
  }

  function select(button, animate = true) {
    active = button;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    place(button, animate);
  }

  buttons.forEach((button, i) => {
    button.addEventListener('click', () => {
      select(button);
      onChange(button.dataset.variant);
    });
    // Foco móvil con flechas, igual que el control segmentado.
    button.addEventListener('keydown', (e) => {
      const next =
        e.key === 'ArrowRight' ? buttons[(i + 1) % buttons.length]
        : e.key === 'ArrowLeft' ? buttons[(i - 1 + buttons.length) % buttons.length]
        : null;
      if (!next) return;
      e.preventDefault();
      next.focus();
      select(next);
      onChange(next.dataset.variant);
    });
  });

  const initial = () => select(active, false);
  initial();
  window.addEventListener('resize', initial);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(initial);

  return (variant) => {
    const button = buttons.find((b) => b.dataset.variant === variant);
    if (button) select(button);
  };
}

/* ── Reveal on scroll ────────────────────────────────────── */

function setupReveal() {
  const targets = document.querySelectorAll('.band-copy, .band-media, .section-head, .family-copy');
  if (reduceMotion || !('IntersectionObserver' in window)) return;
  targets.forEach((el) => el.classList.add('reveal'));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.08 }
  );
  targets.forEach((el) => io.observe(el));
}

/* ── Secciones que se arman con el scroll ────────────────── */

// Un solo bucle de scroll para toda la página. Cada sección guarda su progreso
// ya suavizado y escribe una única custom property; el CSS hace el resto con
// transform, que se resuelve en el compositor y no provoca recálculo de estilo.
const scrollBands = [];

function setupScrollBands() {
  const targets = document.querySelectorAll('[data-scroll-progress]');
  if (!targets.length) return;
  // Sin requestAnimationFrame no hay bucle posible: si además falta
  // IntersectionObserver no hay scroll observado y la figura se queda armada.
  const animated = !reduceMotion && 'requestAnimationFrame' in window && 'IntersectionObserver' in window;

  targets.forEach((el) => {
    el.classList.add('scroll-band');
    const band = { el, top: 0, height: 1, p: 0, target: 0 };
    if (!animated) {
      el.classList.add('is-locked');
      band.p = 1;
      band.target = 1;
      el.classList.add('is-settled');
    }
    el.style.setProperty('--p', band.p.toFixed(4));
    scrollBands.push(band);
  });
  if (!animated) return;

  let running = false;

  const measure = () => {
    scrollBands.forEach((band) => {
      const rect = band.el.getBoundingClientRect();
      band.top = rect.top + window.scrollY;
      band.height = Math.max(rect.height, 1);
    });
  };

  // 0 cuando la figura asoma por el borde inferior, 1 cuando su centro cruza el
  // centro de la ventana. Las secciones más altas que la ventana llegan a 1
  // antes de empezar a salir por arriba, así que terminan de armarse a la vista.
  const advance = (snap) => {
    const viewport = window.innerHeight || 1;
    let moving = false;
    scrollBands.forEach((band) => {
      const centre = band.top - window.scrollY + band.height / 2;
      const raw = (viewport - centre) / (viewport / 2 + band.height / 2);
      band.target = Math.min(1, Math.max(0, raw));
      if (snap) {
        band.p = band.target;
        band.el.style.setProperty('--p', band.p.toFixed(4));
        return;
      }
      const delta = band.target - band.p;
      if (Math.abs(delta) < 0.002) {
        if (band.p !== band.target) {
          band.p = band.target;
          band.el.style.setProperty('--p', band.p.toFixed(4));
        }
        return;
      }
      band.p += delta * 0.16; // aproximación exponencial: resorte sin librería
      band.el.style.setProperty('--p', band.p.toFixed(4));
      moving = true;
    });
    return moving;
  };

  const tick = () => {
    if (advance(false)) {
      requestAnimationFrame(tick);
    } else {
      release();
    }
  };
  // is-armed marca "hay un bucle vivo o va a haberlo". Al soltarla no se puede
  // usar is-settled como condición: en el instante del scroll la figura todavía
  // no está quieta y el transform se caería de golpe.
  const kick = () => {
    if (running) return;
    running = true;
    scrollBands.forEach((band) => {
      band.el.classList.remove('is-settled');
      band.el.classList.add('is-armed');
    });
    requestAnimationFrame(tick);
  };
  const release = () => {
    running = false;
    scrollBands.forEach((band) => {
      band.el.classList.remove('is-armed');
      band.el.classList.add('is-settled');
    });
  };
  // Solo para las comprobaciones automáticas: la ventana headless no entrega
  // eventos de scroll ni de carga, así que una captura puede quedarse con el
  // estado inicial. Aquí no se salta el suavizado, solo el disparo.
  window.__rainlabNudge = kick;

  // El primer cálculo va sin suavizado: si la página se restaura a media altura,
  // la figura tiene que aparecer ya armada en su sitio, no animándose sola.
  measure();
  advance(true);

  // El scroll y el tamaño de la ventana no se escuchan en todo momento: el
  // observer los enciende al acercarse la figura y los apaga cuando se queda
  // atrás y su progreso ya no puede cambiar. Fuera de esa franja no hay trabajo
  // de scroll en toda la página.
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const band = scrollBands.find((b) => b.el === entry.target);
        if (!band) return;
        if (entry.isIntersecting) {
          if (!band.on) {
            band.on = true;
            window.addEventListener('scroll', kick, { passive: true });
          }
          kick();
        } else if (band.on) {
          band.on = false;
          window.removeEventListener('scroll', kick);
          release();
        }
      });
    },
    { rootMargin: '35% 0px 35% 0px' }
  );
  scrollBands.forEach((band) => io.observe(band.el));

  window.addEventListener('resize', () => {
    measure();
    advance(true);
    kick();
  });
  // Las fuentes y las imágenes terminan de cargar después de este cálculo y
  // mueven la página: sin remedir, el progreso quedaría con medidas viejas.
  window.addEventListener('load', () => {
    measure();
    advance(true);
    kick();
  });
}

function setupTopbar() {
  const bar = document.querySelector('.topbar');
  if (!bar) return;
  const stage = document.getElementById('stage');
  const onScroll = () => {
    bar.classList.toggle('is-stuck', window.scrollY > 8);
    // Mientras el visor ocupa la ventana la barra flota sobre el 3D; al pasar
    // a la documentación recupera su fondo, porque debajo ya hay texto.
    if (stage) {
      const past = stage.getBoundingClientRect().bottom <= bar.offsetHeight;
      document.body.classList.toggle('is-immersive', !past);
    }
  };
  // El estado inicial no puede depender del evento: con la página ya
  // restaurada a media altura, el primer aviso de scroll llega tarde.
  document.body.classList.toggle('is-immersive', window.scrollY <= 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
}

/* ── 3D explorer ─────────────────────────────────────────── */

/* Qué se oculta en cada presentación.

   Las dos reglas van por sufijo y por componente, nunca por nombre completo,
   para que valgan en S, M y L: los tres exportan los mismos 51 nombres —lo único
   que cambia son las coordenadas del aro— y están comprobados sobre el .glb
   real. Aquí vivía un `SECTION_REMOVED` con nombres sueltos del maestro
   (`RAINLAB_BIO_M_FRONT`); se retiró porque no casaba con ninguno: los nodos
   salen del estudio v02 ya con el prefijo de variante, `RAINLAB_BIO_FAMILY_M_*`.
   La regla de sufijo ya los cubría todos. */

// Sección: se retiran el panel frontal y el derecho —una esquina— y las
// rebanadas frontales de las capas de medio, para que el agua y el drenaje se
// lean dentro del módulo.
function isSectionHidden(name, component) {
  return /_(FRONT|RIGHT)$/.test(name) && ['body', 'gravel', 'substrate', 'transition'].includes(component);
}

/* Explosionado: sólo el frente, que es el panel largo de 1,20 m y el que mira a
   cámara.

   No basta con el panel: las rebanadas frontales de sustrato y transición
   también tapan la pila, así que se van con él. La grava no se nombra —va
   fusionada en una sola pieza por mergeComponents, y además es una capa que
   queremos ver— y la pared derecha se queda: es una pared, no una esquina. */
const EXPLODED_WALL = 'FRONT';

function isExplodedHidden(name, component) {
  if (!['body', 'substrate', 'transition'].includes(component)) return false;
  return name.endsWith('_' + EXPLODED_WALL);
}

/* Correcciones de color sobre el fondo claro de escena.
   El módulo se modeló para renders sobre blanco: el cuerpo es casi negro
   (0.04–0.09 en base) y con el fondo blueprint desaparecería. El visor
   Northsky resolvió lo mismo levantando su paleta al pasar a este fondo
   (viewer.js, `palette`); aquí se hace igual, por nombre de material, y el
   acero se templa para que el metacrilato y la tornillería no salten como
   luces sobre el azul. Son ajustes de presentación: el .blend no se toca. */
const BLUEPRINT_TINT = {
  anthracite: 0x39423f,
  edge: 0x555f5a,
  hdpe: 0x36403b,
  gravel: 0x93917d,
  soil: 0x65462e,
  fabric: 0x8d8a72,
  steel: 0x6e7a7c,
};

function liftForBlueprint(root) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
      const key = m.name.replace('RAINLAB_BIO_', '').replace('RAINLAB_', '').replace(/\.\d+$/, '');
      const tint = BLUEPRINT_TINT[key];
      if (tint !== undefined) m.color.setHex(tint);
    });
  });
}

/* Componentes que llegan al navegador troceados en muchas mallas diminutas.

   El .glb trae la vegetación repartida por mata y la grava piedra a piedra: 105
   mallas que en pantalla son 105 draw calls, para piezas que nunca se mueven ni
   se ocultan por separado — ambas son una sola unidad en todas las vistas. Se
   fusionan al cargar, una única vez por variante, y el explorador sigue
   operando sobre los nodos resultantes.

   Es una optimización pura: misma geometría y mismos materiales. El agregado de
   la grava comparte un único material, así que colapsa a una sola malla. */
const MERGE_COMPONENTS = ['vegetation', 'gravel'];

function mergeComponents(root) {
  const groups = new Map();
  root.traverse((o) => {
    if (!o.isMesh || !MERGE_COMPONENTS.includes(o.userData.component)) return;
    // Los grupos se separan por componente y material: fusionar dos materiales
    // distintos en una malla obligaría a descartar uno de los dos.
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    const key = `${o.userData.component}|${mats.map((m) => m.uuid).join()}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(o);
  });

  groups.forEach((meshes) => {
    if (meshes.length < 2) return;
    // El nodo fusionado hereda el padre del primero: la unidad cuelga de donde
    // colgaba la primera malla, así que los desplazamientos de la vista
    // explosionada la siguen moviendo en bloque.
    const parent = meshes[0].parent;
    const into = parent || root;
    const parts = [];
    meshes.forEach((m) => {
      m.updateWorldMatrix(true, false);
      const local = m.matrixWorld.clone();
      local.premultiply(new THREE.Matrix4().copy(into.matrixWorld).invert());
      // La geometría se clona porque la original puede estar compartida entre
      // variantes: aplicar la matriz en sitio desplazaría también las otras.
      const geometry = m.geometry.clone();
      geometry.applyMatrix4(local);
      parts.push(geometry);
      m.removeFromParent();
    });
    // Una malla sólo se puede fusionar con otra si declara los mismos
    // atributos: la grava llega con UV y las hojas sin ellas, y por eso
    // `mergeGeometries` devolvía null y el grupo quedaba sin tocar. Se
    // conservan únicamente los atributos presentes en todas las piezas —el
    // color y las normales sí, las UV sólo cuando las comparten—, que es lo
    // que el material necesita para verse igual.
    const shared = Object.keys(parts[0].attributes).filter((name) =>
      parts.every((g) => g.attributes[name] && g.attributes[name].itemSize === parts[0].attributes[name].itemSize)
    );
    const stripped = parts.map((g) => {
      Object.keys(g.attributes).forEach((name) => {
        if (!shared.includes(name)) g.deleteAttribute(name);
      });
      // Cada pieza puede traer su propio índice; sin índice todas se fusionan
      // sobre la misma lista de vértices sin reindexar nada.
      const plain = g.index ? g.toNonIndexed() : g;
      plain.clearGroups();
      return plain;
    });
    const geometry = mergeGeometries(stripped, false);
    if (geometry) {
      const merged = new THREE.Mesh(geometry, meshes[0].material);
      merged.name = `${meshes[0].name}_MERGED`;
      merged.userData.component = meshes[0].userData.component;
      into.add(merged);
      return;
    }
    // Si aun así no encajan, las piezas vuelven tal cual —con su componente,
    // para que el explorador las siga tratando como la unidad que son.
    stripped.forEach((g) => {
      const mesh = new THREE.Mesh(g, meshes[0].material);
      mesh.userData.component = meshes[0].userData.component;
      into.add(mesh);
    });
  });
}

class Explorer {
  constructor(canvas, statusEl, posterEl) {
    this.canvas = canvas;
    this.statusEl = statusEl;
    this.posterEl = posterEl;
    this.models = new Map();
    this.loading = new Map(); // cargas en vuelo, por variante
    this.current = null;
    this.variant = 'M';
    // La página abre en la vista explosionada y con el frente fuera: es la que
    // enseña el interior —capas, agua, dren perforado— sin girar nada.
    this.mode = 'exploded';
    this.ready = false;
    this.failed = false;
    // Encuadre de héroe ya aplicado a la cámara: al cambiar de vista, de tamaño
    // o de ancho de ventana se mueve sólo la diferencia, no se reencuadra.
    // `appliedCentre` es el centro del contenido en el que está puesto el
    // pivote, para poder trasladar cámara y objetivo por el delta cuando el
    // centro se mueve —al ocultar el frente o al subir la pila explosionada—.
    this.appliedK = 1;
    this.appliedCentre = new THREE.Vector3();

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    // Más exposición que sobre el marfil: el fondo oscuro se come los medios
    // tonos y el módulo tiene que seguir leyéndose.
    this.renderer.toneMappingExposure = 1.25;

    this.scene = new THREE.Scene();
    // Misma niebla de escena que el visor Northsky: funde la pieza con el azul
    // del fondo en vez de recortarla contra él.
    this.scene.fog = new THREE.Fog(0x172b3b, 4, 12);
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.05, 100);

    // Iluminación de estudio, aproximada a la del render. El rebote del suelo
    // va frío (azul de escena) y no marfil: sobre el fondo blueprint, un
    // rebote cálido devolvía un tono sucio en los bajos del módulo.
    const hemi = new THREE.HemisphereLight(0xffffff, 0x2b4257, 2.1);
    this.scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffffff, 2.6);
    key.position.set(2.6, 4.4, 3.2);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, 1.3);
    rim.position.set(-3.0, 1.8, -2.6);
    this.scene.add(rim);
    const fill = new THREE.DirectionalLight(0xffffff, 0.7);
    fill.position.set(0.4, -1.6, 2.4);
    this.scene.add(fill);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = false;
    this.controls.minDistance = 1.2;
    this.controls.maxDistance = 14;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.autoRotate = !reduceMotion;
    this.controls.autoRotateSpeed = 0.45;
    this.controls.target.set(0, 0.28, 0);

    /* Encuadre propio por vista, como vector de la cámara DESDE EL CENTRO DE LO
       QUE SE VE y no como posición absoluta: el centro no es fijo —la pila
       explosionada es más alta que el módulo montado, y el frente oculto corre
       el centro hacia atrás— y la dirección y la distancia que se aprobaron no
       dependen de él. Los tres vectores salen de restar a la posición vieja su
       objetivo viejo: 1,25−0,28 · 1,30−0,24 · 2,05−0,48. */
    this.homes = {
      assembled: new THREE.Vector3(1.75, 0.97, 2.15),
      section: new THREE.Vector3(1.6, 1.06, 2.1),
      exploded: new THREE.Vector3(2.6, 1.57, 3.15),
    };

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas.parentElement);

    // Render only when something actually changed.
    this.needsRender = true;
    this.controls.addEventListener('change', () => {
      this.needsRender = true;
    });
    this.loop = this.loop.bind(this);
    this.frame = requestAnimationFrame(this.loop);

    // Se detiene por completo si el visor sale de pantalla o se oculta la pestaña.
    this.visible = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(
        ([entry]) => {
          this.visible = entry.isIntersecting;
          if (this.visible) this.needsRender = true;
        },
        { threshold: 0.01 }
      ).observe(canvas.parentElement);
    }
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) this.needsRender = true;
    });
  }

  loop() {
    this.frame = requestAnimationFrame(this.loop);
    if (!this.ready || !this.visible || document.hidden) return;
    this.autoArc();
    if (this.controls.update()) this.needsRender = true;
    if (this.needsRender) {
      this.renderer.render(this.scene, this.camera);
      this.needsRender = false;
    }
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    // Si la ventana cruza el corte del titular, el encuadre se aplica o se
    // retira sin tocar el resto: se mueve solo la diferencia.
    this.aplicarEncuadre();
    this.needsRender = true;
  }

  setStatus(text, isError = false) {
    if (!this.statusEl) return;
    if (!text) {
      this.statusEl.hidden = true;
      return;
    }
    this.statusEl.hidden = false;
    this.statusEl.textContent = text;
    this.statusEl.classList.toggle('is-error', isError);
  }

  /* Devuelve la variante cargada, cargándola si hace falta.

     Una carga ya en vuelo se comparte en vez de repetirse. Sin esto, adelantar
     la carga al gesto haría que el mismo .glb se pidiera dos veces: una al
     pasar el puntero por el botón y otra al pulsarlo, que es justo el caso que
     ese adelanto provoca. */
  async load(variant) {
    if (this.models.has(variant)) return this.models.get(variant);
    if (this.loading.has(variant)) return this.loading.get(variant);
    const enVuelo = this.loadNow(variant).finally(() => this.loading.delete(variant));
    this.loading.set(variant, enVuelo);
    return enVuelo;
  }

  async loadNow(variant) {
    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(`assets/rainlab-${variant.toLowerCase()}.glb`);
    const root = gltf.scene;
    // El grafo cargado tiene que entrar de verdad en la escena; sin esto el
    // modelo no dibuja nada aunque todas las comprobaciones por conteo pasen.
    root.visible = false;
    liftForBlueprint(root);
    mergeComponents(root);
    this.scene.add(root);

    // Los metadatos del componente están en el nodo más superficial que los
    // posee: a veces una malla, a veces un Group que envuelve varias. Se toma
    // el nodo superior por componente para que levantar u ocultar mueva la
    // unidad una sola vez, como un todo, y no descienda a una ya reclamada.
    const units = [];
    (function walk(object, inherited) {
      const own = (object.userData && object.userData.component) || '';
      const component = own || inherited;
      if (object !== root && own) {
        units.push({
          object,
          name: object.name,
          component: own,
          base: object.position.clone(),
        });
        return; // descendants belong to this unit
      }
      object.children.forEach((child) => walk(child, component));
    })(root, '');

    root.updateWorldMatrix(true, true);

    const record = { root, nodes: units, sectionHidden: new Map(), explodedHidden: new Map() };

    // Qué se oculta en cada presentación se decide una vez, aquí, y no en cada
    // clic: las reglas sólo miran el nombre y el componente del nodo.
    units.forEach((n) => {
      record.sectionHidden.set(n, isSectionHidden(n.name, n.component));
      record.explodedHidden.set(n, isExplodedHidden(n.name, n.component));
    });

    this.models.set(variant, record);
    return record;
  }

  /** Caja envolvente de un componente dentro del modelo cargado. */
  measure(variant, component) {
    const record = this.models.get(variant);
    if (!record) return null;
    const box = new THREE.Box3();
    let found = false;
    record.nodes
      .filter((n) => n.component === component)
      .forEach((n) => {
        box.union(new THREE.Box3().setFromObject(n.object));
        found = true;
      });
    return found ? box : null;
  }

  /* Caja envolvente de lo que se ve AHORA MISMO, que es sobre lo que tiene que
     girar la órbita.

     `traverseVisible` y no `traverse` porque `Box3.setFromObject` recorre todos
     los hijos sin mirar `visible` —está comprobado en el three.js vendorizado—:
     con `traverse`, el panel frontal que la vista explosionada oculta seguiría
     contando, y el pivote volvería a caer fuera del módulo, que es justo el
     fallo que esto viene a arreglar.

     Las matrices de mundo se refrescan aquí dentro porque quien llama acaba de
     mover posiciones en applyMode() y las de los nodos estarían viejas. */
  contentBox() {
    if (!this.current) return new THREE.Box3();
    this.current.root.updateWorldMatrix(true, true);
    const box = new THREE.Box3();
    const tmp = new THREE.Box3();
    this.current.root.traverseVisible((o) => {
      if (!o.isMesh) return;
      tmp.setFromObject(o);
      if (!tmp.isEmpty()) box.union(tmp);
    });
    return box;
  }

  /* Carga una variante y la pone, dejando constancia en pantalla mientras llega.

     El aviso importa desde que S y L no se precargan solos: sin él, pulsar L
     sobre una conexión lenta es un silencio de un par de segundos. Es lo que ya
     hacen los tres sitios que cambian de tamaño, así que vive aquí una vez. */
  async cargarVariante(variant) {
    // Mientras el explorador no esté listo el aviso es de init(), no de aquí:
    // pisarlo dejaría la primera carga sin decir nada.
    const avisar = this.ready && !this.models.has(variant);
    if (avisar) this.setStatus(`Cargando el tamaño ${variant}…`);
    try {
      await this.load(variant);
      this.applyVariant(variant);
      if (avisar) this.setStatus('');
    } catch (err) {
      this.setStatus('No se pudo cargar ese tamaño.', true);
    }
  }

  applyVariant(variant) {
    if (!this.ready) return;
    const record = this.models.get(variant);
    if (!record) return;
    if (this.current && this.current.root !== record.root) {
      this.current.root.visible = false;
    }
    record.root.visible = true;
    this.current = record;
    this.variant = variant;
    this.applyMode(this.mode);
  }

  applyMode(mode) {
    if (!this.ready || !this.current) return;
    const record = this.current;

    // Los desplazamientos se recalculan desde la posición montada cada vez y
    // nunca se acumulan sobre el valor actual, así que cambiar de vista
    // repetidamente no puede acumular deriva.
    record.nodes.forEach((n) => {
      n.object.position.copy(n.base);

      if (mode === 'assembled') {
        n.object.visible = true;
        return;
      }
      if (mode === 'section') {
        n.object.visible = !record.sectionHidden.get(n);
        return;
      }

      // Explosionado: refleja la presentación construida en Blender — las capas
      // de medio suben un escalón cada una, el panel frontal se separa y las
      // piezas de servicio salen junto con la vegetación.
      //
      // El frente se queda fuera para que el interior se lea sin girar, y lo que
      // no se ve no se desplaza: levantar 0,3 m un panel oculto sólo ensancharía
      // la caja del encuadre y alejaría la cámara por nada.
      n.object.visible = !record.explodedHidden.get(n);
      if (!n.object.visible) return;

      const gap = 0.14;
      const step = { vegetation: 4, substrate: 3, transition: 2, gravel: 1, prefilter: 4, cleanout_cap: 4 }[
        n.component
      ];
      if (step) n.object.position.y += step * gap;

      // En glTF con Y arriba, el -Y de Blender (frente) pasa a +Z y +X sigue
      // siendo +X. El frente no se separa porque no está: ver isExplodedHidden.
      if (n.component === 'body' && /_RIGHT$/.test(n.name)) n.object.position.x += 0.3;
    });

    this.mode = mode;
    // Cambiar de vista o de tamaño cambia el encuadre que le corresponde: L se
    // retira, las demás no. Se corrige aquí, que es donde ya se sabe el modo.
    this.aplicarEncuadre();
    this.needsRender = true;
  }

  /* Mantiene el giro automático dentro de AUTO_ARC alrededor de la postura
     inicial. Al llegar a un extremo le da la vuelta al sentido, y si alguien ha
     arrastrado fuera del arco lo devuelve hacia dentro sin dar un salto.

     El sentido se lleva con el signo de autoRotateSpeed y no moviendo la cámara
     a mano: así el amortiguamiento sigue haciendo su trabajo y el rebote no se
     nota. Con velocidad positiva el azimut decrece, de ahí los signos.

     El sentido se guarda en arcDir en vez de deducirlo de la posición en cada
     fotograma. Deducido, en el extremo la condición se cumple y se deja de
     cumplir alternativamente —el amortiguamiento mueve décimas de grado por
     fotograma— y el sentido cambiaba 12 000 veces en 40 000 fotogramas: un
     temblor en la punta del arco en vez de un rebote. Con arcDir el sentido
     aguanta hasta que se alcanza el extremo contrario.

     El arrastre no se toca: sigue libre. Solo se endereza el giro automático. */
  autoArc() {
    if (!this.controls.autoRotate || this.azHome === undefined) return;
    const d = Math.atan2(
      this.camera.position.x - this.controls.target.x,
      this.camera.position.z - this.controls.target.z
    ) - this.azHome;
    // Normaliza a [-PI, PI]: sin esto, cruzar el corte de atan2 dispara el rebote.
    const rel = Math.atan2(Math.sin(d), Math.cos(d));
    if (rel <= -AUTO_ARC) this.arcDir = -1;
    else if (rel >= 0) this.arcDir = 1;
    this.controls.autoRotateSpeed = this.arcDir * Math.abs(this.controls.autoRotateSpeed);
  }

  /* Encuadre del héroe para la variante y la vista actuales: cuánto alejar la
     cámara. S y M comparten k=1; L se retira porque no cabe (ver HERO_FIT_L).

     Por debajo del corte el titular ocupa todo el ancho y no queda mitad libre,
     así que se devuelve k=1 sin tocar nada. Se lee del lienzo y no de window
     para que coincida con lo que mide resize(). */
  heroFit() {
    const parent = this.canvas.parentElement;
    if (!parent || parent.clientWidth <= HERO_FIT_MIN_W) return { k: 1 };
    const k = this.variant === 'L' ? HERO_FIT_L[this.mode] : null;
    return { k: k || 1 };
  }

  /* Lleva el encuadre actual al que pide la variante y la vista.

     Se aplica como diferencia sobre lo que hay, no reencuadrando desde cero: si
     alguien ha girado o acercado el módulo y luego cambia de tamaño o de vista,
     el giro y el zoom se conservan y sólo se corrige la distancia.

     El centro de lo que se ve también se mueve —al ocultar el frente, al subir
     la pila explosionada o al pasar de una variante a otra—, así que además de
     reescalar hay que trasladar cámara y objetivo por el MISMO delta: sin eso el
     ángulo se pierde al cambiar de vista, que es medio fallo del pivote. */
  aplicarEncuadre() {
    if (!this.ready || !this.current) return;
    const box = this.contentBox();
    if (!box.isEmpty()) {
      const delta = box.getCenter(new THREE.Vector3()).sub(this.appliedCentre);
      if (delta.lengthSq() > 0) {
        this.camera.position.add(delta);
        this.controls.target.add(delta);
        this.appliedCentre.add(delta);
      }
    }
    const fit = this.heroFit();
    if (fit.k !== this.appliedK) {
      this.camera.position
        .sub(this.controls.target)
        .multiplyScalar(fit.k / this.appliedK)
        .add(this.controls.target);
      this.appliedK = fit.k;
    }
    this.controls.update();
    this.needsRender = true;
  }

  /* Postura canónica de la variante y la vista actuales.

     El pivote se pone en el centro de lo que se ve y la cámara a la distancia
     aprobada de ese centro, así que el módulo gira sobre sí mismo y no alrededor
     de un punto imaginario. */
  reset() {
    if (!this.ready) return;
    const off = this.homes[this.mode] || this.homes.assembled;
    const box = this.contentBox();
    const centre = box.isEmpty() ? new THREE.Vector3() : box.getCenter(new THREE.Vector3());
    const fit = this.heroFit();

    this.controls.target.copy(centre);
    this.camera.position.copy(centre).addScaledVector(off, fit.k);
    this.appliedCentre.copy(centre);
    this.appliedK = fit.k;

    /* Azimut de la postura inicial: el arco del giro automático se mide desde
       aquí. Se calcula sobre el vector cámara−centro, que es justo `off`, así
       que no depende de dónde caiga el centro. */
    this.azHome = Math.atan2(off.x, off.z);
    // Se sale en dirección contraria al titular; ver autoArc().
    this.arcDir = 1;

    this.controls.update();
    this.needsRender = true;
  }

  async init() {
    try {
      await this.load('M');
      this.ready = true;
      this.applyVariant('M');
      this.resize();
      this.reset();
      this.setStatus('');
      if (this.posterEl) this.posterEl.classList.add('is-hidden');

      /* S y L pesan 3,07 MB entre los dos, y la página abre en M.

         Antes se precargaban en ocio para todo el mundo: ese tiempo de red se
         gastaba aunque nadie cambiara de tamaño, y competía con las imágenes
         de más abajo, que sí se están mirando. Ahora la descarga se adelanta
         al gesto —puntero, foco o primer toque sobre los botones de tamaño— y
         no a la ociosidad: entre que el puntero llega al botón y que se pulsa
         pasa de sobra lo que tarda en arrancar, así que quien va a cambiar de
         tamaño lo encuentra igual de listo, y quien no, no lo paga.

         Si aun así se pulsa antes de que llegue, cargarVariante() lo dice en
         pantalla y reaprovecha la carga que ya está en vuelo. */
      const adelantar = (el, variant) => {
        const lanzar = () =>
          this.load(variant).catch(() => {
            /* una variante ausente no debe romper el explorador */
          });
        ['pointerenter', 'focus', 'touchstart'].forEach((ev) =>
          el.addEventListener(ev, lanzar, { once: true, passive: true })
        );
      };
      document.querySelectorAll('[data-model], [data-variant]').forEach((el) => {
        const variant = el.dataset.model || el.dataset.variant;
        if (variant) adelantar(el, variant);
      });
    } catch (err) {
      this.failed = true;
      this.setStatus('No se pudo cargar el modelo 3D.', true);
      console.error('RainLab viewer:', err);
    }
  }
}

function setupExplorer(product, syncSegmented) {
  const canvas = document.getElementById('scene');
  if (!canvas) return;
  const statusEl = document.getElementById('status');
  const posterEl = document.getElementById('poster');

  if (!window.WebGLRenderingContext) {
    if (statusEl) {
      statusEl.hidden = false;
      statusEl.textContent = 'Este dispositivo no puede mostrar el modelo 3D.';
      statusEl.classList.add('is-error');
    }
    return;
  }

  const explorer = new Explorer(canvas, statusEl, posterEl);
  window.__rainlabExplorer = explorer; // referencia para las comprobaciones automáticas
  explorer.init();

  const viewButtons = [...document.querySelectorAll('[data-view]')];
  viewButtons.forEach((button) => {
    button.addEventListener('click', () => {
      viewButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      explorer.controls.autoRotate = false;
      explorer.applyMode(button.dataset.view);
      // Cada presentación tiene su encuadre: la pila explosionada es mucho más
      // alta que el módulo montado, así que hereda la cámara de la vista.
      explorer.reset();
    });
  });

  const modelButtons = [...document.querySelectorAll('[data-model]')];
  modelButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const variant = button.dataset.model;
      modelButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      explorer.controls.autoRotate = false;
      // Puede que la variante siga cargando: cargarVariante() espera y lo dice.
      explorer.cargarVariante(variant);
      syncSegmented(variant);
      renderSpecs(product, variant);
    });
  });

  const resetButton = document.getElementById('reset');
  if (resetButton) {
    resetButton.addEventListener('click', () => {
      // Restablecer es un destino, no un reinicio: detiene la órbita ambiente
      // para que la vista canónica se quede quieta y se pueda estudiar.
      explorer.controls.autoRotate = false;
      explorer.reset();
    });
  }
}

/* ── Boot ────────────────────────────────────────────────── */

async function boot() {
  fillJourney();
  fillTasks();
  setupTopbar();
  setupReveal();
  setupScrollBands();

  let product = null;
  try {
    const res = await fetch('data/product.json');
    if (res.ok) product = await res.json();
  } catch (err) {
    console.warn('RainLab: could not read product.json', err);
  }
  if (!product) {
    product = {
      variants: {
        S: { length: 0.8, width: 0.8, height: 0.6, reference_storage_liters: 40 },
        M: { length: 1.2, width: 0.8, height: 0.6, reference_storage_liters: 75 },
        L: { length: 1.6, width: 1.0, height: 0.6, reference_storage_liters: 150 },
      },
      layers: {
        freeboard: 0.05,
        substrate: 0.28,
        transition: 0.01,
        gravel: 0.08,
        storage_chamber: 0.14,
        structural_base: 0.04,
      },
    };
  }

  fillLayers(product);
  const initial = product.master_variant || 'M';
  renderSpecs(product, initial);

  const selectSegmented = setupSegmented((variant) => {
    renderSpecs(product, variant);
    const explorer = window.__rainlabExplorer;
    if (!explorer) return;
    const button = document.querySelector(`[data-model="${variant}"]`);
    if (button) button.setAttribute('aria-pressed', 'true');
    document.querySelectorAll('[data-model]').forEach((b) => {
      if (b !== button) b.setAttribute('aria-pressed', 'false');
    });
    explorer.cargarVariante(variant);
  });

  setupExplorer(product, selectSegmented);
}

boot();

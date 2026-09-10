/* Drives the RainLab Biorretention page for real: loads the GLBs, switches
   variants and views repeatedly, orbits, resets, and checks for console
   errors, missing assets and layout overflow. */

const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const BASE = process.env.RAINLAB_URL || 'http://127.0.0.1:4173';
// Locally the page is served from `web/`, so it lives under /bioretention/.
// The dedicated Vercel project serves that same folder as its root, so
// against production the path is `/`:
//   RAINLAB_URL=https://bioretention.vercel.app RAINLAB_PATH=/ node check-bioretention.cjs
// On Git Bash add MSYS_NO_PATHCONV=1, or it rewrites a lone `/` into a
// Windows path and the run dies with ERR_NAME_NOT_RESOLVED.
const PATHNAME = process.env.RAINLAB_PATH || '/bioretention/';
const URL = `${BASE}${PATHNAME}`;
const OUT = path.join(__dirname, '..', 'reports', 'bioretention-web-check');

const results = { url: URL, checks: {}, errors: [], failedRequests: [] };
let drawInfo = null;

function check(name, pass, detail) {
  results.checks[name] = pass ? true : { pass: false, detail };
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : ' :: ' + detail}`);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  page.on('console', (m) => {
    if (m.type() === 'error') results.errors.push(m.text());
  });
  page.on('pageerror', (e) => results.errors.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => results.failedRequests.push(r.url() + ' :: ' + r.failure()?.errorText));
  page.on('response', (r) => {
    if (r.status() >= 400) results.failedRequests.push(`${r.status()} ${r.url()}`);
  });

  await page.goto(URL, { waitUntil: 'networkidle' });

  // ── The 3D viewer is the first thing on the page ──
  // The viewer must lead, as on the Northsky page: its top edge sits at the
  // top of the document and the stage fills the window.
  const lead = await page.evaluate(() => {
    const section = document.getElementById('explorador');
    const stage = document.getElementById('stage');
    const first = document.querySelector('main > section');
    const r = stage.getBoundingClientRect();
    return {
      isFirst: first === section,
      top: Math.round(r.top),
      bottom: Math.round(r.bottom),
      vh: window.innerHeight,
      navH: Math.round(document.querySelector('.topbar').offsetHeight),
      // The viewer must be on screen at load, not below the fold.
      visibleAtLoad: window.scrollY === 0 && r.top < window.innerHeight && r.bottom > 0,
    };
  });
  check('viewer is the first section', lead.isFirst);
  check('viewer starts at the top of the page', Math.abs(lead.top) <= 1, `top ${lead.top}px`);
  check(
    'viewer fills the first screen',
    lead.bottom >= lead.vh - 1,
    `height ${lead.bottom - lead.top}px vs viewport ${lead.vh}px`
  );
  check('viewer is visible without scrolling', lead.visibleAtLoad, JSON.stringify(lead));

  // The floating bar must clear the headline it sits over.
  const overlap = await page.evaluate(() => {
    const bar = document.querySelector('.topbar').getBoundingClientRect();
    const h1 = document.querySelector('.stage-story h1').getBoundingClientRect();
    return Math.round(bar.bottom - h1.top);
  });
  check('headline clears the top bar', overlap < 0, `overlaps by ${overlap}px`);
  check(
    'bar floats over the viewer',
    await page.evaluate(() => document.body.classList.contains('is-immersive'))
  );

  // ── Static content renders from data ──

  /* Ocho etapas **más la rama del rebosadero**, que también es un `<li>` y por
     eso hacía tiempo que este número no cuadraba. El rebosadero no es una etapa
     —va marcado «↳ rama desde 07» y sin número—, así que se cuentan por
     separado: si algún día se convirtiera en la novena, esto lo diría. */
  const etapas = await page.locator('#steps li:not(.step-branch)').count();
  const ramas = await page.locator('#steps li.step-branch').count();
  check('journey steps rendered', etapas === 8, `got ${etapas}`);
  check('overflow branch rendered apart', ramas === 1, `got ${ramas}`);
  const marcaRama = await page.locator('#steps li.step-branch .step-n').innerText().catch(() => '');
  check('branch declares its origin', /rama desde 07/.test(marcaRama), `«${marcaRama}»`);
  check('maintenance tasks rendered', (await page.locator('#tasks li').count()) === 4);
  const layerCount = await page.locator('#layers li').count();
  check('layer list rendered', layerCount === 6, `got ${layerCount}`);
  const layerText = await page.locator('#layers').innerText();
  check('layer depths read from data', layerText.includes('280 mm') && layerText.includes('140 mm'), layerText.replace(/\n/g, ' | '));

  // ── Explorer reaches ready state ──
  await page.waitForFunction(() => window.__rainlabExplorer && window.__rainlabExplorer.ready, null, {
    timeout: 45000,
  });

  /* ── La página abre en la vista explosionada, con el frente fuera ──

     Es la que enseña el interior —las capas, el agua, el dren perforado— sin
     girar nada. Se comprueba aquí y no más abajo porque cualquier clic sobre un
     botón de vista la invalida, y el resto de la suite clica unos cuantos. */
  const arranque = await page.evaluate(() => {
    const e = window.__rainlabExplorer;
    const frente = e.current.nodes.filter((n) => /_FRONT$/.test(n.name));
    return {
      mode: e.mode,
      pressed: document.querySelector('[data-view="exploded"]').getAttribute('aria-pressed'),
      total: frente.length,
      visibles: frente.filter((n) => n.object.visible).length,
    };
  });
  check(
    'default view is exploded',
    arranque.mode === 'exploded' && arranque.pressed === 'true',
    `modo ${arranque.mode}, aria-pressed ${arranque.pressed}`
  );
  check(
    'exploded default leaves the front panels out',
    arranque.total > 0 && arranque.visibles === 0,
    `${arranque.visibles} de ${arranque.total} nodos _FRONT siguen visibles`
  );

  /* ── El pivote de la órbita es el centro de lo que se ve ──

     Es el fallo que se veía como «gira extraño»: la cámara se corría 0,60 m
     —0,985 en L explosionado— para despejar el titular, y el pivote se iba con
     ella, así que el módulo no giraba sobre sí mismo sino alrededor de un punto
     imaginario. Ninguna comprobación miraba esto. */
  const pivote = await page.evaluate(() => {
    const e = window.__rainlabExplorer;
    const V3 = e.camera.position.constructor;
    const centro = e.contentBox().getCenter(new V3());
    return { off: e.controls.target.distanceTo(centro) };
  });
  check(
    'pivot sits at the centre of what is visible',
    pivote.off < 0.05,
    `el objetivo está a ${pivote.off.toFixed(4)} m del centro`
  );

  const glbOk = await page.evaluate(async () => {
    const r = await Promise.all(
      ['rainlab-m', 'rainlab-s', 'rainlab-l'].map((n) => fetch(`assets/${n}.glb`).then((x) => x.status))
    );
    return r.every((s) => s === 200);
  });
  check('all three GLBs fetch 200', glbOk);

  // ── Real geometry loaded ──
  // The viewer merges the split components (vegetation, gravel) on load, so the
  // scene legitimately holds far fewer meshes than the GLB ships. What must not
  // change is the geometry itself, so count triangles, not objects.
  const meshInfo = await page.evaluate(() => {
    const e = window.__rainlabExplorer;
    let meshes = 0;
    let triangles = 0;
    e.current.root.traverse((o) => {
      if (!o.isMesh) return;
      meshes++;
      const g = o.geometry;
      triangles += (g.index ? g.index.count : g.attributes.position.count) / 3;
    });
    return { meshes, triangles: Math.round(triangles), visible: e.current.root.visible };
  });
  check(
    'M geometry has real meshes and triangles',
    meshInfo.meshes > 20 && meshInfo.triangles > 15000,
    `got ${meshInfo.meshes} meshes / ${meshInfo.triangles} triangles`
  );
  check('M geometry visible', meshInfo.visible);

  // The model must be in the scene AND actually rasterise. Counting meshes
  // passes even when the root was never added, so read the framebuffer.
  await page.locator('#stage').scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const raster = await page.evaluate(() => {
    const e = window.__rainlabExplorer;
    e.needsRender = true;
    e.renderer.render(e.scene, e.camera);
    const gl = e.renderer.getContext();
    const w = gl.drawingBufferWidth;
    const h = gl.drawingBufferHeight;
    const buf = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, buf);
    const seen = new Set();
    for (let i = 0; i < buf.length; i += 4 * 97) {
      seen.add(`${buf[i] >> 4},${buf[i + 1] >> 4},${buf[i + 2] >> 4}`);
    }
    return { inScene: Boolean(e.scene.getObjectById(e.current.root.id)), distinctColors: seen.size };
  });
  check('model root is in the scene', raster.inScene);
  check(
    'canvas actually rasterises the model',
    raster.distinctColors > 3,
    `only ${raster.distinctColors} distinct colour bucket(s)`
  );

  // The split components must actually collapse into single draw calls: the
  // GLB ships hundreds of gravel stones and grass tufts that would otherwise
  // cost a draw call each, every frame.
  drawInfo = await page.evaluate(() => {
    const e = window.__rainlabExplorer;
    e.needsRender = true;
    e.renderer.render(e.scene, e.camera);
    return { calls: e.renderer.info.render.calls };
  });
  check(
    'split components collapse into few draw calls',
    drawInfo.calls < 80,
    `${drawInfo.calls} draw calls`
  );

  // The cabinet shell is the load-bearing dimension check; plants and outlet
  // pipes legitimately protrude past it, so measure `body` specifically.
  // glTF is Y-up, so the Blender Z height lands on the browser Y extent.
  const near = (a, b) => Math.abs(a - b) < 0.02;
  /* Se monta antes de medir. `measure()` lee la posición de los nodos tal como
     están, y con la página abriendo en explosionado el casco daría 1,50 × 0,60 ×
     0,80 —la pared derecha se separa 0,30 m— en vez de 1,20. La medida del casco
     sólo significa algo con las piezas en su sitio. */
  const dimsOf = (variant, component) =>
    page.evaluate(
      ([v, c]) => {
        window.__rainlabExplorer.applyMode('assembled');
        const box = window.__rainlabExplorer.measure(v, c);
        return [box.max.x - box.min.x, box.max.y - box.min.y, box.max.z - box.min.z];
      },
      [variant, component]
    );
  const shell = await dimsOf('M', 'body');
  check(
    'M shell is 1.20 x 0.60 x 0.80 m',
    near(shell[0], 1.2) && near(shell[1], 0.6) && near(shell[2], 0.8),
    `got ${shell.map((d) => d.toFixed(3)).join(' x ')}`
  );

  // Every component the acceptance list names must be present as a unit.
  const components = await page.evaluate(() =>
    window.__rainlabExplorer.current.nodes.map((n) => n.component)
  );
  const required = [
    'water',
    'underdrain',
    'restrictor',
    'overflow',
    'prefilter',
    'cleanout',
    'substrate',
    'gravel',
    'transition',
    'vegetation',
    'body',
  ];
  const missing = required.filter((c) => !components.includes(c));
  check('all key components present as units', missing.length === 0, `missing: ${missing.join(', ')}`);

  // ── No accumulated drift across repeated view switching ──
  const drift = await page.evaluate(async () => {
    const e = window.__rainlabExplorer;
    const sample = () => {
      const n = e.current.nodes.find((x) => x.component === 'vegetation');
      return { x: n.object.position.x, y: n.object.position.y, z: n.object.position.z };
    };
    const cycle = () => {
      e.applyMode('exploded');
      e.applyMode('assembled');
      e.applyMode('section');
      e.applyMode('assembled');
    };
    cycle();
    const first = sample();
    for (let i = 0; i < 12; i++) cycle();
    const after = sample();
    return {
      delta: Math.abs(after.x - first.x) + Math.abs(after.y - first.y) + Math.abs(after.z - first.z),
      first,
      after,
    };
  });
  check('no drift after 12 explode/assemble cycles', drift.delta < 1e-9, JSON.stringify(drift));

  // ── Section view reveals water and hides the front ──
  const section = await page.evaluate(() => {
    const e = window.__rainlabExplorer;
    e.applyMode('section');
    const vis = (comp) =>
      e.current.nodes.filter((n) => n.component === comp).some((n) => n.object.visible);
    const hiddenNames = e.current.nodes.filter((n) => !n.object.visible).map((n) => n.name);
    e.applyMode('assembled');
    return { water: vis('water'), underdrain: vis('underdrain'), restrictor: vis('restrictor'), hidden: hiddenNames.length };
  });
  check('section view shows water', section.water);
  check('section view shows underdrain', section.underdrain);
  check('section view shows restrictor', section.restrictor);
  check('section view actually hides panels', section.hidden > 0, `hidden ${section.hidden}`);

  // ── UI-driven variant switching, including back and forth ──
  for (const variant of ['S', 'L', 'M']) {
    await page.click(`[data-model="${variant}"]`);
    await page.waitForFunction(
      (v) => window.__rainlabExplorer.current && window.__rainlabExplorer.variant === v,
      variant,
      { timeout: 20000 }
    );
    const dims = await dimsOf(variant, 'body');
    const expect = { S: [0.8, 0.6, 0.8], M: [1.2, 0.6, 0.8], L: [1.6, 0.6, 1.0] }[variant];
    const ok = near(dims[0], expect[0]) && near(dims[1], expect[1]) && near(dims[2], expect[2]);
    check(`variant ${variant} shell correct`, ok, `got ${dims.map((d) => d.toFixed(3)).join(' x ')}`);
  }

  // ── Specs panel follows the variant ──
  const specS = await page.evaluate(() => {
    document.querySelector('[data-model="S"]').click();
    return new Promise((r) =>
      setTimeout(() => r(document.getElementById('specs').innerText.replace(/\n/g, ' | ')), 400)
    );
  });
  check('specs update for S', specS.includes('0,80 m') && specS.includes('40'), specS);
  await page.evaluate(() => document.querySelector('[data-model="M"]').click());

  // ── Segmented control updates the specs and the viewer ──
  await page.click('.segmented button[data-variant="L"]');
  await page.waitForFunction(() => window.__rainlabExplorer.variant === 'L', null, { timeout: 20000 });
  const specL = await page.locator('#specs').innerText();
  check('segmented L updates specs', specL.includes('1,60 m') && specL.includes('150'), specL.replace(/\n/g, ' | '));
  check(
    'segmented and viewer stay in sync',
    (await page.evaluate(() => window.__rainlabExplorer.variant)) === 'L'
  );
  await page.click('.segmented button[data-variant="M"]');
  await page.waitForFunction(() => window.__rainlabExplorer.variant === 'M', null, { timeout: 20000 });

  // ── Real pointer orbit changes the camera ──
  // The stage must be on screen: the viewer deliberately stops rendering
  // when it is scrolled out of view.
  await page.locator('#stage').scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  const stage = await page.locator('#stage').boundingBox();
  const before = await page.evaluate(() => window.__rainlabExplorer.camera.position.toArray());

  /* Dónde cae el CENTRO DEL CONTENIDO en pantalla. Se mide el contenido y no
     `controls.target` porque OrbitControls mira siempre al objetivo: el objetivo
     se proyecta en el centro del cuadro por construcción y comprobarlo no diría
     nada. Lo que desfilaba por el cuadro al arrastrar era el módulo, y eso sí se
     ve aquí.

     `project()` usa `camera.matrixWorldInverse`, que refresca el renderer al
     dibujar; se recalcula para no depender de cuándo se dibujó. */
  const centroPx = () =>
    page.evaluate(() => {
      const e = window.__rainlabExplorer;
      const v = e.camera;
      v.updateMatrixWorld(true);
      v.matrixWorldInverse.copy(v.matrixWorld).invert();
      const V3 = v.position.constructor;
      const c = e.contentBox().getCenter(new V3()).project(v);
      return {
        x: (c.x * 0.5 + 0.5) * e.canvas.clientWidth,
        y: (0.5 - c.y * 0.5) * e.canvas.clientHeight,
        w: e.canvas.clientWidth,
        h: e.canvas.clientHeight,
      };
    });
  const desvio = (p) => Math.hypot(p.x - p.w / 2, p.y - p.h / 2);
  const centroAntes = await centroPx();

  await page.mouse.move(stage.x + stage.width / 2, stage.y + stage.height / 2);
  await page.mouse.down();
  await page.mouse.move(stage.x + stage.width / 2 + 170, stage.y + stage.height / 2 + 40, { steps: 22 });
  await page.mouse.up();
  await page.waitForTimeout(400);
  const after = await page.evaluate(() => window.__rainlabExplorer.camera.position.toArray());
  const moved = Math.hypot(after[0] - before[0], after[1] - before[1], after[2] - before[2]);
  check('pointer drag orbits the camera', moved > 0.1, `moved ${moved.toFixed(3)}`);

  /* Y el módulo no puede desfilar por el cuadro mientras gira: era el síntoma
     visible de que el pivote no estaba en la pieza. Con el pivote en el centro
     del contenido, ese centro se queda en el centro de la pantalla. */
  const centroDespues = await centroPx();
  check(
    'orbit does not move the pivot',
    Math.abs(desvio(centroAntes) - desvio(centroDespues)) < 2 && desvio(centroDespues) < 4,
    `el centro del módulo quedó a ${desvio(centroAntes).toFixed(1)} px del centro de la pantalla antes ` +
      `y a ${desvio(centroDespues).toFixed(1)} px después de arrastrar 170 px`
  );

  // Orbiting must settle, never creep: the previous site shipped a bug where
  // a re-armed auto-orbit produced a visible jump at the end of the arc.
  const settle = await page.evaluate(async () => {
    const e = window.__rainlabExplorer;
    const sample = () => e.controls.getAzimuthalAngle();
    let prev = sample();
    let maxStep = 0;
    for (let i = 0; i < 90; i++) {
      await new Promise((r) => requestAnimationFrame(r));
      const now = sample();
      maxStep = Math.max(maxStep, Math.abs(now - prev));
      prev = now;
    }
    return { maxStep, autoRotate: e.controls.autoRotate };
  });
  check(
    'orbit settles with no teleport',
    settle.maxStep < 0.25,
    `largest angular step ${settle.maxStep.toFixed(4)} rad`
  );

  // ── Reset restores the canonical view for the active mode ──
  await page.click('#reset');
  await page.waitForTimeout(500);
  /* La postura canónica es: pivote en el centro de lo que se ve, y cámara a
     `homes[mode]` de ese centro, abierta por `k` cuando L no cabe.

     Antes esto reproducía el corrimiento de héroe —dos `+= fit.dx`— porque la
     postura canónica no era `homes[mode]`. Ya no hay corrimiento que reproducir:
     el encuadre es exactamente `centro + offset · k`, así que se compara contra
     la definición y no contra una copia del cálculo. */
  const home = await page.evaluate(() => {
    const e = window.__rainlabExplorer;
    const V3 = e.camera.position.constructor;
    const fit = e.heroFit();
    const off = e.homes[e.mode] || e.homes.assembled;
    const centro = e.contentBox().getCenter(new V3());
    const esperado = centro.clone().addScaledVector(off, fit.k);
    return {
      off: e.camera.position.distanceTo(esperado),
      targetOff: e.controls.target.distanceTo(centro),
      mode: e.mode,
      k: fit.k,
    };
  });
  check(
    'reset returns to the canonical view',
    home.off < 0.02 && home.targetOff < 0.02,
    `cámara a ${home.off.toFixed(4)} m y pivote a ${home.targetOff.toFixed(4)} m (modo ${home.mode}, k ${home.k})`
  );

  /* Cada vista tiene que encuadrar el modelo, no recortarlo.

     Antes se proyectaban las ocho esquinas de **una** caja envolvente que unía
     el AABB de todo lo visible. Eso no mide la silueta: mide puntos del espacio
     que combinan el extremo de una pieza con el de otra y que pueden estar en
     el aire. Daba 1,144 en `assembled` —con la esquina peor en y = −1,034, o
     sea por debajo del borde— mientras que el vértice real más extremo del
     modelo se queda en 0,890. El fallo era del método, no del encuadre.

     Lo que decide si algo se recorta son los vértices que existen, así que se
     proyectan esos. Cuesta unos 47.000 por vista y merece la pena: es la única
     medida que responde a la pregunta. */
  for (const view of ['assembled', 'section', 'exploded']) {
    await page.click(`[data-view="${view}"]`);
    /* 700 ms bastaban para el encuadre, pero no siempre para que la vista
       termine de asentarse: en una pasada el desborde de L se atribuía a
       `section` y en otra a `exploded`, que es donde está de verdad. Se espera
       a que la cámara y el objetivo dejen de moverse. */
    await page.waitForFunction(() => {
      const e = window.__rainlabExplorer;
      const p = e.camera.position;
      const t = e.controls.target;
      const antes = e.__framingAntes;
      e.__framingAntes = { px: p.x, py: p.y, pz: p.z, tx: t.x, ty: t.y, tz: t.z };
      if (!antes) return false;
      return Math.abs(antes.px - p.x) + Math.abs(antes.py - p.y) + Math.abs(antes.pz - p.z) +
             Math.abs(antes.tx - t.x) + Math.abs(antes.ty - t.y) + Math.abs(antes.tz - t.z) < 1e-4;
    }, null, { timeout: 5000 }).catch(() => {});

    const framing = await page.evaluate(() => {
      const e = window.__rainlabExplorer;
      const v = e.camera;
      v.updateMatrixWorld();
      const V3 = v.position.constructor;
      let maxAbs = 0;
      let peor = null;
      e.current.nodes.forEach((n) => {
        if (!n.object.visible) return;
        n.object.updateMatrixWorld(true);
        n.object.traverse((o) => {
          const pos = o.geometry?.attributes?.position;
          if (!pos) return;
          for (let i = 0; i < pos.count; i++) {
            const p = o.localToWorld(new V3(pos.getX(i), pos.getY(i), pos.getZ(i))).project(v);
            const a = Math.max(Math.abs(p.x), Math.abs(p.y));
            if (a > maxAbs) {
              maxAbs = a;
              peor = { pieza: o.name || o.type, eje: Math.abs(p.x) >= Math.abs(p.y) ? 'x' : 'y' };
            }
          }
        });
      });
      return { maxAbs, peor, mode: e.mode, variante: e.variant };
    });
    /* Un desborde tiene que decir por dónde y qué pieza: si no, el que lo lea
       no sabe si mirar el encuadre o un componente que se descoloca. */
    check(
      `${view} view fits in frame`,
      framing.maxAbs < 1.0,
      `extent ${framing.maxAbs.toFixed(3)} — ${framing.variante} ${framing.mode}, se sale por ${framing.peor?.eje} ` +
        `«${framing.peor?.pieza}»`
    );
    /* El margen se imprime siempre, no sólo al fallar: es el número con el que
       se re-basa esta comprobación, y en un margen cómodo el aprobado a secas no
       dice cuánto queda. 1,0 es el borde del cuadro. */
    console.log(
      `      margen: ${framing.maxAbs.toFixed(3)} de 1,000 — el vértice más exterior es «${framing.peor?.pieza}»`
    );
  }
  await page.click('[data-view="assembled"]');

  // ── Keyboard focus is reachable ──
  await page.keyboard.press('Tab');
  const focused = await page.evaluate(() => document.activeElement?.textContent?.trim().slice(0, 30));
  check('keyboard focus reaches a control', Boolean(focused) && focused !== 'body', `focus on "${focused}"`);

  // ── No horizontal overflow ──
  const overflow = await page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    clientW: document.documentElement.clientWidth,
  }));
  check('no horizontal overflow', overflow.scrollW <= overflow.clientW + 1, JSON.stringify(overflow));

  // ── Screenshots ──
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, 'desktop-hero.png') });
  await page.locator('#seccion').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(OUT, 'desktop-documentation.png') });

  // ── Mobile ──
  if (process.env.RAINLAB_DESKTOP_ONLY !== '1') {
  const mob = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const mobErrors = [];
  mob.on('console', (m) => {
    if (m.type() === 'error') mobErrors.push(m.text());
  });
  mob.on('pageerror', (e) => mobErrors.push('pageerror: ' + e.message));
  await mob.goto(URL, { waitUntil: 'networkidle' });
  await mob.waitForFunction(() => window.__rainlabExplorer && window.__rainlabExplorer.ready, null, {
    timeout: 45000,
  });
  const mobOverflow = await mob.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    clientW: document.documentElement.clientWidth,
  }));
  check('mobile: no horizontal overflow', mobOverflow.scrollW <= mobOverflow.clientW + 1, JSON.stringify(mobOverflow));
  check('mobile: no console errors', mobErrors.length === 0, mobErrors.join(' | '));
  await mob.screenshot({ path: path.join(OUT, 'mobile-hero.png') });
  await mob.locator('#seccion').scrollIntoViewIfNeeded();
  await mob.waitForTimeout(1200);
  await mob.screenshot({ path: path.join(OUT, 'mobile-documentation.png') });
  }

  // ── Ficha técnica ──
  const sheet = await browser.newPage({ viewport: { width: 1100, height: 1000 } });
  const sheetErrors = [];
  sheet.on('pageerror', (e) => sheetErrors.push(e.message));
  await sheet.goto(`${BASE}${PATHNAME}ficha.html`, { waitUntil: 'networkidle' });
  check('ficha: sizes table filled', (await sheet.locator('#sheet-sizes tr').count()) === 3);
  check('ficha: layers table filled', (await sheet.locator('#sheet-layers tr').count()) === 6);
  check('ficha: status table filled', (await sheet.locator('#sheet-status tr').count()) === 8);
  check('ficha: no page errors', sheetErrors.length === 0, sheetErrors.join(' | '));
  await sheet.screenshot({ path: path.join(OUT, 'ficha.png'), fullPage: true });

  check('no console errors on desktop', results.errors.length === 0, results.errors.join(' | '));
  check('no failed requests', results.failedRequests.length === 0, results.failedRequests.join(' | '));

  await browser.close();
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 2));
  const failures = Object.entries(results.checks).filter(([, v]) => v !== true);
  console.log(`\n${failures.length === 0 ? 'ALL CHECKS PASSED' : failures.length + ' FAILURE(S)'}`);
  process.exit(failures.length === 0 ? 0 : 1);
})().catch((err) => {
  console.error('HARNESS ERROR:', err);
  process.exit(2);
});

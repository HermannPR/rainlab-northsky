// Rendimiento del visor de bioretention: triángulos, draw calls y coste por
// frame, por variante.
//
// Importa que corra sobre la GPU REAL. Chromium headless cae en SwiftShader
// (rasterizado por software, ~5 fps con esta escena) y sus números no dicen
// nada del usuario; con los flags de abajo engancha la GPU por D3D11 y el
// renderer detectado se guarda en el JSON para que la medición se documente
// sola. Se comprueba el coste de dos formas: la cadencia de rAF, que está
// limitada por vsync y por tanto puede empatar a 60, y un bucle corto de
// render() sin vsync, que es el que de verdad separa 33k de 74k triángulos.
//
//   node perf-bioretention.cjs                    (requiere servidor en 4173)
//   RAINLAB_LABEL=despues node perf-bioretention.cjs
const { chromium } = require('@playwright/test');
const fs = require('fs');

const URL = (process.env.RAINLAB_URL || 'http://127.0.0.1:4173') + (process.env.RAINLAB_PATH || '/bioretention/');
const LABEL = process.env.RAINLAB_LABEL || 'perf';
const OUT = '../reports/perf-bioretention-' + LABEL + '.json';

// Cadencia de rAF durante `ms`. Devuelve el histograma en ms por frame.
async function cadence(page, ms) {
  return page.evaluate(
    (ms) =>
      new Promise((res) => {
        const deltas = [];
        let last = performance.now();
        const t0 = last;
        function tick(now) {
          deltas.push(now - last);
          last = now;
          if (performance.now() - t0 < ms) requestAnimationFrame(tick);
          else res(deltas);
        }
        requestAnimationFrame(tick);
      }),
    ms,
  );
}

function stats(deltas) {
  const ds = deltas.filter((d) => d > 0).sort((a, b) => a - b);
  const sum = ds.reduce((a, b) => a + b, 0);
  return {
    frames: ds.length,
    fps: +(1000 / (sum / ds.length)).toFixed(1),
    p50: +ds[Math.floor(ds.length * 0.5)].toFixed(1),
    p95: +ds[Math.floor(ds.length * 0.95)].toFixed(1),
    max: +ds[ds.length - 1].toFixed(1),
    over33ms: ds.filter((d) => d > 33).length,
  };
}

(async () => {
  // Sin estos flags Chromium headless cae en SwiftShader y la medición no vale.
  const browser = await chromium.launch({
    headless: true,
    args: ['--use-angle=d3d11', '--use-gl=angle', '--enable-gpu', '--ignore-gpu-blocklist'],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__rainlabExplorer && window.__rainlabExplorer.ready, {
    timeout: 45000,
  });
  await page.locator('#stage').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);

  const renderer = await page.evaluate(() => {
    const gl = window.__rainlabExplorer.renderer.getContext();
    const d = gl.getExtension('WEBGL_debug_renderer_info');
    return d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  });
  if (/SwiftShader/i.test(renderer))
    console.warn('AVISO: se está midiendo SwiftShader (software), no la GPU real.\n');

  const out = { label: LABEL, url: URL, renderer, variants: {}, errors };
  console.log('renderer:', renderer);

  for (const variant of ['M', 'S', 'L']) {
    await page.click(`[data-model="${variant}"]`);
    await page.waitForFunction((v) => window.__rainlabExplorer.models.has(v), variant, {
      timeout: 45000,
    });
    await page.waitForTimeout(300);

    // Geometría tal como la ve la GPU después de fusionar componentes.
    const geom = await page.evaluate(() => {
      const e = window.__rainlabExplorer;
      e.needsRender = true;
      e.renderer.render(e.scene, e.camera);
      let meshes = 0;
      let triangles = 0;
      let visible = 0;
      e.current.root.traverse((o) => {
        if (!o.isMesh) return;
        meshes++;
        if (o.visible) visible++;
        const g = o.geometry;
        triangles += (g.index ? g.index.count : g.attributes.position.count) / 3;
      });
      // Coste por frame sin vsync: la cadencia de rAF empata a 60 en cuanto la
      // GPU va sobrada, así que no distingue 33k de 74k triángulos. Esto sí.
      const gl = e.renderer.getContext();
      for (let i = 0; i < 20; i++) e.renderer.render(e.scene, e.camera); // calentar
      gl.finish();
      const t0 = performance.now();
      const N = 120;
      for (let i = 0; i < N; i++) e.renderer.render(e.scene, e.camera);
      gl.finish();
      const msPerFrame = +((performance.now() - t0) / N).toFixed(3);

      return {
        meshes,
        visibleMeshes: visible,
        triangles: Math.round(triangles),
        calls: e.renderer.info.render.calls,
        msPerFrame,
        textures: e.renderer.info.memory.textures,
        geometries: e.renderer.info.memory.geometries,
      };
    });

    // Reposo, con el giro automático en marcha.
    const idle = stats(await cadence(page, 3000));

    // Arrastre real: se mueve el puntero mientras se muestrea.
    await page.mouse.move(720, 450);
    await page.mouse.down();
    const dragPromise = cadence(page, 2000);
    for (let i = 1; i <= 24; i++) {
      await page.mouse.move(720 + 150 * Math.sin(i / 7), 450 + 35 * Math.sin(i / 5));
      await page.waitForTimeout(80);
    }
    await page.mouse.up();
    const drag = stats(await dragPromise);

    out.variants[variant] = { geom, idle, drag };
    console.log(
      `  ${variant}: ${geom.triangles} triángulos · ${geom.meshes} mallas · ${geom.calls} draw calls · ` +
        `${geom.msPerFrame} ms/frame sin vsync · reposo ${idle.fps} fps · arrastre ${drag.fps} fps`,
    );
  }

  fs.mkdirSync('../reports', { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log('\n' + OUT);
  if (errors.length) console.log('errores de página:', errors.join(' | '));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

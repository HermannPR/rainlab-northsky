// Set de 15 capturas para ronda de feedback (enviar a ChatGPT y documentar respuestas en brain).
// Uso: node screenshots.cjs [subcarpeta] -> rainlab-northsky/reports/screenshots/<subcarpeta>/*.png
//   (sin argumento: se escribe en la raíz de reports/screenshots/)
// Requiere el servidor en 127.0.0.1:4173 (npm run dev / python -m http.server 4173 -d .) y el check-viewer.cjs verde.
// VERSIÓN 3 (ronda 2 feedback): 03 = órbita con pulso (verifica que el resalte queda anclado al mover la cámara);
// 07 = antes/después dot→pulso (misma escena que la ronda 1, sin dot); 02/09 incluyen el pulso en planta/northsky.
// VERSIÓN 4 (rondas 10-11): 10-12 = rendes sin texto, nube goteando, nube sola (gotas 2D fuera por decisión
// de Hermann 2026-09-08); 13 = fase "Cómo funciona" (ciclo del agua en bucle sobre el modelo).
// VERSIÓN 5 (ronda r11b polish, review r11): 13 pasó a tres tomas por etapa del ciclo —
// 13-cycle-stage1 / stage3 / stage4 (perlas −37%, opacidades suaves, tramo activo brillante,
// framing con margen sobre el follaje).
// VERSIÓN 6 (ronda r11c, review r11b): tomas "-final" — cámara 3.0→3.3 (sin clipping del
// follaje: ~29 px reales de margen sobre la hoja más alta, medidos por píxel), caída de
// lluvia visible en etapa 1 (arco inicial 0.86→1.08 ≈ 110 px de caída sobre el sustrato),
// inactivo ruta 0.28 / perlas 0.42 (etapa activa se distingue antes).
// VERSIÓN 7 (cierre arquitectónico r12): 14/15/16 = capítulos nuevos 9/10/11 (arch-hero,
// arch-system, arch-impact) con la nube scrolly — mismo patrón que 12-gallery-cloud.
// VERSIÓN 8 (r14): la nube de la galería quedó ELIMINADA (decisión Hermann 2026-09-08; el visor
// ya no expone window.rainlab.scrollyOn) — 12/14/15/16 esperan la imagen del capítulo con
// img.complete y la toma 12-gallery-cloud pasa a llamarse 12-gallery.
const { chromium } = require('@playwright/test');
const fs = require('fs');
(async () => {
  const dir = process.argv[2] || '';
  const base = '../reports/screenshots' + (dir ? '/' + dir.replace(/[^a-z0-9\-_]/gi, '') : '');
  fs.mkdirSync(base, { recursive: true });
  const browser = await chromium.launch({
    headless: true,
    channel: 'chromium',
    args: ['--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.body.dataset.status === 'ready', { timeout: 60000 });
  const shot = async (name, wait = 1200) => {
    await page.waitForFunction(() => !window.rainlab.state.transition);
    await page.waitForTimeout(wait);
    await page.screenshot({ path: `${base}/${name}.png` });
    console.log(name);
  };
  const orbit = async (dx, dy, steps = 12) => {
    // arrastre para orbitar con damping
    const box = await page.locator('#scene').boundingBox();
    const cx = box.x + box.width * 0.55,
      cy = box.y + box.height * 0.45;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    for (let i = 1; i <= steps; i++) {
      await page.mouse.move(cx + dx * (i / steps), cy + dy * (i / steps));
      await page.waitForTimeout(28);
    }
    await page.mouse.up();
  };
  await shot('01-overview', 1600);
  await page.evaluate(() => window.rainlab.select(1));
  await shot('02-plant');
  // 03: pulso anclado al orbitar (bug resuelto: antes el dot DOM se movía raro)
  await page.evaluate(() => window.rainlab.select(5, { instant: true, preview: true }));
  await page.waitForTimeout(300);
  await orbit(260, 120);
  await page.waitForTimeout(900);
  await shot('03-orbit-pulse', 250);
  await page.evaluate(() => window.rainlab.select(3));
  await shot('04-tank');
  await page.evaluate(() => window.rainlab.select(5));
  await shot('05-ec5-ghost');
  await page.evaluate(() => window.rainlab.select(6));
  await shot('06-pls-ghost');
  // 07: misma escena que la ronda 1 (07-part-focus) pero con pulso en vez de dot
  await page.evaluate(() =>
    window.rainlab.select(4, {
      part: [
        'Bomba de impulsión',
        'Impulsa el agua a través del filtro y la válvula normalmente cerrada hacia el anillo de goteo.',
      ],
    }),
  );
  await shot('07-pulse-pump');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !window.rainlab.state.transition);
  await page.locator('#nav-toggle').hover();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${base}/08-menu-open.png` });
  console.log('08-menu-open');
  await page.mouse.move(1200, 900);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.rainlab.select(1));
  await shot('09-mobile-plant');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.evaluate(() => {
    window.rainlab.select(0);
    document.getElementById('documentation').scrollIntoView();
  });
  await page.waitForFunction(() => !window.rainlab.state.transition);
  await page.waitForTimeout(1600);
  await page.screenshot({ path: `${base}/10-gallery.png` });
  console.log('10-gallery');
  // 11: reboasderos con lluvia (nube + gotas sobre el módulo): se espera para que las gotas estén a media caída
  await page.evaluate(() => {
    window.rainlab.select(7);
    document.getElementById('viewer').scrollIntoView();
  });
  await shot('11-overflow-rain', 2600);
  // 12: galería con scrollytelling — la nube en la esquina del image panel, lado del texto
  // (las gotas 2D se quitaron por decisión de Hermann 2026-09-08: posible lag sobre las imágenes)
  await page.evaluate(() => {
    window.rainlab.select(0);
    const articles = document.querySelectorAll('.chapter');
    articles[6].scrollIntoView({ block: 'center' });
  });
  await page.waitForFunction(
    () => document.querySelectorAll('.chapter')[6].querySelector('img').complete,
    { timeout: 10000 },
  );
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `${base}/12-gallery.png` });
  console.log('12-gallery');
  // 13: fase "Cómo funciona" — tres instantes del bucle (etapa 4 → 1 → 3 de la siguiente
  // vuelta; se espera por el subtítulo de etapa para capturar la etapa justa con la cámara
  // ya asentada — el bucle ~16 s).
  await page.evaluate(() => {
    window.rainlab.select(0);
    document.getElementById('viewer').scrollIntoView();
  });
  await page.waitForFunction(() => !window.rainlab.state.transition);
  await page.evaluate(() => window.rainlab.select(9));
  await page.waitForFunction(
    () => document.getElementById('phase-note').textContent.includes('4 · La bomba'),
    null,
    { timeout: 25000 },
  );
  await shot('13-cycle-stage4-final', 300);
  await page.waitForFunction(
    () => document.getElementById('phase-note').textContent.includes('1 · Lluvia'),
    null,
    { timeout: 25000 },
  );
  await shot('13-cycle-stage1-final', 300);
  await page.waitForFunction(
    () => document.getElementById('phase-note').textContent.includes('3 · Se almacena'),
    null,
    { timeout: 25000 },
  );
  await shot('13-cycle-stage3-final', 300);
  // 14/15/16: cierre arquitectónico — capítulos nuevos 9, 10 y 11 de la galería
  // (nube scrolly ELIMINADA en r14 → solo se espera la imagen del capítulo).
  for (const [idx, name] of [
    [9, '14-arch-hero'],
    [10, '15-arch-system'],
    [11, '16-arch-impact'],
  ]) {
    await page.evaluate((i) => {
      window.rainlab.select(0);
      document.querySelectorAll('.chapter')[i].scrollIntoView({ block: 'center' });
    }, idx);
    await page.waitForFunction(
      (i) => document.querySelectorAll('.chapter')[i].querySelector('img').complete,
      idx,
      { timeout: 10000 },
    );
    await page.waitForTimeout(2200);
    await page.screenshot({ path: `${base}/${name}.png` });
    console.log(name);
  }
  console.log(JSON.stringify({ errors }));
  await browser.close();
  if (errors.length) process.exitCode = 1;
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

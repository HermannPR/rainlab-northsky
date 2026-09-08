const { chromium, firefox } = require('@playwright/test');
const fs = require('fs');
(async () => {
  const engine = process.argv[2] || 'chromium';
  const browser = await (engine === 'firefox' ? firefox : chromium).launch(
    engine === 'firefox'
      ? { headless: true }
      : { headless: true, channel: 'chromium', args: ['--enable-unsafe-swiftshader'] },
  );
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(process.env.RAINLAB_URL || 'http://127.0.0.1:4173/', {
    waitUntil: 'networkidle',
  });
  await page.waitForFunction(() => document.body.dataset.status === 'ready', { timeout: 60000 });
  await page.waitForFunction(() => !window.rainlab.state.transition);
  // Regresión r10b: con la página arriba (viso 3D activo, galería fuera de pantalla) el
  // scrollytelling debe estar APAGADO — el IO reportaba isIntersecting con el rect tocando
  // el borde inferior exacto y la lluvia 2D se dibujaba sobre TODAS las fases del visor.
  if (await page.evaluate(() => !!document.querySelector('.scrolly-canvas')))
    throw Error('Scrollytelling must be OFF while viewer is at top of page');
  const phases = [];
  for (let i = 0; i < 10; i++) {
    await page.evaluate((i) => window.rainlab.select(i), i);
    await page.waitForFunction(() => !window.rainlab.state.transition);
    await page.waitForTimeout(230);
    const state = await page.evaluate(() => window.rainlab.state);
    state.title = await page.locator('#product-title').textContent();
    phases.push(state);
    await page.screenshot({ path: `../reports/web-${state.phase}.png` });
  }
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !window.rainlab.state.transition);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(() => !window.rainlab.state.transition);
  if ((await page.evaluate(() => window.rainlab.state.phase)) !== 'tank')
    throw Error('Rapid arrow navigation failed');
  await page.locator('#nav-toggle').hover();
  await page.waitForTimeout(300);
  await page.locator('#feature-list button').nth(6).click();
  await page.mouse.move(1300, 700);
  await page.waitForFunction(() => !window.rainlab.state.transition);
  if ((await page.evaluate(() => window.rainlab.state.phase)) !== 'pls')
    throw Error('Pinned tab did not persist');
  await page.evaluate(() => window.rainlab.select(3));
  await page.waitForFunction(() => !window.rainlab.state.transition);
  await page.mouse.move(1000, 700);
  await page.mouse.down();
  await page.mouse.move(1200, 680, { steps: 20 });
  await page.mouse.up();
  await page.waitForTimeout(1800);
  if ((await page.evaluate(() => window.rainlab.state.phase)) !== 'tank')
    throw Error('Dragging triggered component selection');
  await page.screenshot({ path: `../reports/web-water-orbit-${engine}.png` });
  await page.mouse.move(400, 950);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForFunction(() => !window.rainlab.state.transition);
  await page.screenshot({ path: '../reports/web-mobile.png' });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  if (overflow) throw Error('Mobile horizontal overflow');
  // Fase ciclo del agua (r11): entra con cycleOn=true y sale restaurando el sistema.
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.evaluate(() => window.rainlab.select(9));
  await page.waitForFunction(() => !window.rainlab.state.transition);
  if ((await page.evaluate(() => window.rainlab.state.phase)) !== 'cycle')
    throw Error('Cycle phase failed');
  if (!(await page.evaluate(() => window.rainlab.cycleOn)))
    throw Error('Cycle animation not visible');
  await page.evaluate(() => window.rainlab.select(0));
  await page.waitForFunction(() => !window.rainlab.state.transition);
  if (await page.evaluate(() => window.rainlab.cycleOn))
    throw Error('Cycle still visible after exit');
  // Galería: ficha de la lámina y scrollytelling (nube + lluvia al lado del texto).
  await page.evaluate(() => document.getElementById('renders').scrollIntoView());
  await page.waitForTimeout(800);
  if (await page.evaluate(() => !!document.querySelector('.scrolly-canvas')))
    throw Error('Discarded gallery cloud still exists');
  const fichaCount = await page.locator('.chapter-spec').count();
  if (fichaCount !== 3) throw Error(`Expected 3 component explanations, got ${fichaCount}`);
  // Cierre arquitectónico (r12) + tamaños S/M/L (r21): 13 capítulos, el impacto lleva 5 verbos.
  const chapterCount = await page.locator('.chapter').count();
  if (chapterCount !== 13) throw Error(`Expected 13 chapters, got ${chapterCount}`);
  const verbCount = await page.locator('.chapter-verbs .verb').count();
  if (verbCount !== 5) throw Error(`Expected 5 verbs in impact chapter, got ${verbCount}`);
  // Stepper de secciones (petición Hermann 2026-09-08): el scroll nunca deja la escena
  // "a medio scroll" — bajar desde el visor lleva a la documentación entera y subir
  // desde allí devuelve al visor completo (la mirilla de scrollRestoration también
  // comprueba que al entrar la página empieza arriba).
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  if (!(await page.evaluate(() => window.scrollY === 0)))
    throw Error('Page did not start at top on entry');
  await page.mouse.move(280, 450);
  const before = await page.evaluate(() => window.rainlab.state);
  await page.mouse.wheel(0, 30);
  await page.waitForFunction(
    () => Math.abs(window.scrollY - document.getElementById('documentation').offsetTop) < 4,
    null,
    { timeout: 6000 },
  );
  // El scroll suave del snap sigue animando cuando el assert se cumple (y≈998 ya pasa);
  // un wheel inmediato en ese instante lo descarta Chromium. Esperar 2 frames estables.
  await page.waitForFunction(
    async () => {
      const y = window.scrollY;
      await new Promise((r) => requestAnimationFrame(r));
      return window.scrollY === y;
    },
    null,
    { timeout: 4000 },
  );
  const after = await page.evaluate(() => window.rainlab.state);
  const distBefore = Math.hypot(...before.camera.map((v, i) => v - before.target[i]));
  const distAfter = Math.hypot(...after.camera.map((v, i) => v - after.target[i]));
  // La rueda no controla la cámara 3D: el cíclico de cámara puede girar, pero ni el
  // encuadre (distancia) ni el target cambian por un wheel.
  if (Math.abs(distBefore - distAfter) > 1e-3) throw Error('Wheel zoomed the 3D camera');
  if (before.target.some((v, i) => Math.abs(v - after.target[i]) > 1e-6))
    throw Error('Wheel moved the camera target');
  await page.waitForTimeout(800);
  await page.mouse.wheel(0, -30);
  await page.waitForFunction(() => window.scrollY <= 4, null, { timeout: 6000 });
  const images = await page
    .locator('.chapter img')
    .evaluateAll((imgs) => imgs.map((i) => ({ src: i.src, complete: i.complete })));
  fs.writeFileSync(
    `../reports/web-check-${engine}.json`,
    JSON.stringify({ errors, phases, mobileOverflow: overflow, images }, null, 2),
  );
  console.log(
    JSON.stringify({
      errors,
      phases: phases.map((p) => ({ id: p.phase, parts: p.selected.length, title: p.title })),
      mobileOverflow: overflow,
    }),
  );
  await browser.close();
  if (errors.length) process.exitCode = 1;
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

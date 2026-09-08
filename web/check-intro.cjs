const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
(async () => {
  const browser = await chromium.launch({
    channel: 'chromium',
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const ready = () => page.waitForFunction(() => document.body.dataset.status === 'ready');
    const state = () => page.evaluate(() => window.rainlab.state);
    // 1) El arco de entrada mueve la cámara y abre el ciclo: no solo se mueve al inicio.
    await page.goto(process.env.RAINLAB_URL || 'http://127.0.0.1:4173/');
    await ready();
    assert((await state()).intro, 'Intro never started');
    const start = (await state()).camera;
    await page.waitForFunction(() => !window.rainlab.state.intro);
    const end = (await state()).camera;
    assert(dist(start, end) > 0.05, 'Intro did not move');
    assert((await state()).orbit, 'Orbit never started after intro');
    // 2) El ciclo sigue girando con el mismo encuadre (mismo target y distancia).
    const o1 = await state();
    await page.waitForTimeout(900);
    const o2 = await state();
    assert(dist(o1.camera, o2.camera) > 0.02, 'Orbit did not keep moving');
    assert(dist(o1.target, o2.target) < 1e-6, 'Orbit moved the target');
    assert(
      Math.abs(dist(o1.camera, o1.target) - dist(o2.camera, o2.target)) < 1e-3,
      'Orbit changed the framing distance',
    );
    // 3) Arrastrar cancela el ciclo (y el arco si seguía).
    await page.reload();
    await ready();
    await page.waitForFunction(() => !window.rainlab.state.intro);
    assert((await state()).orbit, 'Orbit missing after reload');
    await page.mouse.move(1050, 500);
    await page.mouse.down();
    await page.mouse.move(1100, 500, { steps: 5 });
    await page.mouse.up();
    const after = await state();
    assert(!after.intro, 'Drag did not cancel intro');
    assert(!after.orbit, 'Drag did not cancel orbit');
    // 4) "Vista general" re-arma el ciclo (la presentación viva vuelve).
    await page.click('#reset');
    await page.waitForFunction(() => !window.rainlab.state.transition);
    await page.waitForFunction(() => window.rainlab.state.orbit);
    // 5) Reduced motion: sin arco, sin ciclo, cámara estática.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    await ready();
    const r1 = await state();
    assert(!r1.intro, 'Reduced motion animated intro');
    assert(!r1.orbit, 'Reduced motion animated orbit');
    await page.waitForTimeout(900);
    const r2 = await state();
    assert(dist(r1.camera, r2.camera) < 1e-6, 'Reduced motion animated camera');
    console.log(
      'Intro + orbit cycle: movement, framing, drag cancel, reset rearm, reduced motion passed',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

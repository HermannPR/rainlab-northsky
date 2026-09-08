const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({
    channel: 'chromium',
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    await page.goto(process.env.RAINLAB_URL || 'http://127.0.0.1:4173/');
    await page.waitForFunction(() => document.body.dataset.status === 'ready');
    assert(await page.evaluate(() => window.rainlab.state.intro), 'Intro never started');
    const start = await page.evaluate(() => window.rainlab.state.camera);
    await page.waitForFunction(() => !window.rainlab.state.intro);
    const end = await page.evaluate(() => window.rainlab.state.camera);
    assert(Math.hypot(...start.map((v, i) => v - end[i])) > 0.05, 'Intro did not move');
    await page.evaluate(() => window.rainlab.select(0, { instant: true }));
    await page.waitForFunction(() => !window.rainlab.state.transition);
    const reference = await page.evaluate(() => window.rainlab.state.camera);
    assert(
      end.every((v, i) => Math.abs(v - reference[i]) < 0.00001),
      'Intro final framing changed',
    );
    await page.reload();
    await page.waitForFunction(() => document.body.dataset.status === 'ready');
    await page.mouse.move(1050, 500);
    await page.mouse.down();
    await page.mouse.move(1100, 500, { steps: 5 });
    await page.mouse.up();
    assert(!(await page.evaluate(() => window.rainlab.state.intro)), 'Drag did not cancel intro');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    await page.waitForFunction(() => document.body.dataset.status === 'ready');
    assert(!(await page.evaluate(() => window.rainlab.state.intro)), 'Reduced motion animated');
    console.log('Intro: movement, final framing, drag cancellation and reduced motion passed');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

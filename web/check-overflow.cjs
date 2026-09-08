const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({
    headless: true,
    channel: 'chromium',
    args: ['--enable-unsafe-swiftshader'],
  });
  const folder = path.join(__dirname, '../reports/overflow-review');
  fs.mkdirSync(folder, { recursive: true });
  const errors = [],
    results = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(process.env.RAINLAB_URL || 'http://127.0.0.1:4173/', {
      waitUntil: 'networkidle',
    });
    await page.waitForFunction(() => document.body.dataset.status === 'ready', { timeout: 60000 });
    for (const [width, height] of [
      [1440, 1000],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => window.rainlab.select(7));
      await page.waitForFunction(
        () => !window.rainlab.state.transition && !window.rainlab.visualAudit().ghostTransition,
      );
      await page.waitForTimeout(350);
      const state = await page.evaluate(() => window.rainlab.state);
      assert(Math.abs(state.camera[0] - state.target[0]) < 1e-6, 'Camera is not perpendicular (X)');
      assert(Math.abs(state.camera[1] - state.target[1]) < 1e-6, 'Camera is not perpendicular (Y)');
      assert(state.selected.includes('RAINLAB_OVERFLOW_MAIN_STANDPIPE'));
      assert(state.selected.includes('RAINLAB_OVERFLOW_BACKUP_STANDPIPE'));
      const points = await page.evaluate(() => [
        window.rainlab.screenOf(0.3, 0.25, 0),
        window.rainlab.screenOf(-0.32, 0.25, -0.22),
      ]);
      assert(Math.abs(points[0][0] - points[1][0]) > width * 0.12, 'Standpipes overlap');
      for (const [x, y] of points)
        assert(x > 0 && x < width && y > 0 && y < height, 'Standpipe outside viewport');
      assert(await page.evaluate(() => window.rainlab.rainOn), 'Rain not visible in overflow');
      await page.screenshot({ path: path.join(folder, `overflow-${width}.png`) });
      results.push({
        viewport: [width, height],
        camera: state.camera,
        target: state.target,
        standpipes: points,
      });
    }
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.evaluate(() => window.rainlab.select(0));
    await page.waitForTimeout(300);
    assert(!(await page.evaluate(() => window.rainlab.rainOn)), 'Rain visible outside overflow');
    assert.deepEqual(errors, []);
    fs.writeFileSync(
      path.join(folder, 'checks.json'),
      JSON.stringify(
        { url: process.env.RAINLAB_URL || 'http://127.0.0.1:4173/', errors, results },
        null,
        2,
      ),
    );
    console.log(JSON.stringify({ errors, results }));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

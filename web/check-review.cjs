const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch({
    headless: true,
    channel: 'chromium',
    args: ['--enable-unsafe-swiftshader'],
  });
  const results = [],
    errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(process.env.RAINLAB_URL || 'http://127.0.0.1:4173/', {
      waitUntil: 'networkidle',
    });
    await page.waitForFunction(() => document.body.dataset.status === 'ready');
    const settle = () =>
      page.waitForFunction(
        () => !window.rainlab.state.transition && !window.rainlab.visualAudit().ghostTransition,
      );
    await page.evaluate(() => window.rainlab.select(4, { instant: true }));
    await settle();
    const hiddenTime = await page.evaluate(() => window.rainlab.visualAudit().water.time);
    await page.waitForTimeout(120);
    assert.equal(
      await page.evaluate(() => window.rainlab.visualAudit().water.time),
      hiddenTime,
      'Hidden water kept animating',
    );
    await page.evaluate(() => window.rainlab.select(3, { instant: true }));
    await settle();
    await page.waitForFunction(
      (before) => window.rainlab.visualAudit().water.time > before,
      hiddenTime,
    );
    await page.evaluate(() => document.getElementById('documentation').scrollIntoView());
    await page.waitForTimeout(100);
    const offscreenTime = await page.evaluate(() => window.rainlab.visualAudit().water.time);
    await page.waitForTimeout(120);
    assert.equal(
      await page.evaluate(() => window.rainlab.visualAudit().water.time),
      offscreenTime,
      'Offscreen water kept animating',
    );
    await page.evaluate(() => window.scrollTo(0, 0));
    // Hidden destination parts must fade, including interrupted reverse transitions.
    await page.evaluate(() => window.rainlab.select(3, { instant: true }));
    await settle();
    const entryWater = await page.evaluate(() => {
      window.rainlab.select(4);
      return window.rainlab.visualAudit().water.opacity;
    });
    assert.equal(entryWater, 0.65, 'Water disappeared at transition entry');
    await page.waitForFunction(() => {
      const opacity = window.rainlab.visualAudit().water.opacity;
      return opacity > 0.05 && opacity < 0.6;
    });
    const reverse = await page.evaluate(() => {
      const before = window.rainlab.visualAudit().water.opacity;
      window.rainlab.select(3);
      return [before, window.rainlab.visualAudit().water.opacity];
    });
    assert.equal(reverse[0], reverse[1], 'Interrupted water fade jumped');
    await settle();
    assert.equal(await page.evaluate(() => window.rainlab.visualAudit().water.opacity), 0.65);
    for (const [width, height] of [
      [1440, 1000],
      [1920, 1080],
      [1366, 768],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => window.rainlab.select(1));
      await settle();
      const audit = await page.evaluate(() => window.rainlab.visualAudit());
      results.push({ viewport: [width, height], plant: audit.selectedBounds });
      assert(
        audit.selectedBounds.top >= 25,
        `Plant top margin at ${width}: ${audit.selectedBounds.top}`,
      );
      assert(
        audit.selectedBounds.left >= 0 && audit.selectedBounds.right <= width,
        'Plant clipped horizontally',
      );
    }
    await page.setViewportSize({ width: 1440, height: 1000 });
    for (const phase of [0, 5, 6, 4]) {
      await page.evaluate((i) => window.rainlab.select(i), phase);
      await settle();
      const audit = await page.evaluate(() => window.rainlab.visualAudit());
      if (phase) {
        assert(audit.guide.visible && audit.guide.endpoint, 'Guide lost during animated entry');
        assert.equal(audit.guide.color, '9cc47e');
      }
      results.push({ phase, audit });
    }
    await page.evaluate(() => {
      window.rainlab.select(5);
      window.rainlab.select(0, { instant: true });
    });
    await settle();
    await page.waitForTimeout(1100);
    const restored = await page.evaluate(() => window.rainlab.visualAudit());
    assert.equal(restored.guide.visible, false);
    assert.equal(restored.water.opacity, 0.65);
    assert.equal(restored.water.transparent, true);
    assert.equal(restored.water.depthWrite, false);
    await page.evaluate(() => window.rainlab.select(3));
    await settle();
    assert.equal((await page.evaluate(() => window.rainlab.visualAudit())).water.opacity, 0.65);
    const urls = await page.locator('.chapter img').evaluateAll((imgs) => imgs.map((i) => i.src));
    assert.equal(urls.length, 13);
    for (const url of urls) {
      const response = await page.request.get(url);
      assert.equal(response.status(), 200);
    }
    await page.locator('#documentation').scrollIntoViewIfNeeded();
    await page.locator('.chapter img').evaluateAll((imgs) =>
      Promise.all(
        imgs.map((i) => {
          i.loading = 'eager';
          return i.decode();
        }),
      ),
    );
    assert.equal(
      await page
        .locator('.chapter img')
        .evaluateAll((imgs) => imgs.filter((i) => i.naturalWidth > 0).length),
      13,
    );
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => document.body.dataset.status === 'ready');
    await page.evaluate(() => window.rainlab.select(5));
    await settle();
    const before = await page.evaluate(() => window.rainlab.state.pulseIntensity);
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => window.rainlab.state.pulseIntensity), before);
    assert.equal((await page.evaluate(() => window.rainlab.visualAudit())).guide.visible, true);
    assert.deepEqual(errors, []);
    fs.writeFileSync(
      require('node:path').join(__dirname, '../reports/review-r8.json'),
      JSON.stringify(
        { errors, results, allNineImagesDecoded: true, waterRestored: true, reducedMotion: true },
        null,
        2,
      ),
    );
    console.log(JSON.stringify({ passed: true, results }));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

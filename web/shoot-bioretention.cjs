/* Capture the full page and each explorer view for visual review. */
const { chromium } = require('@playwright/test');
const path = require('path');
const BASE = process.env.RAINLAB_URL || 'http://127.0.0.1:4173';
const OUT = path.join(__dirname, '..', 'reports', 'bioretention-web-check');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await page.goto(`${BASE}/bioretention/`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__rainlabExplorer?.ready, null, { timeout: 45000 });

  // Stop the ambient orbit so every capture is a fixed, comparable view.
  await page.evaluate(() => {
    window.__rainlabExplorer.controls.autoRotate = false;
    window.__rainlabExplorer.reset();
  });
  await page.waitForTimeout(900);

  // Each explorer view, in the model's own size.
  for (const view of ['assembled', 'section', 'exploded']) {
    await page.locator('#explorador').scrollIntoViewIfNeeded();
    await page.evaluate((v) => {
      const e = window.__rainlabExplorer;
      e.applyMode(v);
      e.reset();
    }, view);
    await page.waitForTimeout(700);
    await page.locator('#stage').screenshot({ path: path.join(OUT, `view-${view}.png`) });
  }

  // Each size.
  for (const variant of ['S', 'L']) {
    await page.click(`[data-model="${variant}"]`);
    await page.waitForFunction((v) => window.__rainlabExplorer.variant === v, variant, { timeout: 20000 });
    await page.evaluate(() => window.__rainlabExplorer.reset());
    await page.waitForTimeout(800);
    await page.locator('#stage').screenshot({ path: path.join(OUT, `size-${variant}.png`) });
  }
  await page.click('[data-model="M"]');
  await page.waitForFunction(() => window.__rainlabExplorer.variant === 'M', null, { timeout: 20000 });

  // Full page, with reveals forced in so nothing is captured mid-fade.
  await page.evaluate(() => {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'));
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(OUT, 'desktop-full.png'), fullPage: true });

  const mob = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true });
  await mob.goto(`${BASE}/bioretention/`, { waitUntil: 'networkidle' });
  await mob.waitForFunction(() => window.__rainlabExplorer?.ready, null, { timeout: 45000 });
  await mob.evaluate(() => {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'));
    window.__rainlabExplorer.controls.autoRotate = false;
    window.scrollTo(0, 0);
  });
  await mob.waitForTimeout(900);
  await mob.screenshot({ path: path.join(OUT, 'mobile-full.png'), fullPage: true });

  await browser.close();
  console.log('screenshots written to', OUT);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

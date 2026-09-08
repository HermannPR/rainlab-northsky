const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
const fs = require('fs');
(async () => {
  const b = await chromium.launch({ channel: 'chromium', args: ['--enable-unsafe-swiftshader'] });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
    await p.goto(process.env.RAINLAB_URL || 'http://127.0.0.1:4173/');
    await p.waitForFunction(() => document.body.dataset.status === 'ready');
    await p.evaluate(() => window.rainlab.select(7, { instant: true }));
    await p.waitForTimeout(1000);
    const active = await p.evaluate(() => window.rainlab.perf);
    assert(active.calls < 150, 'Overflow draw calls exceed budget');
    await p.evaluate(() => document.getElementById('documentation').scrollIntoView());
    await p.waitForTimeout(300);
    const frame = await p.evaluate(() => window.rainlab.perf.frame);
    await p.waitForTimeout(600);
    const offscreenFrames = (await p.evaluate(() => window.rainlab.perf.frame)) - frame;
    assert.equal(offscreenFrames, 0, 'Offscreen viewer still renders');
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(300);
    assert((await p.evaluate(() => window.rainlab.perf.frame)) > frame, 'Viewer failed to resume');
    fs.writeFileSync(
      '../reports/r20-after.json',
      JSON.stringify({ active, offscreenFrames }, null, 2),
    );
    await p.screenshot({ path: '../reports/screenshots/2026-09-08-r20-perf/rain.png' });
    console.log({ active, offscreenFrames });
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

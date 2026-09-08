// Audit de rendimiento: FPS/frame-time en reposo, fase plant y arrastre + métricas renderer.
// Uso: node perf-audit.cjs  (requiere servidor en 127.0.0.1:4173). Imprime JSON al final.
const { chromium } = require('@playwright/test');
(async () => {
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
  async function sample(ms) {
    // rAF frame deltas + stats + perf info
    return await page
      .evaluate(
        (ms) =>
          new Promise((res) => {
            const deltas = [];
            let last = performance.now(),
              n = 0;
            let stopped = false;
            function tick(now) {
              deltas.push(now - last);
              last = now;
              n++;
              if (performance.now() - t0 < ms) {
                requestAnimationFrame(tick);
              } else if (!stopped) {
                stopped = true;
                res({ frames: n, ms, avg: ms / n, deltas });
              }
            }
            const t0 = performance.now();
            requestAnimationFrame(tick);
          }),
        ms,
      )
      .then(async (r) => {
        const ds = r.deltas.filter((d) => d > 0);
        ds.sort((a, b) => a - b);
        const p95 = ds[Math.floor(ds.length * 0.95)] || 0,
          p50 = ds[Math.floor(ds.length * 0.5)] || 0;
        const dropped = ds.filter((d) => d > 50).length;
        return {
          frames: r.frames,
          ms: r.ms,
          fps: +(1000 / r.avg).toFixed(1),
          p50: +p50.toFixed(1),
          p95: +p95.toFixed(1),
          max: +ds[ds.length - 1].toFixed(1),
          dropped,
          perf: await page.evaluate(() => window.rainlab.perf),
        };
      });
  }
  const out = {};
  await page.waitForTimeout(800);
  out.idleOverview = await sample(4000);
  await page.evaluate(() => window.rainlab.select(1));
  await page.waitForFunction(() => !window.rainlab.state.transition);
  await page.waitForTimeout(300);
  out.idlePlant = await sample(4000);
  // drag orbit 2.5s
  await page.mouse.move(700, 450);
  await page.mouse.down();
  const dragPromise = page.evaluate(() => {
    // sample concurrently with actual pointer movement
    return new Promise((res) => {
      const ds = [];
      let last = performance.now();
      const t0 = performance.now();
      function tick(now) {
        ds.push(now - last);
        last = now;
        if (performance.now() - t0 < 2500) requestAnimationFrame(tick);
        else res(ds);
      }
      requestAnimationFrame(tick);
    });
  });
  for (let i = 1; i <= 30; i++) {
    await page.mouse.move(700 + 160 * Math.sin(i / 8), 450 + 40 * Math.sin(i / 5));
    await page.waitForTimeout(70);
  }
  await page.mouse.up();
  const ds = (await dragPromise).filter((d) => d > 0).sort((a, b) => a - b);
  out.drag = {
    fps: +(1000 / (ds.reduce((a, b) => a + b, 0) / ds.length)).toFixed(1),
    p95: +ds[Math.floor(ds.length * 0.95)].toFixed(1),
    max: +ds[ds.length - 1].toFixed(1),
    dropped: ds.filter((d) => d > 50).length,
    perf: await page.evaluate(() => window.rainlab.perf),
  };
  console.log(
    JSON.stringify({
      measurement:
        'requestAnimationFrame cadence (not rendered FPS); drag includes pointer movement',
      errors,
      audit: out,
    }),
  );
  await browser.close();
  if (errors.length) process.exitCode = 1;
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

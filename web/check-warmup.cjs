// r18 anti-stutter: mide los huecos de frames (rAF) alrededor de cada interacción real
// (clics #next/#prev/#reset, hover de nav → preview, resize) y verifica que el warm-up de
// shaders de boot elimina el estancamiento (~800-1050 ms) del primer frame de las
// transiciones a fases aislantes. --baseline solo reporta (conserva warmup-baseline.json);
// sin flag, los criterios de r18 se aplican y fallan con exit 1.
const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const BASELINE = process.argv.includes('--baseline');
const URL = process.env.RAINLAB_URL || 'http://127.0.0.1:4173/';
const OUTPUT = path.join(
  __dirname,
  '..',
  'reports',
  BASELINE ? 'warmup-baseline.json' : 'warmup.json',
);

(async () => {
  const browser = await chromium.launch({
    channel: 'chromium',
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const consoleErrors = [];
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    // Recorder: timestamp de cada rAF — el estancamiento ocurre DENTRO del frame (compile
    // síncrono en render()), solo el hueco entre rAF lo ve completo. Clicks y mouseenter
    // se registran en captura, ANTES de los handlers del visor.
    await page.addInitScript(() => {
      window.__rf = [];
      window.__initT = performance.now();
      window.__events = [];
      for (const type of ['click', 'mouseenter']) {
        document.addEventListener(
          type,
          (e) => {
            const t = e.target;
            window.__events.push({
              type,
              t: Math.round(performance.now()),
              el: String((t && (t.id || t.className || t.tagName)) || '?').slice(0, 24),
            });
          },
          true,
        );
      }
      const tick = () => {
        window.__rf.push(Math.round(performance.now()));
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });

    // --- Boot: navegación → ready, midiendo readyMs y bootMax (gap máximo de rAF) ---
    await page.goto(URL, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.body.dataset.status === 'ready', null, {
      timeout: 60000,
    });
    const ready = await page.evaluate(() => ({
      now: Math.round(performance.now()),
      initT: window.__initT,
      perf: window.rainlab.perf,
      water: window.rainlab.visualAudit().water,
      phase: window.rainlab.state.phase,
    }));
    await page.waitForTimeout(2000); // los 2 s de bootMax: frames posteriores al ready

    // --- Caminata real sobre el DOM ---
    const walk = [];
    const settle = () =>
      page
        .waitForFunction(
          () => !window.rainlab.state.transition && !window.rainlab.visualAudit().ghostTransition,
          null,
          { timeout: 8000 },
        )
        .catch(() => {});
    const evt = () => page.evaluate(() => window.__events[window.__events.length - 1]);
    const phaseOf = () => page.evaluate(() => window.rainlab.state.phase);
    const doClick = async (sel, label) => {
      await page.click(sel);
      const e = await evt();
      walk.push({ label, t0: e.t, type: 'click', phase: await phaseOf() });
      await settle();
    };

    for (let i = 1; i <= 9; i++) await doClick('#next', `next-${i}`);
    for (let i = 0; i < 9; i++) await doClick('#prev', `prev-${i}`);
    await doClick('#reset', 'reset');

    // Hover de nav (preview a los 220 ms) sobre TODAS las entradas — cubre pump/ec5/pls
    // y el resto de fases; el restore (mouseleave de #navigation) re-selecciona pinned.
    await page.click('#nav-toggle');
    await page.waitForTimeout(250);
    for (let i = 1; i <= 10; i++) {
      const sel = `#feature-list button:nth-child(${i})`;
      await page.hover(sel);
      const enter = await evt();
      // preview se dispara 220 ms tras el mouseenter; el hueco del compile cae en la ventana.
      await page.waitForTimeout(380);
      walk.push({ label: `hover-${i}`, t0: enter.t + 215, type: 'hover', phase: await phaseOf() });
      await settle();
      await page.mouse.move(5, 5);
      const mleave = await page.evaluate(() => Math.round(performance.now()));
      walk.push({ label: `rev-${i}`, t0: mleave, type: 'rev', phase: await phaseOf() });
      await settle();
    }
    await page.click('#nav-toggle'); // cerrar el nav

    // Resize (RO → select(current, {instant, preview}): flip de ghost en móvil/escritorio)
    await page.setViewportSize({ width: 1024, height: 800 });
    const rt0 = await page.evaluate(() => Math.round(performance.now()));
    walk.push({ label: 'resize-1024', t0: rt0, type: 'resize', phase: await phaseOf() });
    await settle();
    await page.setViewportSize({ width: 1440, height: 1000 });
    const rt1 = await page.evaluate(() => Math.round(performance.now()));
    walk.push({ label: 'resize-1440', t0: rt1, type: 'resize', phase: await phaseOf() });
    await settle();

    // --- Estado final: screenshot de las 3 fases aislantes (regresión visual post-warm-up) ---
    const shots = {};
    for (const target of ['pump', 'ec5', 'pls']) {
      for (;;) {
        const st = await page.evaluate(() => window.rainlab.state.phase);
        if (st === target) break;
        await page.click('#next');
        await settle();
      }
      await page.waitForTimeout(1200); // asentar la transición antes de capturar
      const file = path.join(__dirname, '..', 'reports', `warmup-${target}.png`);
      await page.screenshot({ path: file });
      shots[target] = file;
    }

    // --- Cálculo de huecos ---
    const {
      rf,
      events,
      programs = null,
    } = await page.evaluate(() => ({
      rf: window.__rf,
      events: window.__events,
      programs: window.rainlab.perf.programs ?? null,
    }));
    const gaps = rf.slice(1).map((t, i) => t - rf[i]);
    const tReady = ready.now;
    const bootMax = Math.max(
      0,
      ...gaps.filter((_, i) => {
        const start = rf[i];
        return start >= ready.initT && start <= tReady + 2000;
      }),
    );
    const stats = (t0) => {
      const inWin = (lo, hi) =>
        gaps.filter((_, i) => {
          const start = rf[i];
          return start >= t0 - 120 && start <= t0 + hi;
        });
      return {
        first: Math.max(0, ...(t0 === null ? [] : inWin(120, 500))),
        max: Math.max(0, ...(t0 === null ? [] : inWin(120, 1100))),
      };
    };
    const cleanErrors = consoleErrors.filter((m) => !/favicon|404/i.test(m));
    const report = {
      baseline: BASELINE,
      url: URL,
      readyMs: tReady - ready.initT,
      bootMax,
      programsReady: ready.perf.programs ?? null,
      programsAfter: programs,
      waterAtReady: ready.water,
      phaseAtReady: ready.phase,
      consoleErrors: cleanErrors,
      shots,
      events: walk.map((w) => ({
        label: w.label,
        type: w.type,
        phase: w.phase,
        ...stats(w.t0),
      })),
    };
    fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
    fs.writeFileSync(OUTPUT, JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));

    if (BASELINE) {
      const isolating = report.events.filter((e) => ['pump', 'ec5', 'pls'].includes(e.phase));
      const worst = Math.max(...report.events.map((e) => e.first));
      console.log(
        `[baseline] pico first=${worst} ms; ` +
          (isolating.length
            ? `aislantes=${isolating.map((e) => `${e.label}(${e.phase}):${e.first}`).join(' ')}`
            : 'sin eventos aislantes en la caminata'),
      );
      if (isolating.every((e) => e.first < 700) || !isolating.length)
        console.warn(
          '[baseline] AVISO: el harness no reproduce el stall (>700 ms) en esta máquina',
        );
      if (cleanErrors.length) {
        console.warn(`[baseline] errores de consola: ${cleanErrors.join(' | ')}`);
      }
      return;
    }

    assert.strictEqual(report.waterAtReady.opacity, 0.65, 'agua: opacidad no restaurada');
    assert.strictEqual(report.waterAtReady.transparent, true, 'agua: transparent no restaurado');
    assert.strictEqual(report.waterAtReady.depthWrite, false, 'agua: depthWrite no restaurado');
    assert.ok(
      report.programsReady !== null && report.programsReady >= 10,
      `programsReady=${report.programsReady}`,
    );
    assert.ok(report.bootMax <= 8000, `bootMax=${report.bootMax} ms`);
    const bad = report.events.filter((e) => e.first > 250);
    assert.deepStrictEqual(
      bad.map((e) => `${e.label}:${e.first}`),
      [],
      `firstGap > 250 ms en ${bad.length} eventos: ${bad.map((e) => `${e.label}=${e.first}`).join(' ')}`,
    );
    const maxAny = Math.max(...report.events.map((e) => e.max));
    assert.ok(maxAny <= 400, `maxGap=${maxAny} ms > 400`);
    assert.deepStrictEqual(cleanErrors, [], `errores de consola: ${cleanErrors.join(' | ')}`);
    console.log(
      `WARMUP OK — boot ${report.readyMs} ms (pico ${report.bootMax} ms), programsReady=${report.programsReady}, 0 huecos > 250 ms (peor ${Math.max(...report.events.map((e) => e.first))} ms)`,
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

/* Capture individual sections at readable scale for review. */
const { chromium } = require('@playwright/test');
const path = require('path');
const BASE = process.env.RAINLAB_URL || 'http://127.0.0.1:4173';
const OUT = path.join(__dirname, '..', 'reports', 'bioretention-web-check');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${BASE}/bioretention/`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__rainlabExplorer?.ready, null, { timeout: 45000 });
  await page.evaluate(() => {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'));
    window.__rainlabExplorer.controls.autoRotate = false;
  });
  await page.waitForTimeout(600);

  // La ventana sin interfaz no entrega eventos de carga ni de scroll, así que el
  // bucle que arma las secciones no se dispara solo: hay que pedírselo.
  const nudge = () => page.evaluate(() => window.__rainlabNudge && window.__rainlabNudge());

  const shots = [
    ['portada', '#explorador'],
    ['anatomia', '#seccion'],
    ['recorrido', '#recorrido'],
    ['tamanos', '#tamanos'],
    ['modular', '#modular'],
    ['familia', '#familia'],
  ];
  for (const [name, sel] of shots) {
    await page.locator(sel).scrollIntoViewIfNeeded();
    await nudge();
    await page.waitForTimeout(900);
    await page.locator(sel).screenshot({ path: path.join(OUT, `section-${name}.png`) });
  }

  // Cómo se ve la figura a media altura, que es el estado que no se ve en
  // ninguna captura por secciones: el plano todavía sin armar.
  await page.evaluate(() => {
    const el = document.querySelector('[data-scroll-progress]');
    el.style.setProperty('--p', '0.25');
    el.classList.remove('is-settled');
    el.classList.add('is-armed');
  });
  await page.waitForTimeout(200);
  await page.locator('#explosionado').screenshot({ path: path.join(OUT, 'section-explosionado-entrada.png') });

  // The segmented control in each of its three states.
  await page.locator('#tamanos').scrollIntoViewIfNeeded();
  for (const v of ['S', 'L']) {
    await page.click(`.segmented button[data-variant="${v}"]`);
    await page.waitForTimeout(500);
    await page.locator('#tamanos').screenshot({ path: path.join(OUT, `sizes-${v}.png`) });
  }

  await browser.close();
  console.log('detail shots written');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

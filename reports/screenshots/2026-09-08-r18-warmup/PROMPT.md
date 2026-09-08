# Ronda 18 — Pre-carga anti-stutter al cambiar de escena (warm-up de shaders en boot)

**Feedback de Hermann (2026-09-08, después de r17):** "¿Es posible que al entrar a la página haga
un poco de loading con el objetivo de evitar el tiron cuando se hace clic en la siguiente escena?
Carga y se queda atascado y da una peor experiencia. Pensemos la implementación actual y
planifiquemos cómo pre-cargarlo."

## Qué se cambió (solo `web/viewer.js` + cache-bust + probe nuevo)

- **Causa raíz (verificada):** `setGhost(mesh, opacity)` flipea `m.transparent` (+`needsUpdate`)
  en todos los materiales de la escena en cada transición a fases aislantes (pump/ec5/pls). En
  three r180 `opaque` es un **parámetro del programa de shader** (`WebGLPrograms.js:251`, y entra
  en la clave del cache `getProgramCacheKey`) — por tanto el primer frame de la transición
  **compilaba variantes nuevas** y se estancaba. Medido: **1358 ms** en la fase pump (baseline,
  máquina con SwiftShader de CI).
- **Solución:** en `boot()`, con el `#loading` encima (`addNavigation()` → `warmupShaders()` →
  `select(0,{instant})` → render de calentamiento), `warmupShaders()` replica el estado ghost
  (`setGhost(mesh,0.16)`, `root.visible=false` para no flashear el modelo), compila con
  `renderer.compileAsync(scene,camera)` (race de 3.5 s; sin la extensión paralela el coste ya
  quedó pagado de forma síncrona) y `select(0)` **restaura** el estado opaco exacto. Un render
  posterior con la cámara alineada a la vista general deja compilados opacos, depth de sombras y
  texturas. `reduced-motion`, `location.hash` y el resto del flujo no se tocan.

## Qué se espera ver (validación)

1. **01–16: composición idéntica a las rondas anteriores** (la pre-carga NO cambia el aspecto;
   el set vuelve a mostrar visor congelado, agua v2, invitación del botón →, galería y
   arquitectónicos r12). Diferencia permitida: solo instantes de animación (órbita/lluvia/ciclo).
2. **`03-orbit-pulse` / `05-ec5-ghost` / `06-pls-ghost` / `07-pulse-pump`:** el ghost y el pulso
   siguen funcionando tras el warm-up (la restauración en `select(0)` es exacta).
3. **`11-overflow-rain` y `13-cycle-*`:** lluvia y ciclo intactos (sus programas también se
   compilan en boot ahora).
4. **Capturas de medición** en `../warmup-{pump,ec5,pls}.png` + `reports/warmup.json`: esperado
   `firstGap ≤ 250 ms` en todos los eventos (baseline: 1358 ms en pump).

## Criterios de aceptación

- `npm run test:warmup` (probe de huecos de rAF sobre toda la caminata de fases) → **0 huecos
  > 250 ms**, `programsReady ≥ 10`, agua restaurada (0.65/true/false) al `ready`.
- `npm test` → **4/4** (viewer, review, overflow, intro) sin cambios.
- Boot: `readyMs` ≈ mismo que antes (el coste se paga bajo el loader; GPU real ~30–150 ms).
- 0 errores de consola/shader.

## También en el repo

- `web/check-warmup.cjs` — probe nuevo de frame-gaps (rAF recorder + caminata DOM real:
  `#next` ×9, `#prev` ×9, `#reset`, 10 hovers de nav, 2 resizes) + `npm run test:warmup`.
- Baseline guardado: `reports/warmup-baseline.json` (r17) vs `reports/warmup.json` (r18).

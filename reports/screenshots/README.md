# Sets de capturas por versión — documentación de incrementos

Cada ronda de feedback genera un set de 13 capturas + un `PROMPT.md` de revisión. **Desde la ronda 7 los sets SÍ se versionan en git** (decisión de Hermann, 2026-09-07) para ver los incrementos del desarrollo; antes eran local-temporales (sin subir). Cada set archivado conserva su propio `PROMPT.md`. (El `PROMPT.md` de la raíz es el residual de ronda 7, que quedó sin mover cuando los sets pasaron a carpeta propia.)

- **Actual (raíz de esta carpeta): el set más reciente en `reports/screenshots/` + su `PROMPT.md`.** Tras cada ronda de feedback se mueve a `archive/<fecha>-r<N>-<versión>/` antes de generar el siguiente.

## Histórico

| Carpeta | Fecha | Commit(s) | Qué incluye |
|---|---|---|---|
| `archive/2026-09-07-r5-pulso/` | 2026-09-07 | `e2bf05d` | Set ronda-2 feedback: fondo carbón + fixes ronda-1 (cámara plant, zona texto 8%, leader lines, nav 1 fila, agua .36, overview reframe) + pulso ámbar en piezas aisladas (pump/ec5/pls/drain/tank/overflow/electronics). Aún con `07-part-focus` (premisa del dot) y SIN pulso en planta. |
| `archive/2026-09-07-r6-pulso-plant/` | 2026-09-07 | `e2bf05d` + fix local | Set para feedback ronda-3 (respondido): pulso ámbar también en Northsky y sustrato (177 piezas STEM/TWIG/MEDIA); `07-part-focus` → `07-pulse-pump`; NUEVA `03-orbit-pulse` (resalte anclado al orbitar); NUEVA `09-mobile-plant`. Incluye su `PROMPT.md` de ronda. |
| `2026-09-07-r7-pulido/` | 2026-09-07 | `b0b6888` | Set de PULIDO (feedback ChatGPT ronda-2): planta completa (1843 piezas, hojas/arándanos incl.) con emisión sutil .14; agua azul conservada (ámbar solo sutil); línea líder #9CC47E 2px + punto origen; ghost texto 5%; ec5 fitScale 1.15; menú labels cortos + activo #9CC47E; móvil gap reducido; galería botón verde + contraste + espacios. |
| `2026-09-07-r8-connectors/` | 2026-09-07 | `be53d0a` | Set para feedback ronda-3 (parte 2, Codex): corrección de cámaras/encuadres de planta y despieces, guías de ubicación 1.5 px persistentes, agua restaurada tras transiciones, 9 imágenes decodificadas. Auditado en `../code-review-r8.md`. |
| `archive/2026-09-07-r10-lluvia/` | 2026-09-07/08 | ronda 10 (re-shot r10b + polish r10c) | Set de 12 capturas: lluvia en rebosaderos (`11-overflow-rain`, nube 3D + gotas, 2 draw calls, SOLO fase overflow) + `12-gallery-rain` (scrollytelling: nube y gotas ancladas al image panel del capítulo activo, zona segura de texto, con transiciones al cambiar de capítulo). Los 9 masters se re-renderizaron **sin texto** (hud, tablas, cotas y "DEMO — datos sintéticos" fuera de los renders; las cifras viven en la web); los capítulos de alzado e instrumentación llevan la "Ficha de la lámina". **Re-shot r10b**: el feedback detectó la lluvia 2D colándose al visor (el IntersectionObserver daba isIntersecting con el rect tocando el borde exacto del viewport) — corregido con rootMargin -90 px + verificación de rect en tick + assert de regresión en `check-viewer.cjs`; la 2D pasó de "capa flotante" a ancla por capítulo (nube en la esquina del image panel hacia el texto; gotas confinadas al rect de la imagen; fade out/in en cambios de capítulo) y la nube 3D se pulió (−20%, gris frío, 90 gotas). **r10c (polish final, sistema congelado)**: nube galería −10% escala/alphas 0.65–0.68/inset 26–52 px; gotas galería −15%; lluvia 3D con longitud ±25%, brillo ±20% (vertexColors) y deriva mínima por gota; nube 3D opacity .72. **Veredicto del revisor (2026-09-08): APROBADO (PASS 01–12) → RAIN / CLOUD SYSTEM: LOCKED** — siguiente bloque según el revisor: vista "Cómo funciona" (ciclo del agua animado sobre el modelo) + interacción directa con componentes, ver `NEXT_STEPS.md` §5. |
| `2026-09-08-r11-ciclo/` | 2026-09-08 | ronda 11 | Set de 13 capturas. Nueva fase **"Cómo funciona"** (10/10): el ciclo del agua en bucle sobre el modelo completo con esquema técnico (línea teal + 48 perlas; la ruta se ve a través del módulo a propósito) — lluvia → sustrato → drenaje → depósito → bomba → goteo, nivel de agua dinámico y subtítulo de etapa (`13-cycle-water`). **Gotas 2D de la galería fuera** (decisión de Hermann 2026-09-08 por posible lag): el scrollytelling dibuja solo la nube (`12-gallery-cloud`). El rain 3D de rebosaderos NO se tocó (congelado en r10c); `cycle` = 2 draw calls extra solo en su fase, asserts de entrada/salida (`cycleOn`) en `check-viewer.cjs`. |

## Correspondencia ronda-feedback ↔ set

- **Feedback ronda-1** (aplicado en `981cf10` + ronda-5) respondía al set `archive/2026-09-07-r5-pulso/`.
- **Feedback ronda-2** (aplicado en esta ronda 7, "pulido") respondía al set `archive/2026-09-07-r6-pulso-plant/`.
- **Feedback ronda-3 (en curso)**: responde al set `2026-09-07-r7-pulido/` — este set busca confirmar: (a) planta completa sin corte + hojas/arándanos conservando color, (b) agua azul, (c) línea verde + punto origen sin confusión con el ámbar, (d) menú 1 línea sin etiquetas partidas, (e) móvil con hueco reducido, (f) galería con botón verde. La corrección del despliegue de ese feedback es `be53d0a` (r8).
- **Ronda 10 (este set)**: sin prompt de feedback aún — es el set que se envía a la siguiente ronda de revisión. Responde a dos peticiones directas de Hermann: lluvia en rebosaderos y texto ilegible en la galería + scrollytelling.

## Cómo generar un set nuevo

1. `cd web && node screenshots.cjs <nueva-carpeta>` (requiere servidor en 4173 y `check-viewer.cjs` verde).
2. Escribir el `PROMPT.md` nuevo en la raíz (plantilla: cambios, qué se espera ver por imagen, ideas de diseño, resultados esperados).
3. Mover el set anterior (con su PROMPT.md) a `archive/`.
4. Actualizar esta tabla y el `.gitignore` (ya NO ignora esta carpeta).

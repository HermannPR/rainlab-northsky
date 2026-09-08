# Sets de capturas por versión — documentación de incrementos

Cada ronda de feedback genera un set de 10 capturas + un `PROMPT.md` de revisión. **Desde la ronda 7 los sets SÍ se versionan en git** (decisión de Hermann, 2026-09-07) para ver los incrementos del desarrollo; antes eran local-temporales (sin subir). Cada set archivado conserva su propio `PROMPT.md`.

- **Actual (raíz de esta carpeta): el set más reciente en `reports/screenshots/` + su `PROMPT.md`.** Tras cada ronda de feedback se mueve a `archive/<fecha>-r<N>-<versión>/` antes de generar el siguiente.

## Histórico

| Carpeta | Fecha | Commit(s) | Qué incluye |
|---|---|---|---|
| `archive/2026-09-07-r5-pulso/` | 2026-09-07 | `e2bf05d` | Set ronda-2 feedback: fondo carbón + fixes ronda-1 (cámara plant, zona texto 8%, leader lines, nav 1 fila, agua .36, overview reframe) + pulso ámbar en piezas aisladas (pump/ec5/pls/drain/tank/overflow/electronics). Aún con `07-part-focus` (premisa del dot) y SIN pulso en planta. |
| `archive/2026-09-07-r6-pulso-plant/` | 2026-09-07 | `e2bf05d` + fix local | Set para feedback ronda-3 (respondido): pulso ámbar también en Northsky y sustrato (177 piezas STEM/TWIG/MEDIA); `07-part-focus` → `07-pulse-pump`; NUEVA `03-orbit-pulse` (resalte anclado al orbitar); NUEVA `09-mobile-plant`. Incluye su `PROMPT.md` de ronda. |
| `2026-09-07-r7-pulido/` | 2026-09-07 | parcial (pendiente commit) | Set de PULIDO: planta completa (1843 piezas, hojas/arándanos incl.) con emisión sutil .14; agua azul conservada (ámbar solo sutil); línea líder #9CC47E 2px + punto origen; ghost texto 5%; ec5 fitScale 1.15; menú labels cortos + activo #9CC47E; móvil gap reducido; galería botón verde + contraste + espacios. |

## Correspondencia ronda-feedback ↔ set

- **Feedback ronda-1** (aplicado en `981cf10` + ronda-5) respondía al set `archive/2026-09-07-r5-pulso/`.
- **Feedback ronda-2** (aplicado en esta ronda 7, "pulido") respondía al set `archive/2026-09-07-r6-pulso-plant/`.
- **Feedback ronda-3 (en curso)**: responde al set `2026-09-07-r7-pulido/` — este set busca confirmar: (a) planta completa sin corte + hojas/arándanos conservando color, (b) agua azul, (c) línea verde + punto origen sin confusión con el ámbar, (d) menú 1 línea sin etiquetas partidas, (e) móvil con hueco reducido, (f) galería con botón verde.

## Cómo generar un set nuevo

1. `cd web && node screenshots.cjs <nueva-carpeta>` (requiere servidor en 4173 y `check-viewer.cjs` verde).
2. Escribir el `PROMPT.md` nuevo en la raíz (plantilla: cambios, qué se espera ver por imagen, ideas de diseño, resultados esperados).
3. Mover el set anterior (con su PROMPT.md) a `archive/`.
4. Actualizar esta tabla y el `.gitignore` (ya NO ignora esta carpeta).

## Ronda 8

Set actual: `2026-09-07-r8-connectors/` (con PROMPT propio). Responde al feedback ronda 3 sobre r7. R7 permanece intacta como comparación. Corrige planta, guías y errores de transiciones/materiales; ver `../code-review-r8.md`.

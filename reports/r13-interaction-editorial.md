# R13 — interacción y lectura

Petición de Hermann después del despliegue r12: salida magnética del visor, rueda para página y arrastre para 3D, fichas legibles y tipografía editorial.

- OrbitControls sin zoom; rueda sobre canvas desplaza a documentación desde el primer gesto. El bloqueo temporal absorbe inercia para evitar quedar a medias. El resto de la página conserva desplazamiento libre.
- Gesto táctil vertical nativo mediante pan-y; arrastre horizontal permite girar. PageDown/Space/flechas cruzan el límite; se respetan controles enfocados y movimiento reducido.
- Manrope variable autoalojada con licencia OFL, solo documentación/footer. Lectura 15–16 px, datos 14 px; fichas abiertas con divisores, sin panel denso.
- Renders heredados r12 ya no contienen texto. Añadida explicación HTML de tapas, cassette, bomba y sonda junto al despiece limpio. No se regeneran modelos ni renders.
- Capturas desktop/móvil: reports/screenshots/2026-09-08-r13-editorial. Fuente cargada y sin overflow. Gesto táctil CDP sobre canvas llega exactamente a y=844, inicio documental.

## Cámara inicial y fondo aprobados por el usuario
Arco de 12° durante 3 s una sola vez al abrir, terminando en el encuadre aprobado. Se cancela con arrastre, rueda, cambio de fase o resize; desactivado con movimiento reducido y entrada directa a documentación. Fondo azul tinta con cuadrícula CSS tenue, sin geometría añadida. Suelo/fog armonizados con el fondo.

## Diseño siguiente
Priorizar realismo de los renders de contexto y detalles constructivos, conservando la dualidad visor oscuro/documentación clara. Evitar añadir más efectos de scroll antes de evaluar esta interacción.

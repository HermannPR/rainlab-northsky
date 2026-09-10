# RainLab: próximos pasos para cerrar la presentación

> **ESTADO · SUPERADO** — 2026-09-08 · No usar como instrucciones.
> Era la lista de pendientes de **Northsky**, y esos pendientes ya se ejecutaron (visor con
> three.js vendorizado, instancias, parada del visor fuera de pantalla). El handoff vigente es
> `HANDOFF_ASTRA_BIORETENTION_REVIEW.md` (2026-09-10).

Objetivo: una presentación de diseño de producto convincente, fluida y lista para compartir. El concepto sigue siendo un prototipo digital; el acabado visual no sustituye ingeniería ni validación física.

## 1. Cerrar la calidad del modelo

Primero: bomba con detalles funcionales proporcionados, raíces menos esquemáticas y acabados consistentes en sensores, geotextil y grava. Mantener las dimensiones documentadas y marcar las envolventes provisionales. Revisar cada vista de corte para asegurar que el recorrido que explica se ve completo.

Aceptación: sin intersecciones involuntarias en los nueve encuadres aprobados; origen y relación de cada pieza legibles; mismas capas y colores en Blender, GLB y renders. Guardar/reabrir Blender y registrar comprobaciones dimensionales de la revisión 320 mm + 30 mm.

## 2. Hacer que el visor se sienta terminado

Optimizar hojas y piezas repetidas con instancias; conservar nombres y grupos que necesita la interacción. Revisar transparencia y despiece antes de fusionar geometría. Limitar el coste del pulso y detenerlo cuando el visor no esté en pantalla. Empaquetar Three.js localmente para evitar depender de un CDN externo.

Medir en la Radeon del equipo y un móvil real: objetivo 50–60 FPS durante interacción en el equipo objetivo, sin prometerlo antes de medir. Revisar carga inicial en una conexión móvil, tamaño de assets, contraste, teclado y reducción de movimiento. Añadir una imagen de respaldo útil si WebGL falla.

## 3. Elevar la presentación editorial

Pulir dos imágenes protagonistas: hotel y plaza con luz, materiales y escala arquitectónica coherentes. Mantener el módulo como protagonista. Preparar una lámina con vista exterior, corte, dos cotas clave y esquema modular; vídeo corto de 15–20 s que recorra conjunto → interior → aplicaciones. Mantener la identidad oscura del visor y clara de la documentación.

Aceptación: renders legibles a pantalla completa y en miniatura; tipografía y márgenes consistentes; imágenes de galería generadas automáticamente desde los masters para evitar versiones distintas.

Progreso ronda 10: los renders van **sin texto** (las cifras viven en la web); los capítulos de alzado e instrumentación llevan una **ficha de la lámina** HTML y la galería tiene **scrollytelling** de nube + lluvia que sigue el lado del texto al hacer scroll. **Nota 2026-09-08: "hotel/plaza por pulir" queda absorbido por el cierre arquitectónico (§5, visor congelado tras el veredicto r11c)** — los casos de aplicación se convierten en la fase "dónde vive", con renders nuevos fuera del visor. Pendiente: vídeo corto y lámina PDF (ver §5).

## 4. Cerrar publicación y entrega

Verificar la URL pública con navegación, GLB, logo y nueve imágenes. Después: dominio propio, metadatos para compartir, favicon, página de error y revisión de accesibilidad. Automatizar pruebas y previews al integrar cambios. Versionar fuentes y conservar los masters .blend/4K en un respaldo separado con versión identificable.

Entrega: URL pública, fuente editable, parámetros de revisión, nueve renders, lámina PDF, vídeo y breve guía de uso. Congelar una versión v1 de presentación antes de seguir sumando funciones.

## 5. Recomendación del revisor tras r10c (sistema lluvia/nube CONGELADO)

El revisor aprobó r10c (PASS 01–12) y pidió congelar lluvia/nube — "una nueva iteración tiene más probabilidades de empeorarlo que de mejorarlo". El mayor salto de calidad ahora es que el usuario **entienda el ciclo completo del agua** y **explore el producto directamente**:

1. **Vista "Cómo funciona"**: animación del recorrido del agua sobre el modelo — lluvia → sustrato → drenaje → depósito → bomba → goteo.
2. **Interacción directa con componentes**: hover/click EC-5, OTT PLS, bomba, rebosaderos, electrónica — que el propio modelo sea la navegación (el lenguaje semántico ya está: pieza → ámbar, tubería/cable → oscuro, guía → verde).
3. **Transiciones cinematográficas cortas entre fases**: cámara orbitando el mismo producto, no simple cambio de estado.
4. **Storytelling de la sección inferior**: alternar layouts; las 9 láminas como capítulos reales, no solo galería.
5. **Cierre de la página**: aplicación arquitectónica / contexto real — una imagen final fuerte que deje claro para qué sirve RainLab.

El 1 es la prioridad del revisor y el que mejor cierra la narrativa del producto; el 3 y el 4 son más baratos que el 1 e impactan al conjunto.

**Progreso ronda 11 (2026-09-08):** el ítem 1 está IMPLEMENTADO y en revisión — nueva fase **"Cómo funciona"** (10/10, id `cycle`): el ciclo del agua en bucle sobre el modelo completo (línea teal + 48 perlas, esquema técnico que atraviesa el módulo a propósito; nivel de agua dinámico; subtítulo de etapa "1 · Lluvia" → "4 · La bomba riega por goteo"; estática con reduced-motion; clicar una pieza salta a su fase — semilla del ítem 2). **Bonus por decisión de Hermann**: gotas 2D del scrollytelling fuera (posible lag; la nube queda anclada al capítulo activo).

**Review r11 (2026-09-08) y polish r11b:** el revisor pasó 01–12 (los congela todos: rain/cloud, gallery cloud, sin gotas, navegación, ghost/focus, móvil, cámaras — "no tocar salvo regresión real") y pidió un pase visual sobre 13 antes de congelar. Aplicado en r11b (set `2026-09-08-r11b-ciclo-polish/`, 15 capturas): perlas −37% (0.0075 m) y opacidad 0.6 con escala ±10% fija; línea de ruta opacity 0.28 con **intensidad por vértice** — el tramo de la etapa activa al 100% (inactivo 35%, perlas 55%), la etapa se lee sin texto; entrada del agua más luminosa en etapa 1; cámara +7% (2.8→3.0, follaje completo con ~20–30 px de margen); espaciado orgánico ±0.008 + velocidad ±5% por perla (flujo, no nodos).

**Review r11b → r11c (2026-09-08, set `2026-09-08-r11c-cycle-final/`):** el revisor dio el pase con 3 correcciones finales; aplicadas y **validadas por píxel** (la captura final manda sobre el valor teórico): (1) **margen real 20–30 px** sobre la hoja más alta — cámara 3.0→**3.3**, medido 29 px (con 3.2 quedaba 13 px, recortado); (2) **etapa 1 = lluvia** — ruta desde 0.86→**1.08** (≈110 px de caída sobre el sustrato, conectada al punto de infiltración; sin nube nueva, rain/cloud congelado intacto); (3) **diferenciación** — ruta inactiva 0.28 / perlas 0.42 (activa al 100%): la etapa se lee sin texto. **Bonus (Hermann 2026-09-08)**: stepper de secciones en el scroll (entrar arriba; bajar → documentación entera; subir → visor entero; nunca medio-scroll; wheel/touch, `scrollRestoration` manual, assert de regresión en `check-viewer.cjs`). Verificado: `npm test` verde (10/10), regresión 01–12 sin cambios estructurales, nivel del depósito h≈78→150→142 mm en stage1/3/4 (coherente).
**Si el revisor valida r11c → CONGELAR TODO EL VISOR** ("Cómo funciona" incluido) y, según su recomendación, **parar el visor principal**: el siguiente salto de valor sería el **cierre arquitectónico de la página** (ítem 5: RainLab en contexto real, "así viviría en un espacio"). La serie en orden (2 interacción → 3 transiciones → 4 storytelling → 5 cierre) queda a discreción de Hermann con esa recomendación del revisor que prioriza el 5. Hilos §1–4 pendientes (modelo, perf, vídeo/lámina, publicación).

### ✔ VEREDICTO r11c — FINAL REVIEW: VIEWER APPROVED (2026-09-08)

**PASS 01–13 → TODO EL VISOR QUEDA CONGELADO** (lockeado como entregable; no tocar salvo bug real): visor 01–09, navegación, responsive móvil, ghost/exploded, lluvia/rebosaderos, galería, "Cómo funciona", partículas/ruta teal, cámaras, modelo 3D técnico. El revisor: "Seguir tocándolo ahora probablemente empeoraría la consistencia" — la etapa 1 es una representación **diagramática** coherente con el lenguaje visual (no una simulación física; no hay que perfeccionar más partículas). 01–12 sin regresiones; la portada/portada como la vista más fuerte del conjunto.

**SIGUIENTE FASE (mayor, fuera del visor): CIERRE ARQUITECTÓNICO / EXPERIENCE CLOSURE** — pasar de "esto es el objeto y así funciona" a "esto es lo que hemos diseñado y así habitaría un espacio arquitectónico real". Narrativa de 6 momentos: (1) qué es → (2) cómo funciona → (3) un módulo como producto terminado → (4) cómo se integra en arquitectura → (5) cómo múltiples módulos forman un sistema → (6) por qué importa (Deroose/Vancouver/reúso de agua). Tres piezas nuevas fuera del visor: **Contexto → Sistema modular → Impacto**. Plan del revisor: transición ("Del objeto al espacio" / "Una infraestructura que también es jardín"), hero arquitectónico real (Vancouver contemporáneo, luz natural, piedra/concreto/madera/vidrio; **módulo en gabinete carbón terminado, nunca el frame técnico expuesto**), progresión 1 módulo → 3 módulos → instalación completa (configuraciones: secuencia lineal, isla modular, atrio/lobby, divisor de terraza, hospitality, oficina/retail), impacto (CAPTA/ALMACENA/MONITOREA/REUTILIZA/ESCALA — sin greenwashing, sin icons genéricos), detalle arquitectónico ("buildable"). Estética: portfolio industrial + presentación de arquitectura + producto paisajístico premium; sin dashboard UI, sin gradients, sin SaaS, sin bloques de texto grandes; imágenes grandes, whitespace, tipografía contenida, una idea fuerte por sección. Regla de oro: **el gabinete carbón terminado es el producto exterior; el visor cutaway es la explicación técnica — no mezclar**.

**Prioridades de trabajo** (el revisor manda "work primarily on the page BELOW the viewer"; primer paso = inspeccionar la página tras el visor, después diseñar narrativa/layout, decidir qué renders nuevos hacen falta, implementar como sección coherente). "¿Qué es" de esta fase: que quien llegue al final de la página entienda **por qué Deroose podría querer construir esto**.

**Progreso ronda 12 (2026-09-08, set `2026-09-08-r12-closure/`, 18 capturas):** primera piedra del ítem 5 IMPLEMENTADA — 3 renders arquitectónicos fuera del visor con pipeline nuevo `scripts/render_architectural.py` (EEVEE; **el .blend master NUNCA se guarda**: abre, construye, renderiza y sale; gabinete carbón terminado SIEMPRE; día natural por escena con luces de estudio ocultas; 4K a taa 32 / 64 en impact) — **arch-hero** (3 módulos, terraza de hotel, vidrio alfa + banco + seto, 45 mm), **arch-system** (5 en línea, atrio con columnas/vidrio/sofito/banco corrido, 42 mm), **arch-impact** (2 módulos + costura 20 mm, muro de madera bokeh, DOF f/2.8). Entran como **3 capítulos nuevos al final de la galería** (tras `plaza`, índices 9–11) con copy editorial; el capítulo impacto lleva el **campo nuevo aditivo `verbs`** (CAPTA·ALMACENA·MONITOREA·REUTILIZA·ESCALA), rejilla 5 columnas → móvil auto-fit. Único otro contacto con el visor: el bloque `verbs` del generador + cache-busts y el doc-heading (texto intencional). Validado: renders finales 4K (quick:false), `npm test` verde (check-review 12 imgs, check-viewer 12 capítulos + 5 verbs, fichas/stepper/scrolly intactos), check-overflow errors:[], **regresión 01–13 sin cambios estructurales** (01/08/12 idénticas; 10 = solo el doc-heading; animación/asentamiento de cámara el resto, 03/04 verificados por diff amplificado). Si el review r12 da PASS → **congelar el cierre** y seguir por hilos §1–4 (entrega: publicación Vercel CLI, perfil de proyecto, vídeo 15–20 s, lámina PDF) — la página queda como producto + propuesta de intervención.

# RainLab Northsky — Revisión ronda 12 — cierre arquitectónico (set 2026-09-08-r12-closure)

> **Veredicto: pendiente — se anexa aquí cuando llegue el review.**
> Este set envía al revisor la **primera piedra del cierre arquitectónico** (NEXT_STEPS §5 ítem 5,
> fase aprobada tras el FINAL REVIEW r11c — "VERDICT r11c: PASS 01–13 → todo el visor quedó
> **CONGELADO**, no tocar salvo bug real"). El cierre pasa la página de "esto es el objeto y así se
> explica" a "esto es lo que hemos diseñado y así habitaría un espacio arquitectónico real".
> **Decisiones de Hermann (2026-09-08)** dentro del plan del revisor: (a) **3 renders nuevos**
> fuera del visor (hero de contexto / sistema modular / detalle impacto); (b) entran como
> **3 capítulos nuevos al final del array `chapters`** de la galería (los 9 existentes y la nube
> scrolly intactos), con una extensión mínima y aditiva del generador — campo opcional `verbs`;
> (c) en escenas arquitectónicas el módulo es **siempre el gabinete carbón terminado** (vista
> `exterior`), nunca el frame técnico; (d) estética editorial premium (portfolio industrial +
> arquitectura + producto paisajístico; sin dashboard/SaaS/greenwashing/gradients).

## CAMBIOS desde r11c (todo aditivo — nada del visor congelado se tocó)

1. **Pipeline nuevo de renders** `scripts/render_architectural.py` (EEVEE, NUNCA Cycles; AgX .35,
   taa 32; **taa 64 en impact** — igual criterio que los renders de producto). **Nunca guarda el
   .blend**: abre `deliverables/RainLab_Northsky_v1.blend`, purga colecciones `RAINLAB_ARCH_*`
   residuales, construye la escena, renderiza y sale (el master queda intacto). Escenas en
   perspectiva, módulo carbón terminado, "día natural":
   - **arch-hero — "Del objeto al espacio"**: terraza de hotel contemporánea; **3 módulos**
     (offsets (1.9,0,0)/(−1.9,0,0)/(0,2.08,0)) sobre losa de piedra 36×26 m + juntas finas; muro
     cálido de 2,8 m que encuadra la franja de cielo + banda de vidrio de 6,4 m (alpha .20) con
     montantes metal; banco de madera; plantero de piedra con seto (7 blobs) + sustrato. Cámara
     45 mm (6.2,−9.0,2.5) → (−0.3,.55,.55): espacio negativo real a la izquierda, gabinetes en
     los 2/3 derechos.
   - **arch-system — "No es un plantero. Es un sistema."**: atrio semi-interior; **5 módulos en
     línea** (x −2.4…+2.4), losa 18×11 + juntas al ritmo de 1,2 m, 4 columnas metal, muro de
     vidrio 11 m + montantes, sofito de piedra, banco corrido de 7 m, planters en los extremos.
     Cámara 42 mm (5.2,−5.9,4.6) → (0,.5,.26): la fila se lee diagonal y repetible.
   - **arch-impact — "Por qué importa"**: detalle a nivel ocupante; **2 módulos** a 0,82 m
     (costura en x=.41, junta oscura de 20 mm, discreta), paving 5×3,2 m, muro de madera
     **solo como bokeh** (DOF f/2.8, foco 3,65 m), follaje en la copa. Cámara 50 mm
     (1.6,−2.9,1.05) → (.42,.55,.58).
   - Iluminación por escena (solo en memoria): mundo propio (hero cielo frío (.62,.70,.80)×.8;
     system semi-interior; detail accesible), SUN cálido (3.6 / 3.0 / 3.4, `angle=8°`,
     color (1.0,.96,.88)), fill frío AREA (280 / 260 / 220), cenital 500 solo en system.
     Las luces de estudio del master `RAINLAB_KEY/FILL/RIM` se ocultan con `hide_render=True`
     tras `set_view('exterior')` — no contaminan el día. Sin ray tracing.
   - Salida: 3840×2160 `deliverables/renders/arch-{hero,system,impact}.png` + copia a
     `web/public/arch-*.png` + `reports/architectural-renders.json` (`quick:false` = finales).
     `--quick` (720p, taa 8) para iterar: 4 pasadas de encuadre/luz (paving, muro/cielo, seto,
     plano del suelo con material 'site' en memoria), luego 4K.
2. **3 capítulos nuevos en la galería** (`presentation.json`, append tras `plaza`, índices 9–11):
   `web/arch-hero.jpg` · "Del objeto al espacio" · `web/arch-system.jpg` · "No es un plantero.
   Es un sistema." · `web/arch-impact.jpg` · "Por qué importa" — copy editorial, datos verídicos,
   coma decimal española. Sin `phase`/`specs`: los 9 capítulos anteriores quedan byte-idénticos
   en el DOM.
3. **Campo nuevo opcional `verbs`** (extensión mínima del generador en `viewer.js`, solo si
   `chapter.verbs` existe): el capítulo impacto lleva una rejilla de 5 verbos debajo del copy —
   CAPTA (0,2912 m²; 10 mm de lluvia = 2,912 L) · ALMACENA (82,5 L brutos; techo del reparto
   103,125 L; reserva útil 53,625 L) · MONITOREA (EC-5 a 150 mm; OTT PLS en el depósito) ·
   REUTILIZA (0,10 L/min ilustrativos; goteo por anillo de 4 emisores) · ESCALA (unidades
   independientes, sin tubería común entre módulos). CSS `.chapter-verbs`: borde superior
   verde tenue, 5 columnas (móvil `auto-fit minmax(140px,1fr)`, `min-width:0` +
   `overflow-wrap:break-word` — sin desbordes).
4. **Esqueleto de página**: `index.html` cache-busts `viewer.js?v=review22` /
   `immersive.css?v=review13`; doc-heading → "…sus componentes y **tres escenarios de
   instalación arquitectónica**"; footer → "…hotel, plaza y los escenarios arquitectónicos son
   propuestas de uso, no instalaciones realizadas."
5. **Validación**: `check-review.cjs` 9→**12** imágenes (sin esto `npm test` rojo);
   `check-viewer.cjs` + asserts `.chapter`===12 y `.chapter-verbs .verb`===5 (fichas, stepper y
   scrollytelling intactos); `screenshots.cjs` VERSIÓN 7 → **18 capturas** (01–13 congeladas +
   `14-arch-hero` / `15-arch-system` / `16-arch-impact` con el patrón de 12-gallery-cloud);
   `convert_renders_to_web.py` NAMES +3 (JPG 1920 q85); `QUICK_START.md` "doce renders".
   (Nota: el plan preveía 16 capturas; el conteo real es 18 porque 01–13 son 15 tomas.)

## Validación por píxel hecha en local (el revisor puede repetirla)

- **Renders 4K finales** (quick:false): hero 8,7 MB / system 10,3 / impact 9,6 — sin ruido en
  sombras ni bokeh sucio; JPGs de galería en `web/public/web/arch-*.jpg`.
- **Regresión 01–13 (r11c ↔ r12, píxel a píxel)**: `01-overview` / `08-menu-open` /
  `12-gallery-cloud` **idénticas** (determinismo estático, 0.00%); `10-gallery` difiere solo en
  el texto del encabezado de la página ("…tres escenarios…" — **cambio intencional**, 0.33%,
  max 192 en la zona del texto); `02/05/06/07/09/11/13` = instantes de animación (planta /
  ghost / pulso / lluvia / perlas, amplitudes ≤ ~2.5/255); **`03-orbit-pulse` (58%) y
  `04-tank` (28%) = residuo de asentamiento de la cámara/damping**: en el diff amplificado la
  diferencia es un desfase subpíxel GLOBAL del encuadre (los contornos del módulo brillan por
  igual en toda la silueta, la retícula de pulso/líderes se desplaza con él) — no hay contenido
  nuevo ni localizado. **Conclusión: sin regresiones estructurales; solo instantes de animación
  y el texto intencional de 10.**
- `npm test` verde contra 127.0.0.1:4173 — check-review 12 imágenes HTTP 200; check-viewer:
  12 capítulos + 5 verbs, 2 fichas, stepper de secciones y scrollytelling intactos;
  `check-overflow` errors:[].
- Set completo: 18 capturas con `{"errors":[]}` (sin pageerrors).

## Qué revisar por imagen (referencia)

- **01–13**: congeladas a r11c — si algo cambió que no sea animación, es regresión
  (excepción prevista: el encabezado de `10-gallery`).
- **14-arch-hero**: gabinetes carbón TERMINADOS (no frame técnico) en 2/3 derechos; espacio
  negativo real a la izquierda; franja de cielo sobre el muro; vidrio alfa con reflejo tenue;
  banco y seto como ambiente; sombras suaves (angle 8°); la terraza se lee como sitio que
  habitar, no como maqueta.
- **15-arch-system**: la fila de 5 se lee como **sistema que se repite** al ritmo de la losa
  (junta cada 1,2 m); columnas/vidrio/sofito encuadran el atrio; banco corrido invita a
  quedarse; recorrido diagonal desde la esquina.
- **16-arch-impact**: dos gabinetes casi de frente, costura visible y discreta; muro de madera
  desenfocado (bokeh limpio); follaje con presencia (copa completa); el borde y el sustrato en
  foco. La rejilla de 5 verbos se lee debajo del copy sin zoom (1440 px) y sin desbordar en
  móvil (≤700 px).
- **12-gallery-cloud y 14/15/16**: la nube scrolly sigue anclada al capítulo activo (misma
  mecánica que r11c — nada cambió del scrollytelling).

## Aceptación esperada

- 01–13 congelados idénticos (salvo instantes de animación y el texto intencional de 10).
- Tres escenas contundentes y coherentes con el lenguaje (módulo carbón terminado, día natural,
  materiales cálidos — piedra/madera/vidrio/metal): la hero lee "infraestructura que también es
  jardín"; el sistema lee "se repite y escala"; el impacto lee "se fabrica, se instala, importa".
- `verbs` legible en desktop y sin romper el layout en móvil.
- 0 regresiones estructurales (checks verdes).

## Si pasa → siguiente fase

Congelar también el cierre (la página queda: producto + propuesta de intervención) y seguir la
entrega por los hilos §1–4 de NEXT_STEPS (publicación Vercel CLI, perfil de proyecto, vídeo
15–20 s, lámina PDF) — el visor ya no se toca.

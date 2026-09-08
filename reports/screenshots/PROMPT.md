# RainLab Northsky — Revisión ronda 11c (set 2026-09-08-r11c-cycle-final)

> **✔ VEREDICTO (2026-09-08): FINAL REVIEW — VIEWER APPROVED. PASS 01–13 → TODO EL VISOR CONGELADO.**
> Este set cerró el ciclo: el revisor validó margen/lluvia/jerarquía ("la copa entra completa con aire
> arriba, Stage 1 comunica entrada de agua sin meter otra nube, Stage 3/4 tienen jerarquía suficiente,
> ruta visible sin competir") y confirmó que la etapa 1 es una representación **diagramática** coherente
> con el lenguaje visual — "no intentaría perfeccionar más las partículas". Siguiente fase: **cierre
> arquitectónico** (NEXT_STEPS §5).

Ronda que responde al **review r11b** del pase visual del ciclo "Cómo funciona".
Si pase → **congelar también CÓMO FUNCIONA** y, según la recomendación del
revisor, **parar el visor principal** (el siguiente salto de valor es el cierre
arquitectónico de la página, NEXT_STEPS §5 ítem 5). Todo lo de 01–12 sigue
congelado e intacto ("no tocar salvo regresión real"). A petición de Hermann
(2026-09-08) entra además el **stepper de secciones** (bajada/subida de scroll
sin medio-scroll — validado por navegación, dentro del mismo ronda).
Importante: la etapa 1 es animación a 16 s/vuelta — cada captura es un instante.

## CAMBIOS desde r11b (dentro de la fase cycle; nada más se tocó)

1. **Framing con margen real (2.8→3.0 era aprox)**: cámara 3.0 → **3.3**. Medido
   por píxel, no por parámetro: primera fila con contenido (x 120–1280, sin
   logo/EXPLORAR) a **29 px** sobre la hoja más alta en las tres tomas (rango
   pedido: 20–30 px). Con 3.2 quedaba a 13 px — a más distancia el follaje
   pierde presencia sin ganar nada.
2. **Etapa 1 = lluvia de verdad**: la ruta arranca más arriba — P[0] de 0.86 a
   **1.08** (caída ≈ 0.3 m ≈ **110 px de caída visible** sobre la superficie del
   sustrato) para que "1 · Lluvia" se lea como agua cayendo (review r11b pidió
   80–120 px). Sin nube nueva y sin tocar el rain/cloud congelado: la caída se
   conecta al punto de infiltración (misma columna x=0.08, y=0.775).
3. **Diferenciación más temprana**: tramo activo 100%, **ruta inactiva 0.28**
   (antes 0.35, pedido 25–30%) y **perlas inactivas 0.42** (antes 0.55, pedido
   40–45%). La etapa activa se distingue antes y mejor; el resto de la ruta
   sigue presente (guía secundaria, agua en todo el recorrido).
4. **Stepper de secciones** (petición Hermann, viewer.js): el scroll nunca deja
   la escena "a medio scroll" — bajar desde el visor lleva a la documentación
   entera y subir desde allí devuelve al visor por completo. Se arma solo con
   gestos del usuario (wheel/touch) para no interferir con enlaces y pruebas;
   `scrollRestoration` manual: al entrar la página empieza arriba.
   Compruébalo con tu navegador: desliza (o tecla) entre ambas secciones.
5. Capturas: `13-cycle-stage1-final / stage3-final / stage4-final` (esperando
   el subtítulo de etapa, +300 ms). Total: **15 capturas** (01–12 sin cambios).

## Validación por píxel hecha en local (que el revisor puede repetir)

- **Margen**: primera fila de contenido = 29 (ver arriba). ✓
- **Lluvia etapa 1**: cadena de perlas en y=127–237 px (110 px de recorrido
  vertical en el aire), conectada en la superficie del sustrato (x≈922),
  brillante: p99 tealness de la zona de caída = 71 vs 47.5 (etapa 3) y 50.5
  (etapa 4) — el tramo activo es el más luminoso. ✓
- **Etapa activa**: tramo brillante en tanque/bomba se mide más luminoso por
  etapas: 64 (activada etapa 1) → 89.5 (etapa 3) → 97.5 (etapa 4). ✓
- **Nivel del depósito**: la superficie del agua (borde BW, gradiente máx.)
  se midió en filas distintas: superficie visible a **684 px (etapa 1, h≈78
  mm) → 652 px (etapa 3, h=150 mm) → 656 px (etapa 4, h≈142 mm)**; el borde
  y el dif z muestran la superficie subiendo/sintiendo la bomba. Coherente
  con la curva h(t): lluvia → 70 (sube), acumula → 150 (alto), bomba → 142
  (bajando). El nivel cambia de forma coherente entre tomas. ✓
- **Regresión 01–12**: 01/07/08/09/10/12 pixel-identicos; 03/04/05/06/11
  difieren solo por instantes de animación (pulso/ghost/lluvia). ✓
- `npm test` verde (10 fases, entrada/salida cycle, ficha, scrollytelling,
  stepper, móvil) y `check-overflow` verde. ✓

## Qué revisar por imagen (referencia)

- **01–12**: sin cambios (congeladas en r11). Si algo cambió, es regresión.
- **13-cycle-stage1-final**: caída visible arriba a la izquierda sobre la
  planta (perlas en el aire → superficie → sustrato); margen de 20–30 px
  sobre la hoja más alta; tramo activo (entrada) brillante; nivel del
  depósito BAJO (lluvia llegando, antes de acumular).
- **13-cycle-stage3-final**: tramo infiltración→depósito brillante; nivel del
  depósito ALTO (150 mm) — acumulado.
- **13-cycle-stage4-final**: tramo bomba→riser→filtro→válvula→goteo brillante;
  nivel empezando a DESCENDER respecto a stage3 (bombando).
- En las tres: 48 perlas pequeñas repartidas por toda la ruta, ruta teal
  tenue como guía secundaria, producto protagonista.

## Aceptación esperada

- Margen real de 20–30 px sobre el follaje en las tres tomas (lo que mande:
  la captura final sobre el valor teórico).
- Etapa 1 = lluvia (caída visible conectada al punto de infiltración, sin
  nube nueva, sin tocar rain/cloud congelado).
- Etapa activa 100% / ruta inactiva 25–30% / perlas inactivas 40–45%.
- Nivel del depósito coherente: stage1 bajo → stage3 alto → stage4 bajando.
- Stepper de secciones: al entrar arriba; bajar llega entero a documentación;
  subir desde allí vuelve entero al visor; nunca medio-scroll.
- 0 regresiones 01–12.

## Si pasa → ✅ SÍ PASÓ (2026-09-08)

**FINAL REVIEW — VIEWER APPROVED: PASS 01–13, todo el visor queda CONGELADO
(entregable bloqueado; no tocar salvo bug real).** El revisor no perfeccionaría
más las partículas: la etapa 1 es diagramática por diseño. Siguiente fase fuera
del visor: **cierre arquitectónico / experience closure** (NEXT_STEPS §5):
"del objeto al espacio" (Contexto → Sistema modular → Impacto), hero con el
**gabinete carbón terminado** en un entorno real (Vancouver contemporáneo,
hospitality/semi-interior, luz natural — nunca el frame técnico), progresión
1 → 3 → sistema modular, impacto (CAPTA/ALMACENA/MONITOREA/REUTILIZA/ESCALA),
detalle arquitectónico ("buildable"). La página blanca deja de ser solo
documentación de producto: venderlo como intervención arquitectónica /
paisajística para Deroose y Vancouver. Hilos §1–4 (modelo Blender, perf,
vídeo 15–20 s, lámina PDF, publicación) siguen pendientes según hilo de trabajo.

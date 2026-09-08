# RainLab Northsky — Revisión ronda 7 (set 2026-09-07-r7-pulido)

Ronda de PULIDO (decisión de Hermann): no tocar arquitectura, tema oscuro ni composición global. El trabajo está en cámara 02, consistencia de materiales y en que el lenguaje **ámbar = pieza seleccionada / verde = relación-origen** sea imposible de confundir.

## CAMBIOS desde la ronda 6

1. **02-plant**: la cámara ahora calcula el encuadre con la planta COMPLETA (1843 piezas: tronco, ramas, **hojas y arándanos incluidos**; antes solo tronco/ramas/sustrato, por eso la copa se cortaba arriba). El follaje entra con margen. Además las hojas/arándanos/cáliz ya NO se tiñen de ámbar pleno: reciben una **emisión ámbar sutil (pico ~14%)** que conserva su color (verde y azul); tronco, ramas y sustrato mantienen el ámbar pleno.
2. **01-overview**: modelo movido 36 px a la izquierda y 30 px hacia arriba (encuadre de la base con más aire).
3. **04-tank / agua**: el agua **ya no recibe ámbar pleno** (era la causa del aspecto crema/pálido). Ahora solo un velo sutil (~14%) y **conserva su azul verdoso**; el depósito (TANK_BOTTOM) sigue ámbar pleno como pieza de la fase.
4. **05/06/07 línea de relación**: color **verde claro #9CC47E** con grosor 2 px (antes 1 px #629a56) y ahora con un **punto verde luminoso en la posición original** de la pieza. La línea es la que va del centroide de la pieza hacia su lugar de origen.
5. **Ghost bajo la zona de texto**: el desvanecido máximo bajo la columna izquierda (texto) baja de 8% a **5%** (05/06/03).
6. **03**: la pieza EC-5 se aleja un 15% en la vista de enfoque (fitScale 1.15) para que no llene tanto el encuadre.
7. **08-menu**: los botones usan **etiquetas cortas dedicadas a la navegación** (RainLab · Northsky + sustrato · Drenaje · Depósito · Bomba + riego · EC-5 · OTT PLS · Rebosaderos · Electrónica), fuente 10 px, espaciado .07em y el activo se marca con **subrayado verde #9CC47E de 2 px**. Los títulos grandes de cada fase siguen exactamente igual.
8. **09-móvil**: menor hueco entre texto y modelo (~50 px menos; el follaje sigue sin tocar el título) y la barra inferior subida a 26 px.
9. **10-galeria**: botón "Explorar en 3D →" en **verde #486838**, menos espacio entre título e imágenes (30 px) y las imágenes con **+6% de contraste**.
10. Regla nueva permanente: el **cable/área de la bomba que se ve ámbar** (ej. en 07) ES parte de las piezas seleccionadas — ámbar = pieza; el cable fino verde claro es la LÍNEA de relación. No confundir ambos.

## Qué se ESPERA ver en cada imagen (referencia anti falso-positivo)

| Nº | Archivo | Qué debe verse | Qué NO debe verse (falso positivo) |
|---|---|---|---|
| 01 | 01-overview | Modelo con base alejada del borde inferior y margen arriba; árbol verde+azul (sin pulso: overview no resalta) | Modelo tocando el borde inferior o cortado arriba |
| 02 | 02-plant | Copa COMPLETA con margen superior (20-30 px); hojas VERDES y arándanos azules con un velo cálido sutil; ramas/tronco/sustrato ámbar visible | Copa cortada por el borde; hojas amarillas de neón o "quemadas" |
| 03 | 03-orbit-pulse | EC-5 ámbar pulando ANCLADO a la pieza (no se despega al orbitar); pieza ~40-45 % del alto; resto del modelo muy tenue bajo la zona de texto | El resalte flotando o moviéndose distinto a la pieza |
| 04 | 04-tank | Agua **azul verdosa** translúcida (no crema); fondo del tanque (TANK_BOTTOM) ámbar pulsante | Agua amarilla/crema; volumen del agua sin azul |
| 05 | 05-ec5-ghost | Sensor EC-5 protagonista y pulsando; línea fina verde clara + punto verde en SU lugar original; geometría alrededor casi invisible (5 % bajo texto) | Línea amarilla; punto confundido con la pieza |
| 06 | 06-pls-ghost | Sonda OTT PLS separada; línea verde + punto verde en su guía original | Véase 05: ninguna línea visible o confundida |
| 07 | 07-pulse-pump | Bomba (cuerpo + cable) ámbar pleno en su posición exagerada; línea verde subiendo hasta el anillo original | Línea amarilla (incluido el cable ámbar enrollado al cuerpo — eso es pieza seleccionada) |
| 08 | 08-menu-open | Menú superior en UNA sola línea con etiquetas cortas; activo con subrayado 2 px verde | Etiquetas partidas en 2 líneas; menú en 2 filas |
| 09 | 09-mobile-plant | Móvil: título arriba con margen, planta completa + pulso debajo, hueco reducido; footer con botón "Detalles" visible | Follaje encima del título; hueco enorme entre texto y modelo |
| 10 | 10-gallery | Botón "Explorar en 3D →" verde; imagen a 30 px del heading; imágenes con algo más de contraste | Botón gris/negro; hueco grande entre título y primera imagen |

## Ideas / tips para mejorar el DISEÑO (imprescindible)

Da al menos 1 idea por imagen (marcada 01…10) sobre diseño visual: composición, jerarquía tipográfica, materiales, gamificación destacada de "abre tu jardín". Sé concreto y factible en el visor web (sin rediseños). Se suma a las anteriores.

## Resultado que esperamos

1. **Los 10 puntos de la lista anterior, resueltos o no — y confirma cada uno con el motivo**. Si un punto sigue mal, indica la imagen y qué ve.
2. **Top 5 priorizado** de mejoras para la siguiente ronda (ya es pulido fino).
3. **3 riesgos** del estado actual.
4. **Qué confirmas como resuelto** (para no devolver feedback duplicado).

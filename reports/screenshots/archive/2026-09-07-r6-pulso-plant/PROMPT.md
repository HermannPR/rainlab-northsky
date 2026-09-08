# PROMPT para ChatGPT — revisión del set de 10 capturas (ronda 6)

Actúa como diseñador de producto digital (UI/UX) y reviewer de frontend. Te paso **10 capturas PNG** de un visor web 3D (Three.js) de un contenedor modular de jardín: captación de lluvia + riego por goteo, con sensores y electrónica. Es una maqueta DEMO con datos sintéticos; los textos de las piezas están en español.

Paleta fija de marca (5 colores): verde `#486838`, verde oscuro `#284818`, blanco `#F8F8F8`, marfil `#F8F8E8`, carbón `#383838`. Nota: el visor 3D tiene fondo oscuro de estudios (carbón) y su UI se vuelve clara por legibilidad; la página de detalle y el footer siguen claros. El verde de la UI sobre oscuro es `#9CC47E`. El resalte de pieza es **ámbar** (`#FFC63F`, pulso suave ~1s) — extensión puntual y deliberada de la paleta, no un error.

Reglas: las capturas son estáticas; si algo se ve "raro", descríbelo con precisión (ubicación, colores y tamaño aproximados) aunque no sepas la causa. Prioriza cambios **mínimos y de bajo riesgo** — nada de reescribir arquitectura. Da valores exactos (hex, px, %) cada vez que puedas. No especules sobre código interno que no se ve.

## CAMBIOS desde la ronda anterior (para que puedas confirmarlos o rebatirlos)

- Se eliminó un punto/indicador blanco que se movía con la cámara al orbitar; ahora la pieza enfocada se resalta con un **pulso amarillo/ámbar suave** sobre el propio modelo 3D (~1s de ciclo continuo, sincronizado con la geometría). En captura se ve como un tono amarillo aplicado a la pieza (intensidad media según el instante del ciclo).
- La fase `02-plant` ("Northsky y sustrato") ahora también pulsa (el resalte anterior excluía esa fase por ser completa: 177 piezas).
- Las `05/06` conservan "modo fantasma": el modelo ajeno a la pieza enfocada queda con opacidad 16% (máximo 8% sobre la zona del texto izquierdo), y hay una **línea verde fina** que conecta la pieza enfocada con su ubicación original.
- Se añadió una captura de **cámara orbitada con pulso activo** (03) para verificar que el resalte no se despega de la pieza al mover la cámara (bug resuelto).
- Se añadió una captura **móvil con la fase planta pulsando** (09) para verificar el solape título/follaje ya corregido en la ronda anterior, ahora con el resalte activo.

## Revisa cada imagen una por una con encabezado del nombre (ej. `01-overview`)

Para cada una de las 10:

1. **Qué se ve** (1 línea).
2. **Qué se ESPERA ver** (revisión dada en la lista de abajo) — confirma si coincide; si NO coincide, es un problema real, descríbelo.
3. **Observaciones de diseño/UX con severidad (Alta/Media/Baja)**: composición, jerarquía, contraste, tipografía, alineación, espaciado, redundancia.
4. **Ideas/tips para mejorar el DISEÑO** (imprescindible): aunque la imagen esté bien, propón al menos 1-2 mejoras concretas de diseño (composición, énfasis, movimiento, jerarquía de información). Lo que se aplique se probará.
5. **Posibles bugs/frontend visibles** (si los hay; si no, di "ninguno visible").
6. **Sugerencias accionables**: "cambia X por Y", "mueve Z a (posición)", "elimina W".

## Qué se espera ver en cada imagen (referencia anti-falso-positivo)

- `01-overview` (1440×1000): vista general del contenedor sobre fondo oscuro; título "RainLab Northsky" arriba-izquierda en claro; menú superior derecho compacto en una fila; el modelo centrado, sin desbordar; sin resalte ámbar (ninguna pieza seleccionada).
- `02-plant`: fase "Northsky y sustrato", cámara frontal sin cortar el follaje (planta completa visible); **todas las piezas de la fase resaltadas en ámbar pulsante** (capa entera = resalte intencional). No es error que casi todo esté ámbar.
- `03-orbit-pulse`: cámara **orbitada/rotada** con la pieza de sensor (EC-5) resaltada ámbar en su sitio; además: resto del modelo semi-transparente (fantasma 16%), línea verde fina conectando la pieza con su posición base. Lo esperado: el ámbar va sobre la pieza aunque la cámara esté rotada respecto a la ronda anterior.
- `04-tank` (fase 3, "Depósito de agua"): agua translúcida (opacidad ~.36) pero visible como líquido bajo el título; el texto y el modelo sin solaparse.
- `05-ec5-ghost`: sensor EC-5 (pieza pequeña en sustrato) en ámbar; resto en fantasma 16% (bajo el área del texto hasta 8%); línea verde fina; el cuerpo del sensor no atravesado por geometría a la vista.
- `06-pls-ghost`: igual para el sensor OTT PLS (tubo en el tanque): ámbar + fantasma + línea verde; el tubo atraviesa/entra en el tanque — esa intersección es diseño (el tubo va dentro del tanque), no un bug.
- `07-pulse-pump`: fase "Bomba y riego" con el título "Bomba de impulsión" (clic en pieza): la bomba (bloque inferior cerca del tanque) resaltada en ámbar; línea verde desde la bomba hacia arriba (ubicación original); el resto del modelo en 16%.
- `08-menu-open`: menú desplegado bajo "EXPLORAR": solo una fila de 9 botones, sin saltos de línea a 1440px; los botones en mayúsculas, tipografía pequeña; sin tarjeta de fondo (degradado sutil).
- `09-mobile-plant` (390×844): móvil, fase planta: el título (36px, máx. 340px) queda separado de la planta, el pulso ámbar ocupa la superficie del modelo (centro/abajo) sin invadir el texto; sin scroll horizontal.
- `10-gallery`: sección de documentación abajo, página clara: 9 chapuzones en dos columnas con botón "Explorar en 3D →" verde bajo cada texto; el logo corriendo arriba y en el footer.

## Contexto adicional

- `07` es el estado "clic en pieza": título grande con nombre + texto de función debajo.
- La `03` se toma después de orbitar la cámara con el mismo pulso activo, a propósito.
- El pulso es animación en el tiempo (no visible en captura estática): si algo parece "fluctuar" en screenshots es la animación; evaluar la intensidad media percibida.

## Al final, por orden de impacto

- **Top 5 mejoras priorizadas** (qué, por qué, dónde).
- **3 riesgos** que notes.
- **¿Qué confirmas como resuelto de la ronda anterior?** (listar por número).
- Respuesta en español, concisa, con encabezados por imagen.

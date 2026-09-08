# PROMPT para ChatGPT — revisión del set de 10 capturas

Actúa como diseñador de producto digital (UI/UX) y reviewer de frontend. Te paso **10 capturas PNG** de un visor web 3D (Three.js) de un contenedor modular de jardín: captación de lluvia + riego por goteo, con sensores y electrónica. Es una maqueta DEMO con datos sintéticos; los textos de las piezas están en español.

Paleta fija de marca (5 colores): verde `#486838`, verde oscuro `#284818`, blanco `#F8F8F8`, marfil `#F8F8E8`, carbón `#383838`.

Reglas: las capturas son estáticas; si algo se ve "raro", descríbelo con precisión (ubicación aproximada, colores aproximados, tamaño) aunque no sepas la causa. Prioriza cambios **mínimos y de bajo riesgo** — nada de reescribir arquitectura. Da valores exactos (hex, px, %) cada vez que puedas. No especules sobre código interno que no se ve.

Revisa **cada imagen** una por una con encabezado del nombre (ej. `01-overview`):

1. Qué se ve (1 línea).
2. Observaciones de diseño/UX con severidad (Alta/Media/Baja): composición, jerarquía, contraste, tipografía, alineación, espaciado, redundancia.
3. Posibles bugs/frontend visibles en la captura (si los hay; si no, di "ninguno visible").
4. Sugerencias accionables: "cambia X por Y", "mueve Z a (posición)", "elimina W".

Contexto adicional:
- La `09-mobile` es 390×844 (móvil): punto conocido = el título grande se solapa con el follaje de la planta; el dueño quiere reforzarlo dentro de lo posible.
- La `07-part-focus` es el estado "clic en pieza": título grande con el nombre de la pieza + texto de función debajo.
- La `05` y `06` muestran el modo "fantasma": el modelo ajeno a la pieza enfocada queda con opacidad 16%.
- La `08-menu-open` es el menú desplegado (hover sobre "EXPLORAR").
- El resto: desktop 1440×1000.

Al final, y por orden de impacto:
- **Top 5 mejoras priorizadas** (qué, por qué, dónde).
- **3 riesgos** que notes.
- Respuesta en español, concisa, con encabezados por imagen.

# RainLab: próximos pasos para cerrar la presentación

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

Progreso ronda 10: los renders van **sin texto** (las cifras viven en la web); los capítulos de alzado e instrumentación llevan una **ficha de la lámina** HTML y la galería tiene **scrollytelling** de nube + lluvia que sigue el lado del texto al hacer scroll. Pendiente: vídeo corto y lámina PDF; hotel/plaza por pulir.

## 4. Cerrar publicación y entrega

Verificar la URL pública con navegación, GLB, logo y nueve imágenes. Después: dominio propio, metadatos para compartir, favicon, página de error y revisión de accesibilidad. Automatizar pruebas y previews al integrar cambios. Versionar fuentes y conservar los masters .blend/4K en un respaldo separado con versión identificable.

Entrega: URL pública, fuente editable, parámetros de revisión, nueve renders, lámina PDF, vídeo y breve guía de uso. Congelar una versión v1 de presentación antes de seguir sumando funciones.

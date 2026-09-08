# R12 — revisión Astra · 2026-09-08

Revisado el cierre arquitectónico heredado de e33db82. Apto para presentación conceptual; los renders no constituyen validación constructiva ni una entrega fotorealista final.

## Correcciones
- Ficha de capas: grava 425–455 mm (30 mm), sustrato 455–775 mm (320 mm).
- OTT PLS: la variante de 222 mm no está representada; se elimina la afirmación de que no existe.
- Lluvia: 2,912 L incidentes por 10 mm sobre 0,2912 m², antes de pérdidas. Volúmenes del depósito explícitamente brutos.
- Retiradas promesas no verificadas sobre instalaciones y montaje. Servicios, uniones y caudal sujetos a desarrollo/validación.
- Cinco datos de impacto distribuidos en columnas legibles y adaptables. Solo CSS, contenido y versión de CSS; viewer.js intacto.

## Verificación
npm test local aprobado: fases, cámara de planta en cuatro tamaños, selección/conectores, agua, galería y rebosaderos frontales en escritorio/móvil. Prettier y git diff --check aprobados.
Capturas nuevas: screenshots/2026-09-08-r12-astra (1440 y 390 px). Cierre móvil sin desbordamiento, cinco datos legibles. R12 03/04 sin regresión estructural visible; 14–16 conservan encuadre y junta legible.

## Próximos pasos (Astra pending)
1. Elevar realismo arquitectónico: vegetación de contexto, materiales y detalles de unión, sin modificar el visor aprobado.
2. Preparar vídeo corto y lámina de presentación a partir de la versión web aceptada.
3. Desarrollar y validar detalles constructivos/hidráulicos antes de presentar capacidades como garantizadas.

Los maestros Blender y archivos locales anteriores no se alteran ni se incluyen en este cambio.

## Publicación

El primer intento fue bloqueado por Vercel: COMMIT_AUTHOR_REQUIRED, correo heredado hermann@local sin cuenta Git asociada. Se corrige únicamente la identidad Git de este repositorio al correo privado de HermannPR (141986262+HermannPR@users.noreply.github.com), sin reescribir commits anteriores.

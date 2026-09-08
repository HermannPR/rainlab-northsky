# Revisión de código y feedback: ronda 8

Revisión sobre `b0b6888` y los cambios de las rondas previas: visor, materiales, cámara, navegación, galería, CSS, herramientas de capturas/pruebas/rendimiento, configuración de publicación y scripts Blender de presentación/controles.

## Corregido

- Guías: no se deshabilitan permanentemente en el primer frame sin desplazamiento. Origen y extremo calculados desde límites de geometría en coordenadas de mundo, no orígenes locales GLB. Línea verde #9CC47E, 1.5 px, punto 4 px, sin tone mapping ni escritura de profundidad.
- Bomba: cable físico negro sin emisión ámbar; guía independiente desde el cuerpo de la bomba (sin incluir el cable en su centro).
- Planta: distancia desktop +22%; +12% dejaba solo 4 px arriba. Verificados márgenes conservadores de 45 px (1440×1000), 39 px (1920×1080), 28 px (1366×768). Móvil sin cambio de cámara.
- Pulso: hojas/frutos .045 y tronco/sustrato .45 de la amplitud anterior. Son coeficientes de emisión, no porcentajes de mezcla de color. Agua conserva emisión azul; fondo del tanque recibe solo .08 para evitar que se vea amarillo a través del agua.
- Materiales: las transiciones preservan opacidad, transparencia y depthWrite originales del agua. El fade es un multiplicador independiente. Opacidad base del agua ajustada a .65, color #3D9FAA, para conservar legibilidad al recuperar la transparencia real (antes se forzaba opacidad 1). Las transiciones instantáneas cancelan fades anteriores.
- Selección: raycast ignora geometría fantasma. Set para búsquedas de pertenencia durante cambios de fase. Centros de guía excluyen cable físico.
- Prueba de rendimiento: el supuesto arrastre no movía el ratón; ahora mueve el puntero durante el muestreo. Se etiqueta correctamente como cadencia rAF, no FPS dibujados.
- Publicación: `.vercelignore` excluía logo.png; añadida excepción. Sustituido builder antiguo por outputDirectory web sin build para servir la entrada desde la raíz (sin despliegue remoto realizado).
- Orden: formato consistente con Prettier fijado en dependencias y lockfile; comandos npm test/format/screenshots/perf. Archivos anteriores identificados en QUICK_START, sin borrar trabajo previo.

Configuración estática contrastada con documentación oficial: https://vercel.com/docs/project-configuration/vercel-json y https://vercel.com/docs/builds/configure-a-build.

## Evidencia

- `reports/review-r8.json`: 4 resoluciones, margen de planta, guías al entrar con transición, restauración de agua, transición interrumpida, reduced motion y decodificación real de las 9 imágenes.
- `npm test`: regresión de 9 fases, flechas rápidas, pestaña fijada, drag/clic, móvil sin overflow; más comprobaciones anteriores.
- `reports/screenshots/2026-09-07-r8-connectors/`: diez capturas nuevas sin sobrescribir ronda 7.
- `python scripts/test_demo_state.py`: 24 comprobaciones DEMO.
- `npm run format:check`: formato de fuentes activas.

## Límites

Esta ronda no modifica ni regenera geometría Blender. Inspección de fuentes no equivale a auditoría de colisiones o validación dimensional nueva. La forma provisional de bomba, raíces, capas y sensores sigue pendiente de una futura revisión geométrica. Los 4K y el master permanecen locales. El generador exporta PNG y GLB, pero el paso de JPEG web no está automatizado. Vercel está configurado, no desplegado ni probado remotamente. Las mediciones de rendimiento headless no prueban FPS de la Radeon del usuario.

## Rendimiento medido en esta ronda

SwiftShader, 1440×1000, DPR 1: cadencia rAF overview 60.2 Hz, planta pulsando 32 Hz, arrastre real 25.5 Hz. Son mediciones de software, no promesa de 60 FPS. Los números de arrastre anteriores no son comparables porque el auditor no movía el puntero. Registro: `perf-r8.log`. Optimización adicional de geometría queda fuera de este pase de corrección.

Agua final: opacidad base .65 y color #3D9FAA; transparencia y depthWrite originales se restauran tras cualquier fade. Se ajustó el color tras revisar 04 para conservar la lectura azul al corregir la opacidad forzada a 1.

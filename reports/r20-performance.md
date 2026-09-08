# R20 — coste de render de la escena de nube

Petición: investigar bajón de frames y trabajo innecesario.

## Medición
Chromium/SwiftShader, 1440×1000, DPR 1, rebosaderos estable: 637 draw calls/frame antes, 127 después (-80.1%). Triángulos idénticos: 102794. La primera prueba alcanzó ~60 FPS, así que no se afirma una mejora de FPS en este equipo; sí una reducción comprobada de carga. Geometrías activas 662→454. Nube y resolución intactas.

## Causas y cambios
- 303 fragmentos de corteza y cientos de raíces estaban separados. Muchos materiales de raíces eran idénticos pero exportados con UUID/nombres distintos. batchStaticDetails agrupa BARK/ROOT/ROOTLET estáticos por familia y propiedades reales del material, preserva transforms y geometría, mantiene sourceNames para trazabilidad. No fusiona piezas móviles/seleccionables ni modifica GLB/Blender.
- Mover la cámara regeneraba sombras aunque ningún objeto/luz cambiara. Ahora solo se invalidan durante cambios de geometría/visibilidad, además de select().
- Guías y ordenación de transparencias se reconstruían incluso en frames que solo animaban el pulso. Ahora dependen de movimiento/transición.
- Render loop seguía activo al bajar a galería. IntersectionObserver con threshold .001 evita el caso límite del visor tocando el borde: 0 renders en 600 ms fuera de pantalla; reanudación verificada. Pausa también en pestaña oculta.

## Evidencia
reports/r20-baseline.json, reports/r20-after.json, captura reports/screenshots/2026-09-08-r20-perf/rain.png. Probe reproducible web/check-performance.cjs (node check-performance.cjs, admite RAINLAB_URL).

## Límites
La vegetación conserva muchos objetos porque sus selecciones/materiales difieren; no se fusiona indiscriminadamente. La nube conserva 12 sprites (12 draw calls), una fracción menor del coste medido. No se baja DPR ni se elimina detalle para ganar rendimiento.

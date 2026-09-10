# Handoff para Codex en Windows

> **ESTADO · SUPERADO** — 2026-09-07 · No usar como instrucciones.
> Es el handoff inicial para construir Northsky, y Northsky ya está terminado. Lo suceden
> `NEXT_STEPS.md`, `HANDOFF_BIORETENTION_WEBSITE.md` y, como vigente,
> `HANDOFF_ASTRA_BIORETENTION_REVIEW.md` (2026-09-10). Se conserva como historia del proyecto.

Continúa el proyecto RainLab Northsky desde este repositorio.

Antes de construir:

1. Lee completa `specification/RainLab_Northsky_Especificacion_Blender_MCP.md`.
2. Inspecciona `references/1146AE24-B60D-4432-A8E9-E289AC853285.jpeg`. Si falta, construye sólo cuando el usuario acepte que la estética quedará pendiente; no inventes proporciones a partir de una referencia ausente.
3. Verifica la versión instalada de Blender, las herramientas expuestas por el MCP y la escena abierta.
4. Ejecuta un smoke test reversible: consulta la escena, crea un cubo temporal, captura la vista y elimina el cubo.

Construye la escena mediante Blender/MCP y `bpy`. Conserva el JSON maestro dentro del `.blend` y usa un script generador idempotente en `scripts/`. Trabaja únicamente con colecciones y objetos `RAINLAB_`; no borres contenido ajeno.

La entrega sólo se considera terminada cuando existan y se hayan verificado:

- `deliverables/RainLab_Northsky_v1.blend`
- script generador reproducible
- `config/rainlab_parameters.json`
- seis vistas solicitadas en la especificación
- `reports/acceptance-tests.md` con resultados reales
- comprobación de guardar, cerrar/reabrir e inspeccionar la escena

Usa Eevee durante iteraciones. Esta Radeon Pro 560X no admite el backend HIP actual de Cycles; si se usa Cycles, prueba render por CPU y conserva tiempos razonables. Mantén `hardware_writes_enabled = false` y el modo inicial `DEMO`.

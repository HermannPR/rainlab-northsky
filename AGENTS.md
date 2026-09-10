# Instrucciones para agentes

## Qué leer antes de tocar nada

**No hay ningún handoff activo** (desde el 2026-09-10). Los documentos de la raíz son historia o
material de referencia; ninguno manda sobre el estado actual. El trabajo sigue en sesión, dirigido
por Hermann.

**Para el estado actual manda el brain** — `brain-sync/`, repo `github.com/HermannPR/brain`, fuera
de este repositorio:

- `rainlab-biorretention-state` — la web de Biorretention, con las mediciones y lo que sigue abierto.
- `rainlab-northsky-state` — Northsky.
- `rainlab-handoffs` — el índice de los documentos de la raíz y qué dice cada uno.

Para producto, contenido, marca, pipeline de Blender y criterios de aceptación sigue mandando
`HANDOFF_BIORETENTION_WEBSITE.md` (2026-09-09, `ESTADO · VIGENTE EN PARTE`).
`BASELINE_PARA_NUEVO_PRODUCTO.md` es base de transferencia para **otro** producto: no son
instrucciones para este.

Cada documento lleva su estado en un banner bajo el título, con un token que se puede buscar:
`ESTADO · VIGENTE`, `ESTADO · VIGENTE EN PARTE` o `ESTADO · SUPERADO`. **Si un documento superado
contradice a uno vigente, manda el vigente.** El índice completo está en el brain, nodo
`rainlab-handoffs`.

Luego, antes de modificar Blender o crear entregables:

- La especificación y su JSON tienen autoridad sobre proporciones visuales.
- Usa metros internamente en Blender y convierte milímetros multiplicando por `0.001`.
- Haz cambios idempotentes y limita las mutaciones a objetos/colecciones con prefijo `RAINLAB_`.
- No habilites escrituras a hardware ni inventes telemetría, equipos comerciales o resultados de pruebas.
- No declares terminado el proyecto hasta guardar, reabrir, inspeccionar y comprobar los criterios de aceptación.
- Guarda fuentes editables y resultados reproducibles en las carpetas previstas por el repositorio.

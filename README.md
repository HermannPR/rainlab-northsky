# RainLab Northsky

Repositorio de trabajo para construir y verificar un modelo digital paramétrico e interactivo de RainLab Northsky en Blender.

La entrega principal prevista es `RainLab_Northsky_v1.blend`. La escena representa un módulo conceptual de captación pluvial y riego por goteo para una planta de arándano Northsky. Las cotas son una propuesta de diseño y no constituyen planos aprobados para fabricación.

## Estado

- Especificación dimensional completa: disponible.
- JSON maestro: extraído en `config/rainlab_parameters.json`.
- Imagen conceptual: pendiente; se espera `references/1146AE24-B60D-4432-A8E9-E289AC853285.jpeg`.
- Entorno de producción elegido: Windows en MacBook Pro Intel, con Blender 5.2 LTS x64, Codex, GPT-6 Astra y el MCP oficial de Blender.
- Modelo `.blend`, renders e informe de pruebas: pendientes de construcción y verificación.

## Reanudar desde Windows

1. Clona este repositorio.
2. Añade la imagen conceptual a `references/` con el nombre indicado arriba.
3. Lee `WINDOWS_SETUP.md` y completa el smoke test del MCP.
4. Inicia Codex con `gpt-6-astra` desde la raíz del repositorio.
5. Entrega al agente `HANDOFF.md`, la especificación y la imagen.

No se debe afirmar que el `.blend` o los renders existen hasta generarlos, inspeccionarlos, reabrir el proyecto y ejecutar los criterios de aceptación del apartado 13 de la especificación.

## Estructura

```text
config/          Parámetros maestros legibles por máquina
deliverables/    Proyecto .blend, exportaciones y renders finales
references/      Imagen conceptual y referencias visuales
reports/         Registro real de pruebas y verificación
scripts/         Script generador idempotente de Blender
specification/   Especificación dimensional y técnica autorizada
```

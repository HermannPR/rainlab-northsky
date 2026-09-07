# Preparación de Windows

## 1. Blender

Instala Blender 5.2 LTS para Windows x64 desde blender.org. En Windows Graphics Settings asigna `blender.exe` a la GPU de alto rendimiento, Radeon Pro 560X. Abre Blender y usa `Help > Save System Info` para comprobar qué GPU y controlador detecta.

## 2. Codex y Astra

Instala o abre Codex, inicia sesión con la misma cuenta y selecciona `gpt-6-astra`. Abre como workspace la carpeta clonada de este repositorio.

## 3. MCP de Blender

Usa primero el MCP oficial de Blender, ya que Blender 5.2 satisface su requisito de versión. Instala el add-on y el servidor siguiendo la página vigente de Blender Lab:

https://www.blender.org/lab/mcp-server/

Registra el ejecutable del servidor en Codex y confirma que aparece habilitado con:

```powershell
codex mcp list
```

Reinicia la sesión de Codex después de cambiar la configuración. Abre Blender, inicia el bridge del add-on y comprueba la conexión antes de entregar la tarea completa.

## 4. Smoke test obligatorio

Pide al agente que:

1. reporte la versión de Blender y el nombre de la escena;
2. cree `RAINLAB_MCP_SMOKE_TEST`, un cubo de 100 mm;
3. capture una imagen del viewport;
4. confirme visualmente el objeto;
5. elimine solamente ese objeto.

Si alguna operación falla, corrige la conexión antes de construir RainLab.

## 5. Archivos y compatibilidad

Trabaja y guarda el archivo maestro con Blender 5.2. No dependas de poder abrirlo posteriormente con Blender 4.5 en macOS. Haz commits después de cada hito estable y no incluyas cachés, temporales ni copias automáticas grandes.

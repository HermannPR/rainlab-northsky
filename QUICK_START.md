# Mostrar y usar RainLab

Abre https://rainlab-northsky.vercel.app/ para mostrarlo desde cualquier equipo. La versión local está en http://127.0.0.1:4173/. Recarga con Ctrl+F5 si ves una versión anterior.

Si el servidor está detenido, desde la carpeta del proyecto:

```powershell
cd web
npm run dev
```

Mantén esa terminal abierta. El visor carga Three.js desde jsDelivr: requiere internet aunque el modelo sea local.
Flechas izquierda/derecha cambian de fase; arrastrar gira; la rueda acerca; Escape vuelve al conjunto.
EXPLORAR permite elegir fase. ámbar indica selección; verde une la pieza extraída con su ubicación original.
El cable negro de la bomba es geometría física, independiente de la guía verde.
Baja a «Detalles y aplicaciones» para ver los doce renders, incluidas las tres escenas arquitectónicas (hero, sistema, detalle). Estos son ejemplos conceptuales.

## Practicar en Blender

1. Abre `deliverables/RainLab_Northsky_v1.blend` con Blender portable (carpeta `../tools/`).
2. Ve a **Scripting**, selecciona el texto `RAINLAB_CONTROLS.py` y pulsa **Run Script** (Alt+P sobre el editor).
3. Regresa a **Layout**. Sobre la vista 3D pulsa **N**, pestaña **RainLab**.
4. Prueba **Exterior**, **Corte funcional**, **Mantenimiento**, **Terraza de hotel** y **Plaza pública**.
5. Botón central del ratón: orbitar. Shift + botón central: desplazar. Rueda: zoom. Numpad 0: cámara.
6. **Aplicar nivel DEMO** cambia el agua: prueba 200 mm. Los escenarios son datos sintéticos.
7. **F12** genera el render de la cámara elegida. Guarda una copia con **File > Save As** para practicar.

El `.blend` es el archivo editable. El GLB es una copia visual para el navegador; los controles Python viven en Blender.
Los PNG 4K están en `deliverables/renders/`; los JPEG ligeros de la galería están en `web/public/web/`.

## Mantener el proyecto

Entrada activa: `web/index.html`, `viewer.js`, `immersive.css`; fases y textos: `web/public/presentation.json`.
`app.js`, `styles.css` y `hotspots.json` son archivos anteriores sin uso en la entrada activa.
`refresh_presentation.py` regenera la presentación Blender/GLB/PNG, pero no actualiza los JPEG optimizados automáticamente.
`render_architectural.py` produce las tres escenas arquitectónicas de la galería (no guarda el `.blend`; `--quick` para iterar, sin argumento = 4K final).
No uses `export_web.py` ni `render_and_accept.py` antiguos sobre la revisión actual.

Desde `web/`:

```powershell
npm ci
npm test
npm run format:check
npm run screenshots -- nueva-ronda
npm run perf
```

Playwright necesita Chromium instalado (`npx playwright install chromium`). El servidor debe estar activo.
`npm run perf` mide cadencia de requestAnimationFrame y recursos; no equivale a FPS dibujados ni rendimiento de tu GPU.
Vercel sirve `web/` desde la raíz. Producción desplegada y probada: https://rainlab-northsky.vercel.app/.

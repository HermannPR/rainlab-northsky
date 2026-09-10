# Base de transferencia — RainLab Northsky

> **ESTADO · VIGENTE** — 2026-09-10 · Documento vivo, pero **no es el handoff de trabajo**.
> Es el punto de partida para **otro producto distinto**, no las tareas en curso. Para lo que hay
> que hacer ahora mismo, el handoff activo es `HANDOFF_ASTRA_BIORETENTION_REVIEW.md` (2026-09-10).

Fecha de corte: 2026-09-10. Este documento describe lo que existe en el equipo y en el repositorio `rainlab-northsky` para usarlo como punto de partida de **otro producto, otro modelo Blender, otra presentación web y otro dominio**. No presupone que el siguiente producto sea una variante de RainLab.

El resultado actual es un prototipo digital de un módulo de captación pluvial, depósito y riego para un arándano Northsky. Es una presentación de diseño: no es un plano de fabricación, una simulación hidráulica validada, ni un sistema conectado a hardware.

## Decisión de partida

No modificar directamente la versión existente al comenzar el nuevo producto. Hay tres piezas distintas que se pueden reutilizar en distinto grado:

| Pieza | Estado | Cuándo reutilizarla |
|---|---|---|
| Modelo maestro | `deliverables/RainLab_Northsky_v1.blend` | Si la nueva propuesta conserva la arquitectura del producto o alguno de sus componentes. |
| Video | `deliverables/video/RainLab_Northsky_Promo_v01.blend` + `RainLab_Promo_Preview_v03.mp4` | Si se conserva la narrativa producto → interior → componentes → contexto. |
| Sitio web | `web/` | Si se conserva el patrón de visor 3D inmersivo y capítulos editoriales. |

Para un producto diferente, la forma segura es crear un repositorio y un proyecto Vercel nuevos, copiar únicamente los activos elegidos y cambiar los prefijos, metadatos, copy, imágenes y dominio. La instalación publicada actual debe quedar intacta.

## Inventario verificable

### Modelo Blender

| Archivo | Papel | Observación |
|---|---|---|
| `deliverables/RainLab_Northsky_v1.blend` | Maestro editable actual | Blender 5.2.1 LTS; escena principal `RAINLAB_SCENE`. Es un archivo local sin seguimiento Git en este corte, por lo que debe respaldarse junto al nuevo proyecto. |
| `deliverables/RainLab_Northsky_before_presentation.blend` | Respaldo previo a la presentación | Útil sólo para comparar una revisión anterior. |
| `scripts/build_rainlab.py` | Generador idempotente del maestro | Construye y actualiza objetos `RAINLAB_`. Es el punto de partida si se conserva la lógica paramétrica. |
| `scripts/blender_controls.py` | Controles de Blender | Expone vistas y estados DEMO dentro de Blender. |
| `config/rainlab_parameters.json` | Parámetros numéricos base | Fuente legible por máquina para las cotas y estados DEMO. |
| `config/rainlab_presentation_revision.json` | Ajuste posterior de presentación | Declara grava 425–455 mm y suelo 455–775 mm. |
| `specification/RainLab_Northsky_Especificacion_Blender_MCP.md` | Especificación extensa | La fuente conceptual y dimensional original; debe reemplazarse por una especificación nueva antes de alterar cotas del producto nuevo. |

El modelo se revisó y reabrió con Blender 5.2.1 LTS. El informe `reports/acceptance-tests.md` registra 13/13 pruebas aprobadas para la revisión base. La actualización visual posterior confirma cuerpo 800 × 600 × 800 mm y suelo de 320 mm con grava de 30 mm en `reports/presentation-revision.json`.

### Renders y activos de la página

Los masters PNG de render viven en `deliverables/renders/`. La página usa versiones JPEG comprimidas en `web/public/web/`. Hay doce capítulos editoriales: exterior, corte, hidráulica, sensores, explosión, planta, elevación, hotel, plaza, contexto arquitectónico, sistema modular/tamaños e impacto.

El modelo para el navegador es `web/public/rainlab-northsky.glb` (~7.6 MB). Es una exportación visual: no sustituye el `.blend`, sus colecciones, sus scripts ni sus controles.

### Video

| Archivo | Estado |
|---|---|
| `deliverables/video/RainLab_Northsky_Promo_v01.blend` | Fuente editable actual del video. Contiene los parches r23 y r24. |
| `deliverables/video/RainLab_Promo_Preview_v03.mp4` | Última previsualización: 960 × 540, 24 fps, 720 fotogramas, 30 s, sin audio. |
| `scripts/video/build_promo.py` | Generador de la base del video a partir del maestro. |
| `scripts/video/patch_promo_r23.py` | Corrige el movimiento de carcasa y añade el final visual S/M/L. |
| `scripts/video/patch_promo_r24.py` | Elimina texto 3D duplicado, corrige solapes de agua y geometría, y anima la entrada de instancias. |
| `scripts/video/render_preview.py` | Render por fotogramas; conserva PNG existentes para reanudar tras un corte. |
| `scripts/video/encode_preview.py` | Crea la versión `v03` con títulos 2D y fundidos entre planos. |
| `reports/video/README.md` | Guía corta del pipeline de video. |

La fuente de video contiene ocho cámaras, marcadores de timeline y objetos con prefijo `RAINLAB_VIDEO_`. El video es una **previsualización aprobable**, no un master final 1080p. Antes de un render final se debe revisar ritmo, textos, encuadres, material del agua y audio.

## Qué representa el producto actual

### Geometría, capas y datos de demostración

El cuerpo exterior es un gabinete de 800 × 600 × 800 mm. La escena trabaja internamente en metros; la especificación y el JSON expresan las cotas maestras en milímetros.

| Zona | Cota / decisión actual |
|---|---|
| Cuerpo | 800 × 600 × 800 mm; base de 50 mm. |
| Depósito interior nominal | 750 × 550 × 290 mm; fondo a Z=55 mm. |
| Agua DEMO | 200 mm de altura sobre el fondo; Z=255 mm; 82.5 L geométricos brutos. |
| Grava | 30 mm, Z=425…455 mm. |
| Sustrato | 320 mm, Z=455…775 mm; volumen bruto de referencia 93.184 L. |
| Cobertura y margen | Mulch 775…790 mm; freeboard 790…800 mm en la especificación base. |
| EC-5 | Envolvente 89 × 7 × 18 mm; geometría simplificada de cabeza y dos púas. |
| OTT PLS | Variante asumida estándar de 195 × Ø22 mm; la elección comercial real queda por confirmar. |
| Bomba | Envolvente conceptual 100 × 80 × 80 mm; sin SKU ni desempeño confirmado. |

La especificación original todavía incluye una capa de suelo de 350 mm. La revisión de presentación vigente manda 320 mm de suelo + 30 mm de grava. Para el nuevo producto no se deben mezclar ambas cifras: el documento de requisitos nuevo debe declarar una sola tabla de capas y una sola fuente numérica.

El estado es `DEMO` y `hardware_writes_enabled = false`. Datos de sensores, caudales, umbrales y alarmas son demostrativos salvo que se documente explícitamente un origen medido. No convertirlos en afirmaciones de rendimiento comercial.

### Colecciones, nombres y vistas en Blender

La convención de nombres es el contrato entre Blender, exportación GLB y visor. En el producto actual los objetos y colecciones propios empiezan por `RAINLAB_`.

Colecciones funcionales principales:

| Colección | Contenido |
|---|---|
| `RAINLAB_01_BODY` | Carcasa y paneles. |
| `RAINLAB_02_TANK` | Depósito, agua, rebosaderos, guía y elementos internos. |
| `RAINLAB_03_ROOT_ZONE` | Sustrato, grava, drenaje, geotextil, cassette. |
| `RAINLAB_04_HYDRAULICS` | Bomba, tubería, filtro, válvula y anillo de goteo. |
| `RAINLAB_05_SENSORS` | EC-5, PLS, guías y cables. |
| `RAINLAB_06_ELECTRICAL` | Caja electrónica y desecante conceptual. |
| `RAINLAB_07_PLANT` y `RAINLAB_07_ROOTS` | Vegetación y raíces ilustrativas. |
| `RAINLAB_11_CAMERAS_LIGHTS` | Cámaras y luces de presentación. |
| `RAINLAB_13_EXPLODED` | Configuración de despiece. |

Los objetos llevan propiedades y etiquetas de vistas; `refresh_presentation.py` usa las vistas `exterior` y `cutaway`. No renombrar piezas que usa la web sin actualizar `web/public/presentation.json` y comprobar la exportación GLB.

Vistas de producto existentes: exterior, corte funcional, planta, alzado, explosión, detalle de sensores, hidráulica, hotel y plaza. Los renders arquitectónicos adicionales son `arch-hero`, `arch-system` y `arch-impact`.

### Materiales y lenguaje visual que ya funciona

El exterior es carbón/antracita; el sustrato y la corteza son orgánicos; el agua es azul verdosa. En la web, ámbar `#FFC63F` significa pieza seleccionada y verde claro `#9CC47E` significa relación/origen de una pieza extraída. Ese idioma visual debe conservarse sólo si sigue teniendo sentido para el siguiente producto.

El agua de la web usa un shader ligero: Fresnel, transparencia frontal y ondas analíticas superficiales. No es refracción volumétrica. El agua del video combina transparencia Fresnel, malla superficial ondulada, gotas y anillos de impacto; tampoco es una simulación CFD.

## Página web actual

La versión pública actual es [rainlab-northsky.vercel.app](https://rainlab-northsky.vercel.app/). El despliegue usa la carpeta `web/` como directorio de salida de Vercel.

### Arquitectura activa

| Archivo | Responsabilidad |
|---|---|
| `web/index.html` | Estructura de visor, navegación y documentación. Carga `viewer.js`. |
| `web/viewer.js` | Aplicación Three.js 0.180: GLB, fases, cámara, selección, agua, ciclo, rendimiento y accesibilidad. |
| `web/immersive.css` | Diseño del visor y capítulos editoriales, responsive y fondo blueprint. |
| `web/public/presentation.json` | Contenido: fases, cámaras, piezas y doce capítulos de la galería. |
| `web/public/rainlab-northsky.glb` | Modelo 3D que carga el navegador. |
| `web/public/web/*.jpg` | Imágenes comprimidas que usan los capítulos. |
| `web/public/logo.png` | Logo con transparencia. |
| `web/package.json` | Servidor local, pruebas, Prettier y dependencia de Three.js. |

`web/app.js`, `web/styles.css` y `web/public/hotspots.json` son una implementación anterior y no forman parte de la entrada activa. No se deben usar como base salvo que se decida rescatar una idea específica.

La web carga Three.js desde jsDelivr mediante import map. Por eso el visor necesita internet aunque el GLB sea local. Para un nuevo sitio se puede mantener esta decisión o empaquetar Three.js localmente; debe ser una elección explícita de rendimiento, disponibilidad y mantenimiento.

### Interacción y narrativa actual

El visor ocupa la primera pantalla. Arrastrar rota el producto; la rueda no hace zoom; flechas y la navegación superior cambian de fase. Un stepper de scroll salta entre la parte superior del visor y la documentación para que el scroll no quede a mitad de la simulación 3D. `prefers-reduced-motion` reduce los movimientos continuos.

Fases actuales:

1. Vista general.
2. Northsky y sustrato.
3. Drenaje por capas.
4. Depósito de agua.
5. Bomba y riego.
6. Sensor METER EC-5.
7. Sensor OTT PLS.
8. Rebosaderos, con cámara frontal perpendicular para mostrar ambos.
9. Electrónica y desecante.
10. Cómo funciona: recorrido diagramático lluvia → sustrato → drenaje → depósito → bomba → goteo.

El cargador inicial precalienta los shaders de las variantes transparentes para evitar el tirón del primer cambio de escena. El viewer limita DPR a 1.5, detiene la animación cuando no es visible y evita trabajo de sombras innecesario. Las pruebas anteriores midieron el primer cambio a bomba de ~1358 ms a ~72 ms en el entorno de prueba; no se debe prometer esa cifra en otra GPU o móvil sin medirla de nuevo.

La documentación inferior está organizada como capítulos grandes de imagen + texto. Los renders no llevan información microscópica incrustada; los datos se presentan con HTML al lado. Es una decisión reutilizable: imágenes limpias, copy editable y accesible fuera de la imagen.

## Video actual

La previsualización v03 dura 30 segundos y sigue esta secuencia:

| Tiempo | Cámara / intención |
|---|---|
| 0–4 s | Órbita corta del producto completo. |
| 4–10 s | Despiece mientras la cámara cruza lateralmente. |
| 10–12.5 s | Primer plano EC-5. |
| 12.5–15 s | Primer plano OTT PLS. |
| 15–17.5 s | Bomba y riego. |
| 17.5–21.5 s | Gotas hacia el depósito, ondas y transparencia. |
| 21.5–25 s | Reensamblaje y módulos. |
| 25–30 s | Aplicación de hospitality / composición S, M y L. |

La cámara, el despiece y los objetos móviles se controlan con empties `RAINLAB_VIDEO_SHELL`, `PLANT`, `GRAVEL`, `SUPPORT`, `CASSETTE`, `EC5`, `PLS` y `PUMP`. Las curvas de animación usan Bézier auto-clamped: acelera y asienta sin sobrepasar piezas. Los títulos viven en FFmpeg y no en la escena, para evitar que la geometría los oculte o que proyecten sombras.

El final S/M/L del video es **una licencia visual**: S es 0.72× del módulo y L se estira 1.6× en X. Eso contradice una decisión anterior de mostrar unidades de tamaño fijo. Para el producto nuevo hay que elegir una de estas dos opciones y documentarla: familias realmente dimensionadas con ingeniería propia, o repetición de módulos idénticos sin escalado.

Las modificaciones r23/r24 se aplicaron directamente al `.blend` de video. Volver a ejecutar sólo `build_promo.py` regenera una base y puede perder esos ajustes. Para reproducir exactamente la versión v03: guardar una copia del `.blend` actual, ejecutar primero r23 y después r24 sobre la copia, renderizar los 720 PNG y ejecutar `encode_preview.py`. `run_preview.ps1` apunta a una ruta de recuperación anterior y no debe considerarse el comando canónico sin revisarlo.

## Lo que está congelado y lo que puede cambiar

El visor RainLab fue aceptado como entrega visual tras la ronda r21. Trátalo como referencia, no como una plantilla que deba conservarse sin pensar.

Se puede reutilizar con seguridad: el patrón de objetos con prefijo, generador reproducible, exportación GLB, presentación por JSON, visor inmersivo, separación entre renders limpios y copy HTML, pruebas de navegador, y despliegue estático en Vercel.

Se debe redefinir para el producto nuevo: identidad, nombre, dominio, requisitos, dimensiones, materiales, cámara, fases, mensajes, imágenes, modelo GLB, metadatos, accesibilidad, licencia de audio/fuentes y cualquier afirmación técnica.

No transferir como hechos: capacidades hidráulicas, disponibilidad comercial de sensores, caudal de bomba, autonomía, calibración, captura efectiva de lluvia, certificaciones, o que los contextos hotel/plaza sean instalaciones realizadas.

## Crear una copia para un nuevo producto

### 1. Crear un espacio aislado

1. Crear una carpeta y repositorio nuevos, por ejemplo `nuevo-producto/`.
2. Copiar los archivos que se hayan elegido como base; no copiar `.git`, `.vercel`, `node_modules`, cachés, `test-results` ni `playwright-report`.
3. Guardar el Blender nuevo como `deliverables/<NuevoProducto>_v01.blend` antes de editarlo.
4. Elegir un prefijo nuevo, por ejemplo `NUEVO_`, y usarlo para todas las colecciones, objetos, materiales, cámaras y metadatos generados.
5. Crear desde el inicio una especificación Markdown y un JSON de parámetros nuevos. Ningún número del producto anterior debe sobrevivir por accidente.

Conviene guardar junto a la copia un archivo `BASELINE_ORIGIN.md` con el hash del `.blend` y del GLB origen, fecha, licencia de los activos y una lista explícita de elementos que sí se reutilizan.

### 2. Flujo con Blender MCP

Antes de modificar una escena con MCP:

1. Leer `AGENTS.md`, el handoff, la nueva especificación y las referencias visuales.
2. Abrir la copia, comprobar versión de Blender, escena y unidades.
3. Hacer un smoke test reversible: crear un cubo temporal con el prefijo nuevo, capturar viewport y eliminar sólo ese cubo.
4. Trabajar en metros dentro de Blender y convertir los milímetros por `0.001`.
5. Limitar cambios a colecciones y objetos del prefijo nuevo. No habilitar escrituras a hardware.
6. Después de cada hito: guardar, cerrar/reabrir, inspeccionar objetos/cámaras/propiedades y renderizar las vistas críticas.

El equipo tiene Blender portable en `../tools/blender-5.2.1-windows-x64/blender.exe`, FFmpeg 8.1, Node 24.14 y npm 11.11. La Radeon Pro 560X no dispone del backend HIP actual de Cycles; usar EEVEE para iterar y sólo usar Cycles CPU si su tiempo se acepta conscientemente.

### 3. Exportar el nuevo visor

1. Mantener nombres estables de piezas o actualizar las referencias en el JSON y `viewer.js` al mismo tiempo.
2. Exportar un GLB nuevo a `web/public/<nuevo-producto>.glb` desde una escena limpia de referencias, cotas y helpers que no deban llegar al navegador.
3. Generar masters en `deliverables/renders/` y derivados web optimizados en `web/public/web/`.
4. Reemplazar `presentation.json`: fases, cámaras, piezas, textos, capítulos, tablas y enlaces de imágenes.
5. Cambiar `<title>`, logo, textos alternativos, descripción y copy de seguridad en `index.html`.
6. Ejecutar `npm ci`, `npm test`, `npm run format:check` y, cuando aplique, `npm run screenshots -- <nombre-ronda>` desde `web/`.

Si el nuevo producto cambia de narrativa de forma sustancial, es mejor simplificar `viewer.js` que intentar conservar fases, efectos o datos que ya no tienen sentido. Reutilizar un sistema no significa conservar su complejidad sin necesidad.

## Desplegar una web nueva en Vercel y conectar dominio propio

El actual `.vercel/project.json` enlaza el repositorio a **rainlab-northsky**. No copiarlo: enlazaría cambios del producto nuevo al proyecto publicado existente.

1. Dentro del repositorio nuevo, conservar o adaptar `vercel.json` para que `outputDirectory` apunte a la carpeta que contiene la web final. En la base actual es `web` y no hay build step.
2. Instalar/usar Vercel CLI bajo la cuenta autorizada. En este equipo el comando global no está disponible en este corte; se puede usar `npx vercel@<versión>`, o instalar la CLI y hacer login en la cuenta correcta.
3. Ejecutar `npx vercel link` en el repositorio nuevo y crear **un proyecto Vercel nuevo**. Esto crea un `.vercel/` nuevo, que sigue gitignored.
4. Publicar primero un preview y verificar HTML, GLB, fuentes, imágenes, navegación, móvil y reduced-motion desde la URL de preview.
5. Cuando la revisión esté aprobada, ejecutar `npx vercel deploy --prod` desde la raíz. La publicación es una acción externa: comprobar la URL resultante antes de mover el dominio.
6. En Vercel, añadir el dominio nuevo al proyecto nuevo. En el proveedor DNS, aplicar exactamente los registros que indique Vercel; verificar la propagación y HTTPS.
7. Configurar título, descripción Open Graph, favicon, redirects si existen y la URL canónica. Probar la URL pública en escritorio y móvil.

El dominio, la cuenta Vercel y los cambios DNS no se pueden decidir ni ejecutar por inferencia: deben venir indicados en el brief del nuevo producto.

## Lista de controles antes de declarar una nueva versión

- [ ] Especificación y JSON de parámetros nuevos, coherentes entre sí.
- [ ] Copia Blender con un prefijo propio y fuentes editables.
- [ ] Unidades, dimensiones, estado DEMO/hardware y avisos validados.
- [ ] Guardado, cierre/reapertura e inspección de la escena realizados.
- [ ] GLB nuevo carga en navegador sin errores y mantiene los nombres que necesita la interacción.
- [ ] Renders y texto concuerdan; cifras legibles están en HTML, no sólo dentro de imágenes.
- [ ] Pruebas web y revisión responsive superadas.
- [ ] Preview de video revisada antes de invertir en render final; audio y derechos resueltos.
- [ ] Proyecto Vercel y dominio independientes del proyecto RainLab.
- [ ] URL pública, assets y metadatos verificados tras deploy.

## Brief que puedes devolver para iniciar el siguiente producto

Copia este bloque a un Markdown nuevo, complétalo y devuélvemelo. Con eso podré planear y ejecutar el modelo con Blender MCP y la web nueva sin tener que adivinar requisitos.

```md
# Brief — [Nombre del producto]

## 1. Objetivo
- Qué es el producto:
- Usuario o cliente final:
- Problema que resuelve:
- Resultado que debe provocar la presentación:
- Qué parte de RainLab se reutiliza: [ninguna / modelo / lógica / estética / visor / video / renders]

## 2. Alcance y límites
- ¿Es conceptual, prototipo funcional o producto fabricable?
- Afirmaciones técnicas que sí se pueden hacer:
- Afirmaciones que no se deben hacer:
- Hardware, sensores o marcas que son definitivos:
- Hardware, sensores o marcas aún provisionales:
- Restricciones de seguridad, legales, sostenibilidad o marca:

## 3. Geometría y Blender
- Unidades de entrada: [mm / cm / m]
- Dimensiones globales obligatorias:
- Lista de componentes y sus dimensiones:
- Componentes móviles y movimiento deseado:
- Materiales, colores, acabados y referencias:
- Qué se ve por fuera y qué se muestra sólo en corte/despiece:
- Nivel de realismo deseado: [conceptual / producto premium / fotorrealista]
- Referencias visuales adjuntas y qué tomar de cada una:
- Nombre de escena y prefijo de objetos deseado:

## 4. Datos y veracidad
- Datos medidos disponibles:
- Datos demostrativos permitidos:
- Valores que deben quedar como “por confirmar”:
- Idioma de cotas y etiquetas:

## 5. Renders y video
- Renders necesarios, relación de aspecto y resolución:
- Contextos: [estudio / hotel / plaza / oficina / otro]
- Video: [no / sí]
- Duración, formato, fps y resolución del video:
- Secuencia narrativa deseada:
- Movimientos de cámara deseados:
- ¿Habrá voz, música o sólo sonido ambiente? Indicar licencia/activos.
- Elementos que no deben aparecer:

## 6. Página web
- Nombre de marca y logotipo:
- Dominio final:
- Cuenta/equipo Vercel autorizado:
- Idiomas de la página:
- Secciones y orden narrativo:
- ¿Habrá visor 3D? Si sí: fases, piezas clicables y comportamiento de scroll.
- ¿Qué información debe vivir en HTML y cuál puede vivir en una imagen?
- Estilo: tipografía, paleta, tono editorial y referencias:
- Requisitos de accesibilidad, móvil y rendimiento:

## 7. Entrega y aprobación
- Fecha objetivo:
- Qué archivos deben entregarse:
- Qué debe revisarse primero: [modelo / renders / preview de video / web / deploy]
- Quién aprueba el render final y el despliegue:
- Riesgos o dudas abiertas:
```

## Lectura mínima para el siguiente agente

Antes de hacer cambios en la copia del producto, leer en este orden:

1. Este documento y el brief nuevo completo.
2. `AGENTS.md` y `HANDOFF.md`.
3. La nueva especificación y su JSON, no sólo las referencias visuales.
4. `QUICK_START.md` y `WINDOWS_SETUP.md` para abrir Blender/MCP y el visor.
5. `web/public/presentation.json`, `web/viewer.js` y `web/immersive.css` si se reutiliza la página.
6. `reports/video/README.md`, `scripts/video/build_promo.py`, r23 y r24 si se reutiliza el video.

Así queda clara la frontera: RainLab Northsky se conserva como referencia funcional y visual; el siguiente producto obtiene su propia fuente de verdad, sus propios activos y su propio despliegue.

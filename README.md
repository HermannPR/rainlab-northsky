# RainLab

Modelos digitales paramétricos de dos productos RainLab. Se construyen en Blender
por script, se renderizan en Cycles y se publican como visores 3D en vivo.

**[RainLab Bioretention →](https://bioretention.vercel.app/)** · la familia S/M/L.
**[RainLab Northsky →](https://rainlab-northsky.vercel.app/)** · el módulo original.

<img src="web/bioretention/assets/exterior.webp" alt="RainLab Bioretention: carcasa antracita, vegetación sin flores y conexiones laterales" width="880">

---

## RainLab Bioretention

Un sistema modular pasivo de biorretención para plazas, terrazas y patios. Recoge
el agua de lluvia donde cae, la hace pasar por un sustrato plantado y la almacena
temporalmente antes de devolverla de forma regulada al drenaje urbano. **Sin
bombas, sensores ni suministro eléctrico**: el gradiente hace todo el trabajo.

Seis capas en 60 cm de altura. La vegetación y el sustrato (280 mm) realizan la
función biológica; debajo, la transición (10 mm) y la grava de drenaje (80 mm)
conducen el agua a la cámara inferior (140 mm), donde se almacena antes de su
descarga.

| | | |
|:---:|:---:|:---:|
| <img src="web/bioretention/assets/cutaway.webp" width="270"> | <img src="web/bioretention/assets/exploded.webp" width="270"> | <img src="web/bioretention/assets/maintenance.webp" width="270"> |
| **Sección** · las seis capas y la cámara | **Componentes** · se extraen sin desmontar | **Mantenimiento** · todo se hace desde arriba |

### Tres tamaños, el mismo sistema

| | S | M | L |
|---|---|---|---|
| **En planta** | 0,80 × 0,80 m | 1,20 × 0,80 m | 1,60 × 1,00 m |
| **Altura** | 0,60 m | 0,60 m | 0,60 m |
| **Almacenamiento de referencia** | 40 L | 75 L | 150 L |

<img src="web/bioretention/assets/family.webp" alt="Los tres tamaños RainLab Bioretention, S, M y L, alineados a la misma altura" width="880">

Las dimensiones en planta cambian según la configuración; la altura y el principio
de funcionamiento se mantienen en toda la familia. Las unidades se conectan en
línea para formar configuraciones de mayor longitud.

<img src="web/bioretention/assets/connection.webp" alt="Dos módulos RainLab Bioretention alineados y unidos por su conexión lateral" width="880">

---

## RainLab Northsky

El módulo original: un jardín que recoge agua y la devuelve a la planta mediante
riego por goteo. La unidad de construcción es siempre la misma —800 × 600 × 800 mm,
0,2912 m² de cultivo, depósito de 300 mm, bomba y sensores—; los tamaños no son
tres productos distintos, sino tres maneras de componerla.

| | | |
|:---:|:---:|:---:|
| <img src="web/public/web/exterior.jpg" width="270"> | <img src="web/public/web/cutaway.jpg" width="270"> | <img src="web/public/web/exploded.jpg" width="270"> |
| **Exterior** · carcasa gris carbón | **Corte** · sustrato, grava, drenaje y depósito | **Despiece** · tapas, cassette, bomba y sonda |
| <img src="web/public/web/hydraulics.jpg" width="270"> | <img src="web/public/web/elevation.jpg" width="270"> | <img src="web/public/web/top.jpg" width="270"> |
| **Hidráulica** · el circuito de riego | **Alzado** · referencias de altura | **Planta** · envolvente y corredor técnico |

El visor de Northsky recorre el modelo en diez fases —del jardín completo al
despiece del cassette, la bomba, la sonda de nivel y el ciclo del agua en bucle—
con la instrumentación EC-5 y OTT PLS representada a partir de sus hojas técnicas.

| | | |
|:---:|:---:|:---:|
| <img src="web/public/web/hotel.jpg" width="270"> | <img src="web/public/web/plaza.jpg" width="270"> | <img src="web/public/web/arch-system.jpg" width="270"> |
| **Hotel** · módulos junto a una terraza | **Plaza** · agrupaciones en espacio público | **Sistema** · la unidad en conjunto |

---

## Cómo está hecho

El `.blend` no se edita a mano: lo genera un script de Blender idempotente, y de
esa escena salen tanto los renders como los GLB que carga el visor. Los modelos se
exportan a glTF y los stills se renderizan desde la misma escena, de modo que lo
que se ve en el visor es la misma geometría que la de las imágenes que tiene al
lado.

> **En Bioretention esto no se cumple del todo, y se sabe.** El visor carga GLB
> exportados de la copia de estudio (`Studio_v02`), con 17.024 triángulos por mata;
> las fotos de la página salen de la copia base (`v01`), con 2.544–2.992. La página
> enseña plantas viejas junto a un visor con plantas nuevas. Arreglarlo no es
> cambiar una ruta —ninguna de las seis cámaras coincide y los stills de estudio son
> opacos donde la página necesita alfa—, y quedó **fuera del alcance** del cierre.

El visor de Bioretention es autocontenido: lleva three.js vendorizado y no depende
de ninguna CDN. El de Northsky lo carga desde jsdelivr.

```
config/              Parámetros maestros legibles por máquina
deliverables/        Proyecto .blend, exportaciones y renders finales
references/          Imagen conceptual y referencias visuales
reports/             Registro real de pruebas y verificación
scripts/             Scripts generadores de Blender y de exportación
specification/       Especificación dimensional y técnica autorizada
web/                 Visor Northsky (raíz) y página de Bioretention (bioretention/)
```

Los dos visores se conducen con Playwright. Las suites comprueban geometría real,
encuadre y órbita, no sólo que la página cargue:

```powershell
cd web
npm run preview                      # sirve en 4173
npm test                             # suite de Northsky
npm run test:bioretention            # 51 comprobaciones del visor de Bioretention (50 pasan)
node perf-bioretention.cjs           # triángulos, draw calls y ms/frame por variante
```

`perf-bioretention.cjs` fuerza la GPU real con `--use-angle=d3d11`: Chromium en
headless cae en SwiftShader y sus números no dirían nada del usuario.

---

## Estado y alcance

Ambos productos son **conceptos digitales**. No hay instalaciones realizadas ni
prestaciones certificadas, y las cotas son una propuesta de diseño, no planos
aprobados para fabricación.

- **Bioretention** — los volúmenes son valores de referencia para comparar
  configuraciones. La capacidad útil y el caudal de descarga se definirán durante
  el dimensionamiento hidráulico. La mezcla vegetal es ilustrativa y la selección
  final está pendiente, igual que la conexión hidráulica entre módulos.
- **Northsky** — la grava es una revisión visual del diseño y no representa un
  sistema hortícola validado. Las dimensiones de los equipos sin referencia
  comercial son provisionales; las de la instrumentación provienen de las hojas
  técnicas de METER EC-5 y OTT PLS. Las propuestas de implantación (hotel, plaza,
  atrio) no suponen tuberías comunes entre módulos.

El informe de aceptación de Bioretention está en
`reports/bioretention-website-acceptance.md` y el de Northsky en
`reports/acceptance-tests.md`.

## Cierre de Bioretention — 2026-09-11

**RainLab Bioretention se cierra el 2026-09-11.** Lo publicado es
<https://bioretention.vercel.app/>, en el commit `dc151bf`. El cierre no añade
funcionalidad: fija lo que queda dentro y lo que queda fuera.

Queda **fuera de alcance, por decisión y con motivo**, no por olvido:

- **Trabajo móvil** — excluido desde el principio; la página no se diseñó para móvil.
- **Vídeo horizontal de 30 s** — nunca entró en el alcance acordado.
- **Moneda de inversión y VPN** — no viene indicada en las láminas de origen. No se
  inventa un símbolo que la fuente no da.
- **Diferencia de 9 en la inversión** — la lámina publica 370.665 y el desglose suma
  370.656. Se conserva el total publicado.
- **CTA y ficha técnica descargable** — bloqueados por datos que no existen: no hay
  precio ni rendimiento certificado, y no se fabrican.
- **Desborde horizontal a 390 px** — la única comprobación roja de la suite. Medida y
  preexistente; entra con las secciones de costos y selector.

Queda **abierto como cambio futuro**, y no es lo mismo: la vegetación de las fotos no
es la del visor, como se explica en «Cómo está hecho». Se descubrió midiendo, no es
deuda antigua.

El registro completo —mediciones, motivos y criterios de cierre— vive en la base de
conocimiento del proyecto, nodo `rainlab-biorretention-cierre`.

## Reanudar desde Windows

1. Clona este repositorio.
2. Lee `WINDOWS_SETUP.md` y completa el smoke test del MCP de Blender.
3. Estado de la obra y próximos pasos: `NEXT_STEPS.md`.
4. Entorno de producción: Windows, Blender 5.2.1 LTS x64, MCP oficial de Blender.

No se debe afirmar que un `.blend` o unos renders existen hasta generarlos,
inspeccionarlos, reabrir el proyecto y ejecutar los criterios de aceptación del
apartado 13 de la especificación.

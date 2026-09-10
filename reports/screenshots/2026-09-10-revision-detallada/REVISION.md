# RainLab Bioretention — todo lo que hay que revisar

Documento único para la revisión. Recoge, en orden: qué es el producto, cómo
mirarlo, **todo el texto que lee un visitante**, y al final las preguntas
concretas. No hace falta abrir el navegador para juzgar los textos, ni abrir el
código para juzgar lo visual.

Es la segunda ronda sobre el mismo producto: la primera está en
`../2026-09-10-check-predeploy/`. Lo de aquí es el estado **después** de los
arreglos que se pidieron.

> **La sección 3 está regenerada** el 2026-09-10 a partir de la página, después
> de aplicar la devolución de la revisión: titulares nuevos —el repaso encontró
> cuatro que partían en tres y cuatro líneas en su columna, no en dos— y el
> «restringidor» de la ficha corregido a «regulador de caudal». Las secciones 4
> y 7 son las preguntas que se respondieron en esa revisión y se dejan tal como
> se enviaron; lo que valía entonces puede no valer ahora.

> Sustituye a `PROMPT.md` y absorbe `CONTENIDO.md`, que siguen en la carpeta
> como registro. Si algo de lo que dicen discrepa de este documento, manda este.

---

## Índice

1. [El producto](#1-el-producto)
2. [Cómo mirarlo](#2-cómo-mirarlo)
3. [**Todo el texto de la página**](#3-todo-el-texto-de-la-página)
4. [**Revisión de textos: las 7 preguntas**](#4-revisión-de-textos-las-7-preguntas)
5. [Qué cambió desde la última ronda](#5-qué-cambió-desde-la-última-ronda)
6. [Lo que no está hecho, y por qué](#6-lo-que-no-está-hecho-y-por-qué)
7. [**Revisión visual: las 8 preguntas**](#7-revisión-visual-las-8-preguntas)
8. [Notas y límites](#8-notas-y-límites)

---

## 1. El producto

**RainLab Bioretention** es un sistema modular pasivo de biorretención para
plazas, terrazas y patios. El agua de lluvia se infiltra a través de un sustrato
plantado, se almacena temporalmente en una cámara inferior y se devuelve al
drenaje urbano mediante una salida regulada. **Sin bombas, sin sensores y sin
suministro eléctrico**: el agua se mueve por gravedad.

El módulo mide **0,60 m de alto** en toda la familia; lo que cambia entre
tamaños es el largo y el ancho.

| Tamaño | Largo | Ancho | Alto | Vol. de referencia |
|---|---|---|---|---|
| S | 80 cm | 80 cm | 60 cm | ≈ 40 L |
| **M** · el de referencia | 120 cm | 80 cm | 60 cm | ≈ 75 L |
| L | 160 cm | 100 cm | 60 cm | ≈ 150 L |

Son tres **tamaños**, no tres productos: misma sección, mismo principio, misma
altura. Encima llevan vegetación; debajo, un recorrido de seis capas.

Es un **concepto digital**, y eso importa para lo que se puede escribir en la
página: no hay instalaciones construidas ni prestaciones certificadas, la
selección vegetal es ilustrativa y el dimensionado hidráulico está pendiente. La
página lo dice en varios sitios a propósito.

---

## 2. Cómo mirarlo

| Qué | Dónde |
|---|---|
| **Los renders en alta, con zoom** | **`galeria.html`** (doble clic) |
| La página, congelada | `01-primera-pantalla.png` … `16-ficha.png` |
| La página en Chrome real | `chrome-01-heroe.png` … `chrome-05-tamanos.png` + `auditoria.json` |
| Las tomas de las decisiones de encuadre | `../2026-09-10-encuadre-L/` |

**La galería** abre los seis maestros a 3200 × 2400, tal como salen del
`.blend`. Rueda para acercar, arrastrar para mover, doble clic para alternar
entre «entera» y «tamaño real», flechas para pasar de uno a otro, `Esc` para
salir. El fondo se puede cambiar entre oscuro, claro y damero: los maestros
conservan el relleno transparente, y en damero se ve exactamente cuánto es.
Necesita que la carpeta del proyecto esté entera, porque lee los PNG de
`deliverables/` por ruta relativa.

Las tomas de página están a **1920 × 1080**, que es la resolución de referencia.
Las `chrome-*` están hechas con **Chrome 152 real** por CDP, no con el Chromium
de Playwright: el rasterizado de fuentes cambia entre los dos y conviene ver el
render de un navegador de verdad.

La versión desplegada es anterior a estos cambios; **no la uses como
referencia**, mira las capturas.

> **Aviso sobre las capturas de página.** Las `01…16` y las `chrome-*` se
> tomaron **antes** de la pasada de copy: en las secciones de componentes,
> modularidad, mantenimiento y familia todavía se lee el titular viejo, el que
> partía en tres o cuatro líneas. La sección 3 sí está al día. Para ver el
> estado actual, `node web/probe-copy.cjs` las rehace sin tocar este set.

---

## 3. Todo el texto de la página

Extraído del DOM ya renderizado, en orden de lectura, incluyendo lo que genera
`app.js` (recorrido, tareas, fichas de tamaño y capas) y los textos alternativos
de las imágenes, que son contenido aunque no se vean.

### 3.1 Página de producto

`[enlace]` Saltar al contenido

RainLab

`[enlace]` Anatomía

`[enlace]` El recorrido

`[enlace]` Tamaños

`[enlace]` Mantenimiento

`[enlace]` Ficha técnica

`[aria-label]` Modelo 3D interactivo del módulo. Arrastra para girar, rueda para acercar.

Biorretención modular pasiva

#### La lluvia tiene un lugar mejor.

RainLab recoge el agua de lluvia donde cae, la hace pasar por un sustrato plantado y la almacena temporalmente antes de devolverla de forma regulada al drenaje urbano. Sin bombas, sensores ni suministro eléctrico.

Arrastra para girar · cambia vista y tamaño abajo

`[botón]` Montado

`[botón]` Sección

`[botón]` Explosionado

`[botón]` S

`[botón]` M

`[botón]` L

`[botón]` Restablecer vista

`[enlace]` Ver cómo funciona ↓

Diseñado alrededor de la lluvia

#### Paisaje e infraestructura en un solo módulo.

RainLab integra vegetación y biorretención en una sola pieza. Bajo la superficie plantada, el módulo capta, filtra y almacena temporalmente el agua antes de devolverla al drenaje urbano.

> **[imagen]** RainLab en estudio: carcasa antracita, vegetación sin flores y conexiones laterales.

*RainLab · Bioretention M · 1,20 × 0,80 × 0,60 m*

Anatomía

#### Seis capas en 60 cm de altura.

La vegetación y el sustrato realizan la función biológica. Debajo, las capas de transición y drenaje conducen el agua hacia la cámara inferior, donde se almacena temporalmente antes de su descarga.

Francobordo

50 mm

Sustrato

280 mm

Transición

10 mm

Grava de drenaje

80 mm

Cámara de almacenamiento

140 mm

Base estructural

40 mm

> **[imagen]** Sección del módulo: vegetación sobre sustrato, capa de transición, grava de drenaje y cámara de almacenamiento con dren perforado.

> **[imagen]** Vista explosionada de los componentes desmontables: prefiltro, sustrato, grava, dren perforado, regulador de caudal y tapa de inspección.

Componentes

#### Se extraen sin desmontar.

El prefiltro puede retirarse manualmente y el cartucho regulador se extrae desde la parte superior. Los principales puntos de inspección permanecen accesibles sin desmontar el módulo.

El recorrido del agua

#### Cómo recorre el agua el módulo.

El agua atraviesa ocho etapas desde su ingreso hasta la descarga regulada. El rebosadero funciona de forma independiente como una vía de seguridad cuando el nivel supera la capacidad prevista.

01

##### Lluvia directa

El agua cae sobre la vegetación. La entrada lateral opcional recibe escorrentía a través del prefiltro.

02

##### Prefiltro

Una bandeja extraíble retiene hojas y sedimentos gruesos antes del sustrato.

03

##### Vegetación

Las raíces y la rizosfera intervienen en la filtración mientras la vegetación transpira.

04

##### Sustrato

El medio filtrante retiene partículas finas y parte de los nutrientes.

05

##### Transición

Una capa fina separa el sustrato de la grava y evita que migre hacia abajo.

06

##### Grava de drenaje

El agua ya filtrada desciende y llega al dren perforado.

07

##### Dren y cámara

El tubo recoge el agua y la cámara inferior la guarda temporalmente.

08

##### Salida regulada

Un regulador de caudal controla la velocidad de descarga hacia el drenaje urbano.

↳ rama desde 07

##### Rebosadero

Si el agua supera el nivel previsto, evacua el exceso sin pasar por el regulador de caudal.

Configuraciones

#### Tres tamaños, el mismo sistema.

Las dimensiones en planta cambian según la configuración. La altura de 0,60 m y el principio de funcionamiento se mantienen en toda la familia.

`[botón]` S 0,80 × 0,80 m

`[botón]` M 1,20 × 0,80 m

`[botón]` L 1,60 × 1,00 m

Largo

1,20 m

Ancho

0,80 m

Alto

0,60 m

Constante en toda la familia

Almacenamiento

≈ 75 L

Valor de referencia

Los volúmenes indicados son valores de referencia para comparar configuraciones. La capacidad útil y el caudal de descarga se definirán durante el dimensionamiento hidráulico.

Modularidad

#### Se conectan en línea.

RainLab está diseñado para conectar varias unidades lateralmente y formar configuraciones de mayor longitud. La conexión hidráulica entre módulos forma parte del concepto y permanece pendiente de validación.

> **[imagen]** Dos módulos RainLab alineados y unidos por su conexión lateral.

> **[imagen]** Vista de mantenimiento: prefiltro levantado y cartucho regulador extraído desde la parte superior.

Mantenimiento

#### Todo se hace desde arriba.

Los principales componentes de servicio son accesibles desde arriba. El prefiltro puede retirarse para limpieza y la tapa superior permite inspeccionar el dren y el regulador de caudal.

Levantar la bandeja del prefiltro y vaciarla.

Desenroscar la tapa de inspección superior.

Revisar la T de drenaje y el tubo perforado.

Inspeccionar el regulador de caudal y sustituirlo cuando corresponda.

> **[imagen]** Los tres tamaños RainLab, S, M y L, alineados a la misma altura.

La familia

#### Crece por módulos.

Una unidad puede funcionar de forma independiente o combinarse con otras para adaptarse a espacios de mayor escala. La capacidad del sistema crece añadiendo módulos, sin cambiar el principio de funcionamiento.

`[enlace]` Volver al modelo

`[enlace]` Ficha técnica

RainLab

RainLab Bioretention · Concepto digital. No hay instalaciones realizadas ni prestaciones certificadas. La mezcla vegetal es ilustrativa y la selección final está pendiente.


---

### 3.2 Ficha técnica (`ficha.html`)

`[enlace]` RainLab

`[enlace]` ← Volver al producto

Ficha técnica · v01

#### RainLab Bioretention

Sistema modular pasivo de biorretención para plazas, terrazas y patios. El agua de lluvia se infiltra a través de un sustrato plantado, se almacena temporalmente y se devuelve al drenaje urbano mediante una salida regulada. Sin bombas, sin sensores y sin suministro eléctrico.

#### Dimensiones

Tamaño

Largo

Ancho

Alto

Vol. referencia

S

80 cm

80 cm

60 cm

≈ 40 L

M · referencia

120 cm

80 cm

60 cm

≈ 75 L

L

160 cm

100 cm

60 cm

≈ 150 L

Los volúmenes indicados son valores de referencia para comparar configuraciones. No son una capacidad útil verificada.

#### Capas

Capa

Espesor

Francobordo

50 mm

Sustrato

280 mm

Transición

10 mm

Grava de drenaje

80 mm

Cámara de almacenamiento

140 mm

Base estructural

40 mm

La suma de las capas más la base estructural da la altura total de 0,60 m. No hay ajuste de capa.

#### Componentes

Depósito de borde recto, con base estructural y marco perimetral.

Francobordo de 0,05 m sobre el sustrato.

Medio filtrante plantado, con capa de transición sobre grava de drenaje.

Dren perforado con pendiente hacia la cámara inferior.

Cartucho regulador de caudal extraíble, con tres variantes visuales de flujo.

Rebosadero pasivo independiente del regulador de caudal.

Tapa superior de inspección y limpieza.

Prefiltro de bandeja extraíble.

Conexión lateral entre módulos, con boca ciega cuando no se usa.

#### Estado de validación

Dato

Estado

Dimensiones exteriores

Definidas

Espesor de capas

Definidas

Volumen de almacenamiento

Cifra de referencia

Diámetro del orificio

Pendiente de cálculo

Caudal de salida

Pendiente de cálculo

Balance hidráulico entre módulos

No validado

Selección vegetal

Ilustrativa

Prestaciones certificadas

No verificadas

Este documento describe un concepto digital. No hay instalaciones construidas ni prestaciones certificadas. La selección vegetal definitiva y el dimensionado hidráulico están pendientes.

`[enlace]` ← Volver al producto


---

### 3.3 Textos que solo aparecen cuando algo falla

- Este dispositivo no puede mostrar el modelo 3D.

- No se pudo cargar el modelo 3D.

- No se pudo cargar ese tamaño.

---

## 4. Revisión de textos: las 7 preguntas

El castellano de la página **no termina de sonar natural**. Está escrito con
voluntad de precisión técnica —cada afirmación va acotada, y lo que no está
verificado se dice que no lo está— pero el resultado se lee raro, como
traducido o como escrito por alguien que no habla así.

Lo que se pide, sobre el texto de la sección 3 y sin abrir el navegador:

1. **¿Suena a español de verdad?** Señálense las frases que chirrían, con la
   frase exacta y una propuesta al lado. No hace falta reescribir todo el
   documento: basta con las que delatan.
2. **¿Es creíble como producto?** El registro es el de una marca que ya vende,
   no el de un ejercicio. ¿Hay algo que suene a folleto, a trabajo de clase o a
   traducción automática?
3. **Tics de escritura.** Si hay una construcción que se repite —una estructura
   de frase, un tiempo verbal, un conector—, dilo: se corrige una vez y se
   arreglan todas.
4. **Coherencia de tratamiento.** ¿Se tutea, se habla en impersonal, se dice
   «nosotros»? ¿Es consistente en toda la página o cambia según la sección?
5. **¿Promete de más?** La página es deliberadamente cauta —«valores de
   referencia», «pendiente de cálculo», «ilustrativa»—. ¿Esa
   cautela se lee como honestidad o como inseguridad? Este es el punto más
   delicado: si suena insegura, el producto pierde aunque el dato sea correcto.
6. **Los titulares.** Van partidos con `<br>`, así que la decisión de dónde cae
   el corte es deliberada. ¿Funcionan leídos de corrido, que es como se ven en
   la sección 3?
7. **Nomenclatura.** «Biorretención», «sustrato», «francobordo»,
   «regulador de caudal», «boca ciega», «prefiltro». ¿Son los términos que
   usaría alguien del sector, o hay alguno que suene a inventado?

   *(Resuelto en parte: la página dice «regulador de caudal». Los datos del
   modelo siguen diciendo `restrictor` —`product.json`,
   `rainlab_bioretention_parameters.json`— y esa división entre lo que se lee y
   lo que hay en los datos está pendiente de que la confirme ingeniería.)*

**No hace falta comprobar si los datos son correctos**: ya se revisó. Lo que se
pide es si **se leen bien** y si dicen lo que tienen que decir.

---

## 5. Qué cambió desde la última ronda

Los cinco puntos de la revisión anterior, uno por uno.

**1. Contraste de `:hover` en el recorrido (tu punto 1).** Se cambiaron los
cuatro a la vez, como pediste: fondo, número, `h3` y párrafo. El fondo pasa a
marfil y los tres textos toman los valores de la paleta que ya usan las
secciones claras (`--green-dark`, `--carbon`, `--ink-soft`), en vez de quedarse
con los de sobre-carbón. `:focus-visible` lleva exactamente las mismas reglas
que `:hover`, aunque las etapas todavía no sean enfocables. En
`11-recorrido.png` se ve la etapa 02 en ese estado.

**2. Bioretention / Biorretención (tu punto 2).** Adoptado tu sistema:
**RainLab Bioretention** como nombre de producto, **biorretención modular
pasiva** como descriptor en español. Corregido en `index.html`, `ficha.html` y
`product.json`. El archivo se llamaba «Biorretention» en tres sitios; ya no
queda ninguno. La URL sigue siendo `/bioretention`.

**3. Rebosadero como rama (tu punto 3).** No se añadió como 09, siguiendo tu
razonamiento. Va marcado «↳ rama desde 07» —con el origen explícito en vez de un
número— y con un filete verde que lo separa de la ruta normal. Está al final de
la lista porque la retícula se reparte sola (a 1920 son seis columnas) y meterlo
entre 07 y 08 abriría un hueco en la fila. Compruébese en `11-recorrido.png` si
el marcador transmite bien que es una vía de seguridad y no una etapa más.

**4. Exceso de scroll en 15 (tu punto 4).** La causa no era la animación ni
ninguna línea de tiempo: era el propio PNG. Los seis renders llegan en un lienzo
4:3 con el objeto flotando en el centro y más de un tercio de relleno
**transparente**, que el CSS pinta de blanco o marfil. Medido sobre los
archivos, el relleno transparente es: familia 63 %, conexión 66 %, corte 51 %,
mantenimiento 41 %, exterior 38 %, explosionado 35 %. Recortando la caja a 16:9
desaparece casi todo el hueco sin tocar los assets: la sección de familia pasó
de 984 a 738 px de alto y la de sección de 1648 a 1402. El póster del visor
queda fuera del recorte a propósito, que ese sí quiere el objeto entero.

**5. El modelo ya no pisa el titular (no estaba en tu lista, se vio al medir).**
El lienzo 3D ocupa el viewport entero y el titular vive encima, en la mitad
izquierda. Medido, el módulo entraba hasta 207 px por debajo del texto. La
cámara se corre en bloque —posición y objetivo con el mismo vector— para que el
módulo caiga en la mitad derecha.

---

### Y el resto de lo hecho en esta ronda

Los puntos **6 y 7** venían de la ronda anterior y quedan cerrados aquí. Del
**8 al 12** es trabajo que no estaba en tu lista y se hizo al pasar.

**6. El giro automático va y vuelve, no da la vuelta entera.** Esto salió de tu
condición al dejar la cámara quieta: que el giro no metiera el modelo en el
texto. El giro automático avanzaba a 2,70 °/s, así que a los ~64 s de abrir la
página el módulo entraba en el titular por su propio pie, sin que nadie tocara
nada. Ahora el azimut oscila dentro de un arco de 90° —unos 33 s de recorrido en
cada sentido— y vuelve. Verificado simulando 40 000 fotogramas: el azimut se
queda entre −90,2° y 0,1°, y no llega a invadir en ningún punto del recorrido.

**7. El tamaño L, resuelto con la salida que elegiste.** L **no cabía** en el
héroe: en la vista de sección medía 1387 px de ancho, y el hueco que le queda
entre la tinta del titular (749 px) y el canto del lienzo (1905 px) es de
1156 px. Faltaban más de 200 px. Las tres salidas se midieron en
`../2026-09-10-encuadre-L/` y se eligió **retirar la cámara**.

Lo que hay ahora en `app.js` es una tabla de encuadre por variante y vista
(`HERO_FIT_L`): la cámara se retira **solo para L**, ×1,225 en montado, ×1,263
en sección y ×1,0 en explosionado, y se corrige el corrimiento. **S y M no se
tocan**: siguen exactamente donde estaban, píxel a píxel.

Medido en **Chrome real**, con las fuentes de Chrome (la tinta del titular
termina en 749 px). El «margen al canto» va contra el borde del lienzo, que mide
1905 px y no 1920: los 15 px que faltan son la barra de desplazamiento, que no
es dibujable.

| Variante y vista | Borde izq. | Borde der. | Holgura con el texto | Margen al canto |
|---|---|---|---|---|
| M montado | 797 | 1820 | 48 px | 85 px |
| M sección | 795 | 1867 | 46 px | 38 px |
| M explosionado | 770 | 1544 | 21 px | 361 px |
| **L montado** | **794** | **1866** | **45 px** | **39 px** |
| **L sección** | **794** | **1866** | **45 px** | **39 px** |
| **L explosionado** | **795** | **1826** | **46 px** | **79 px** |

L queda con los mismos márgenes que M, y aguanta además **todo el arco de giro**
sin invadir: el peor punto del recorrido deja 32 px de holgura en L sección
—medido con el Chromium de Playwright, cuya tinta termina 8 px más a la derecha
que la de Chrome, así que en Chrome real la holgura es algo mayor—.

El precio de retirar la cámara está explicado en la carpeta de las
comparaciones: el alejamiento se come justo la diferencia de tamaño, así que **L
deja de parecer más grande que M**. Se aceptó a cambio de que quepa entero.
Queda la vía no probada —estrechar la columna de texto del héroe—, que es un
cambio de maquetación y de copy, no de cámara.

**8. El peso, rebajado.** Medido en contexto limpio, sin caché: **4,15 MB en 14
peticiones** hasta que la página se asienta. De eso, **1,48 MB es el `.glb` de
M** —el único que se descarga al abrir— y **2,09 MB el motor 3D**; las imágenes
ya solo son 0,34 MB en esa primera pantalla, y otros 0,27 MB si se recorre la
página entera.

La rebaja vino de la precarga. S y L pesan 3,07 MB entre los dos y la página
abre en M, pero se descargaban en ocio **para todo el mundo**: se gastaban
aunque nadie cambiara de tamaño y competían con las imágenes de más abajo, que
sí se están mirando. Ahora la descarga se adelanta al gesto —puntero, foco o
primer toque sobre los botones de tamaño— y quien no los toca no la paga. Si
alguien pulsa antes de que llegue, hay aviso en pantalla y **la carga en vuelo
se reaprovecha en vez de repetirse**. La página pasó de **7,15 MB a 4,15 MB**.

**9. Los renders se rehicieron y ahora son WebP.** Se volvieron a renderizar los
seis desde el `.blend` a **3200 × 2400** (antes 1400 × 1050) y se convirtieron a
WebP. Las imágenes pasaron de **4,54 MB a 0,61 MB** —un 87 % menos— subiendo la
resolución: el póster del héroe se mostraba a 1905 px desde un archivo de 1400,
o sea ampliado; ahora sale de 2400. Los maestros están en la galería.

**10. Ya no queda relleno en familia y conexión.** Se recortaron esos dos al
alfa real con un 8 % de respiración, en caja 27:10 —ancha a propósito, porque su
contenido es una fila de módulos—. El objeto pasó de ocupar el 52 % del alto de
su caja al 86 % en familia, y del 47 % al 79 % en conexión, y de paso se
ahorraron unos 650 KB. Los otros cuatro renders no se tocaron.

**11. El favicon ya no da 404.** Se añadió un `favicon.svg` en los colores de la
paleta, enlazado desde las dos páginas. Es una gota porque la marca solo tiene
wordmark y punto, así que es una propuesta: si hay símbolo propio, ese es el que
se cambia.

**12. La auditoría en Chrome real no registra ni un error**: 0 errores de
consola, 0 peticiones fallidas, 0 respuestas HTTP ≥ 400. El CLS es 0,0025.

---

### La pasada de copy, después de esa revisión

El castellano se reescribió entero donde chirriaba, y los descargos se
concentraron en la ficha técnica en vez de repetirse por la página. Lo que más
se nota son los titulares: **cuatro de ellos no partían en dos líneas, sino en
tres o cuatro**, porque la mitad de arriba no cabía en su columna.

Eso no se ve en el diff. Se midió —`web/probe-titulares.cjs`, contra el ancho
real de cada columna— y los cuatro fallaban en **todos** los anchos probados
(1920, 1440, 1200 y 1000 px), no solo en el de referencia:

| Sección | Antes | Ahora |
|---|---|---|
| Componentes | Componentes accesibles / para mantenimiento. | Se extraen / sin desmontar. |
| Modularidad | Módulos que se conectan / en línea. | Se conectan / en línea. |
| Mantenimiento | Mantenimiento / desde la parte superior. | Todo se hace / desde arriba. |
| La familia | Un sistema que crece / por módulos. | Crece / por módulos. |

Los cuatro anteriores partían así:

```
Componentes          Módulos que se       Mantenimiento        Un sistema que
accesibles           conectan             desde la parte       crece
para                 en línea.            superior.            por módulos.
mantenimiento.
```

Los cinco restantes ya partían bien y no se tocaron. Ahora los nueve ocupan
exactamente dos líneas a los cuatro anchos.

**El resto de la pasada**, por orden de aparición:

- **Nomenclatura.** `restringidor` —y su errata `restricidor` en la ficha— pasa
  a **«regulador de caudal»**, que es como lo llama el sector. Afecta a la
  ficha, al recorrido (etapa 08 y rama del rebosadero), a la tarea de
  mantenimiento y a dos textos alternativos.
- **Los descargos dejan de repetirse.** «Cifra de concepto», «intención de
  diseño» y «no verificado» salían hasta cinco veces por la página. Ahora la
  página de producto dice lo que el producto hace y la incertidumbre vive en la
  ficha, en la tabla de estado de validación, que es su sitio.
- **Se corrigió el tic de explicar la explicación** —«es una vía de seguridad,
  no una etapa del recorrido normal», «el volumen no es una capacidad útil
  verificada»—: la aclaración se queda donde aporta y se quita donde repetía lo
  que la frase anterior ya decía.
- **Los párrafos de sección** se reescribieron para decir el hecho en vez de
  describir la intención: «capta, filtra y almacena temporalmente» en lugar de
  «permite su descarga regulada».
- `?v=studio07` en el `<script>` y `?v=studio04` en la hoja de estilos, para que
  nadie se quede con el `app.js` o el CSS anteriores en caché.
- **El titular nuevo destapó un fallo de rejilla que ya estaba.** `.studio-heading`
  usaba `1.4fr 1fr` a secas. Un `fr` suelto lleva `auto` por mínimo, así que la
  columna no podía bajar del ancho de su palabra más larga: con
  «infraestructura» pedía 214 px y a 390 px de ancho la página se salía 21 px.
  Va con `minmax(0, …)`, como ya estaba `.band-grid`. A 1920 no cambia nada —las
  columnas siguen midiendo 728 y 482 px—, solo actúa cuando falta sitio.

---

## 6. Lo que no está hecho, y por qué

**El CTA real y el descargable técnico (tu punto 5) siguen pendientes.** No es
descuido: no se puede escribir desde el código. La página declara en varios
sitios que el volumen es un «valor de referencia» y que no hay
instalaciones ni prestaciones certificadas. Un CTA de contacto, una garantía o
una ficha con cifras de prestación exigirían inventar datos del producto. Hace
falta que vengan de fuera: correo o formulario de contacto, condiciones de
garantía y qué cifras —si alguna— se pueden publicar como verificadas.

**Queda por decidir si se comprimen los `.glb`.** Son 4,48 MB en total; 1,48 MB
solo el de M, que es el que paga todo el mundo, y 3,07 MB más para quien cambie
de tamaño. Con Draco o meshopt bajarían mucho, a cambio de una dependencia más
en el visor y de un paso de compresión en la cadena de exportación. No se ha
hecho porque es una decisión de compromiso, no una avería.

**El visor no reencuadra por tamaño, y es a propósito.** S, M y L comparten
cámara, así que el módulo pequeño se ve pequeño. Es honesto —son tamaños
distintos— pero ahora L se retira lo justo para caber, así que el orden de
tamaños en pantalla se ha comprimido un poco más. Si prefieres que los tres
ocupen un tamaño aparente parecido, hay que decirlo: es cambiar la tabla.

**Los textos están sin revisar por un humano.** Es lo que más falta hace y es
el objeto de la sección 4.

---

## 7. Revisión visual: las 8 preguntas

1. **El recorrido.** ¿El marcador «↳ rama desde 07» comunica que el rebosadero
   es una vía de seguridad y no una novena etapa? ¿O el filete verde y la flecha
   se leen como un elemento más de la lista? (`11-recorrido.png`)

2. **El titular y el modelo.** Con la cámara corrida, ¿queda el modelo
   demasiado arrimado al borde derecho? ¿La composición sigue equilibrada o se
   ha ido de lado? Y en L, que ahora se retira para caber: ¿el módulo sigue
   leyéndose como el grande de la familia, o el alejamiento se ha comido la
   diferencia? (`02-vista-assembled.png`, `03-vista-section.png`,
   `04-vista-exploded.png`, `06-talla-L.png`, y las tres comparaciones en
   `../2026-09-10-encuadre-L/`)

3. **Las secciones con render.** Con el recorte a 16:9, ¿el objeto se ve a un
   tamaño razonable o el recorte lo ha dejado demasiado grande y apretado?
   ¿Queda todavía demasiado hueco en familia y conexión?
   (`10-seccion.png`, `13-modular.png`, `15-familia.png`)

4. **La nomenclatura.** ¿«RainLab Bioretention» con «biorretención modular
   pasiva» como descriptor se sostiene en todos los contextos de la página?

5. **El visor.** ¿Se entiende que las tres vistas y los tres tamaños son
   controles distintos? ¿La pista de arrastre basta? (`01-primera-pantalla.png`)

6. **El peso.** Las imágenes ya no pesan (0,61 MB en total) y la precarga de S y
   L se cortó: la página bajó de 7,15 a 4,15 MB. Quedan 4,48 MB de `.glb` —1,48
   solo de M, que es el que se descarga al abrir— y 2,09 MB de motor 3D. ¿Se
   comprimen los `.glb` (Draco o meshopt) o se asume por ser un prototipo?

7. **Lo que falta.** Además del CTA y el descargable, ¿qué más impediría
   publicar esta página como V1?

8. **Defectos concretos.** Cualquier cosa rota, mal alineada o ilegible, con la
   toma y la zona exacta.

---

## 8. Notas y límites

- **Móvil queda fuera a propósito.** La revisión es sobre 1920 × 1080. Las
  decisiones de móvil se tomarán aparte.
- **Los textos ya se revisaron en cuanto a exactitud técnica** en la ronda
  anterior: no hace falta verificar si las capas suman 0,60 m ni si el caudal es
  plausible. Sí interesa si se leen bien y si dicen lo que tienen que decir.
- **El visor necesita WebGL.** Si alguna toma sale en negro, es eso y no un
  fallo de la página.
- **A 16:10 el visor recorta por los bordes.** El encuadre del héroe corrige
  escala y corrimiento, pero no la relación de aspecto, y la cámara tiene campo
  vertical fijo: a menos ancho entra menos mundo por los lados. Medido sobre
  vértices reales, a 1440 × 900 y 1280 × 800 —los dos son 16:10 y dan los mismos
  valores— se sale la tubería de desagüe por la derecha en M sección (22 px),
  L montado (31 px) y L sección (25 px), y el panel frontal de L por abajo en L
  explosionado (18 px). A 1920 × 1080 solo se sale ese último, 22 px por abajo.
  Las tres de la derecha son la misma pieza, la que va al drenaje, y una tubería
  que sale del cuadro se lee como que sigue hacia fuera; la de abajo es un panel
  del producto, y esa sí se lee como recorte. Por esto
  `web/check-bioretention.cjs` da un fallo, y `web/probe-encuadre-anchos.cjs` lo
  mide en los tres tamaños.
- **El panel de Tamaños solo cambia los números al pulsar S, M o L.** Las
  etiquetas —«Largo», «Ancho», «Alto», «Constante en toda la familia»,
  «Almacenamiento», «Valor de referencia»— son fijas, y las
  cifras de los tres tamaños están en la tabla de la ficha técnica.
- **Los titulares y encabezados llevan `<br>`** para partir la línea. En la
  sección 3 se ven de corrido, que es como los lee un buscador o un lector de
  pantalla. Van medidos: en su columna cada uno ocupa exactamente dos líneas a
  1920, 1440, 1200 y 1000 px de ancho. Si se cambia un titular, hay que volver a
  medirlo — `web/probe-titulares.cjs` lo hace.
- **Los textos alternativos van marcados con `[imagen]`**, y los controles con
  `[botón]`, `[enlace]` o `[aria-label]`.

> **Sustituido por [`REVISION.md`](REVISION.md)**, que reúne este documento y
> `CONTENIDO.md` en uno y está al día. Se conserva solo como registro.
>
> En particular, **el punto 7 de aquí ya no está abierto**: el encuadre de L se
> resolvió retirando la cámara, y está implementado y medido. Lo que dice este
> archivo sobre que «no se ha tocado nada» y «hace falta decidirlo» es el estado
> *anterior* a esa decisión. Léase `REVISION.md`.

# Revisión detallada — RainLab Bioretention

Segunda ronda sobre el mismo producto. La primera está en
`../2026-09-10-check-predeploy/`, y estas capturas son el estado **después** de
los arreglos que pediste. Todas a **1920 × 1080**, que es la resolución de
referencia del proyecto: así se muestra la página.

Las tomas `chrome-*` están hechas con **Chrome 152 real** por CDP, no con el
Chromium que usa el resto del set. Están incluidas porque el rasterizado de
fuentes cambia entre los dos y conviene ver el render de un navegador de verdad.
`auditoria.json` trae además consola, red y tiempos de esa misma pasada.

`CONTENIDO.md` es el volcado de **todo el texto que lee un visitante**, sacado
del DOM ya renderizado: la página de producto entera y la ficha técnica, en
orden de lectura, más los textos alternativos de las imágenes y los mensajes de
error. Está ahí porque el castellano de la página no termina de sonar natural y
hace falta que alguien lo juzgue como texto, sin abrir el navegador y sin
distraerse con la maquetación.

---

## Qué cambió desde tu revisión

**1. Contraste de `:hover` en el recorrido (tu punto 1).**
Se cambiaron los cuatro a la vez, como pediste: fondo, número, `h3` y párrafo.
El fondo pasa a marfil y los tres textos toman los valores de la paleta que ya
usan las secciones claras (`--green-dark`, `--carbon`, `--ink-soft`), en vez de
quedarse con los de sobre-carbón. `:focus-visible` lleva exactamente las mismas
reglas que `:hover`, aunque las etapas todavía no sean enfocables.
En `11-recorrido.png` se ve la etapa 02 en ese estado.

**2. Bioretention / Biorretención (tu punto 2).**
Adoptado tu sistema: **RainLab Bioretention** como nombre de producto,
**biorretención modular pasiva** como descriptor en español. Corregido en
`index.html`, `ficha.html` y `product.json`. El archivo se llamaba
«Biorretention» en tres sitios; ya no queda ninguno. La URL sigue siendo
`/bioretention`.

**3. Rebosadero como rama (tu punto 3).**
No se añadió como 09, siguiendo tu razonamiento. Va marcado
«↳ rama desde 07» —con el origen explícito en vez de un número— y con un filete
verde que lo separa de la ruta normal. Está al final de la lista porque la
retícula se reparte sola (a 1920 son seis columnas) y meterlo entre 07 y 08
abriría un hueco en la fila. Compruébese en `11-recorrido.png` si el
marcador transmite bien que es una vía de seguridad y no una etapa más.

**4. Exceso de scroll en 15 (tu punto 4).**
La causa no era la animación ni ninguna línea de tiempo: era el propio PNG.
Los seis renders llegan en un lienzo 4:3 con el objeto flotando en el centro y
más de un tercio de relleno **transparente**, que el CSS pinta de blanco o
marfil. Medido sobre los archivos, el relleno transparente es: familia 63 %,
conexión 66 %, corte 51 %, mantenimiento 41 %, exterior 38 %, explosionado 35 %.
Recortando la caja a 16:9 desaparece casi todo el hueco sin tocar los assets:
la sección de familia pasó de 984 a 738 px de alto y la de sección de 1648 a
1402. El póster del visor queda fuera del recorte a propósito, que ese sí quiere
el objeto entero.

**5. El modelo ya no pisa el titular (no estaba en tu lista, se vio al medir).**
El lienzo 3D ocupa el viewport entero y el titular vive encima, en la mitad
izquierda. Medido, el módulo entraba hasta 207 px por debajo del texto. La
cámara se corre en bloque —posición y objetivo con el mismo vector— para que el
módulo caiga en la mitad derecha; al ser una traslación pura la perspectiva no
cambia, la imagen solo se desplaza. Medido en Chrome real sobre las tres vistas
en tamaño M: el borde izquierdo del modelo queda en 797 / 795 / 770 px y la
tinta más ancha del titular termina en 749, así que hay 48 / 46 / 21 px de
holgura.

**6. El giro automático va y vuelve, no da la vuelta entera.**
Esto salió de tu condición al dejar la cámara quieta: que el giro no metiera el
modelo en el texto. El giro automático avanzaba a 2,70 °/s, así que a los ~64 s
de abrir la página el módulo entraba en el titular por su propio pie, sin que
nadie tocara nada. Ahora el azimut oscila dentro de un arco de 90° —unos 33 s de
recorrido en cada sentido— y vuelve. Verificado simulando 40 000 fotogramas: el
azimut se queda entre −90,2° y 0,1°, y S y M no llegan a invadir en ningún punto
del recorrido.

**7. Con L no basta, y esto es lo único que sigue abierto.**
El módulo L **no cabe** en el héroe. En la vista de sección mide 1387 px de ancho
y el hueco entre la tinta del titular (749 en Chrome real) y el canto de la
ventana (1920) es de 1163 px. No es un problema de giro —invade ya en reposo, con
el arco a cero— ni de corrimiento: correrlo más lo saca por el canto derecho (en
sección ya se sale 132 px). Se ve en **`06-talla-L.png`**: el módulo tapa el
párrafo.

Las salidas están montadas y medidas en **`../2026-09-10-encuadre-L/`**, sobre la
página real y moviendo la cámara desde fuera (no se ha tocado `app.js`):

| L · sección | borde izq. | borde der. | holgura texto |
|---|---|---|---|
| como está | 665 | 2052 | **−84 px** |
| retirar cámara ×1,23 | 802 | 1920 | +53 px |
| dejarlo sangrar | 802 | 2352 | +53 px |

(`L-0-actual.png`, `L-1-retirar.png`, `L-2-sangrar.png`, `M-referencia.png`.)

Retirar la cámara lo justo —×1,23 en sección, ×1,19 en montado— es la única que
cabe entera, pero tiene un precio que no se ve en la tabla: **L deja de parecer
más grande que M**, porque el alejamiento se come justo la diferencia. Dejarlo
sangrar no funciona: al correr la cámara en X el módulo también se *acerca* por
el otro extremo —el paralaje lo agranda de 1387 a 1550 px— así que acaba
cortado 432 px por el canto y la composición se lee como una losa de color.
Queda la vía que no se ha probado: estrechar la columna de texto del héroe, que
es un cambio de maquetación y de copy, no de cámara. **No se ha tocado nada**:
hace falta decidirlo.

---

## Lo que NO está hecho, y por qué

**Tu punto 5 — CTA real y descargable técnico — sigue pendiente.** No es
descuido: no se puede escribir desde el código. La página declara en varios
sitios que el volumen es «de referencia, no verificado» y que no hay
instalaciones ni prestaciones certificadas. Un CTA de contacto, una garantía o
una ficha con cifras de prestación exigirían inventar datos del producto. Hace
falta que vengan de fuera: correo o formulario de contacto, condiciones de
garantía y qué cifras —si alguna— se pueden publicar como verificadas.

**Ya no queda relleno en familia y conexión.** Se recortaron esos dos al alfa
real con un 8 % de respiración, en caja 27:10 —ancha a propósito, porque su
contenido es una fila de módulos—. El objeto pasó de ocupar el 52 % del alto de
su caja al 86 % en familia, y del 47 % al 79 % en conexión, y de paso se
ahorraron unos 650 KB. Los otros cuatro renders **no** se tocaron, como pediste.

**El visor no reencuadra por tamaño.** S, M y L comparten cámara, así que el
módulo pequeño se ve pequeño. Es honesto —son tamaños distintos— pero si
prefieres que los tres ocupen un tamaño aparente parecido hay que añadir
encuadre por variante.

**El favicon ya no da 404.** Se añadió un `favicon.svg` en los colores de la
paleta, enlazado desde las dos páginas. Es una gota porque la marca solo tiene
wordmark y punto, así que es una propuesta: si hay símbolo propio, ese es el que
se cambia.

**Los renders se han rehecho y ahora son WebP.** Se volvieron a renderizar los
seis desde el `.blend` a **3200 × 2400** (antes 1400 × 1050) y se convirtieron a
WebP. Las imágenes pasaron de **4,54 MB a 0,61 MB** —un 87 % menos— subiendo la
resolución: el póster del héroe se mostraba a 1905 px desde un archivo de 1400,
o sea ampliado; ahora sale de 2400. El recorte de familia y conexión se rehizo
sobre los renders nuevos con el mismo criterio (alfa real, 8 % de respiración,
caja 27:10) y da las mismas proporciones que el recorte a mano: el objeto llena
el 86 % del ancho y el 86 % del alto en familia, y el 86 % y el 79 % en conexión.

**Queda el peso del modelo 3D, y ahí sí se ha rebajado.** Medido en contexto
limpio, sin caché: **4,15 MB en 14 peticiones** hasta que la página se asienta.
De eso, **1,48 MB es el `.glb` de M** —el único que se descarga al abrir— y
**2,09 MB el motor 3D**; las imágenes ya solo son 0,34 MB en esa primera
pantalla, y otros 0,27 MB si se recorre la página entera.

La rebaja vino de la precarga. S y L pesan 3,07 MB entre los dos y la página
abre en M, pero se descargaban en ocio **para todo el mundo**: se gastaban
aunque nadie cambiara de tamaño y competían con las imágenes de más abajo, que
sí se están mirando. Ahora la descarga se adelanta al gesto —puntero, foco o
primer toque sobre los botones de tamaño— y quien no los toca no la paga. Entre
que el puntero llega al botón y que se pulsa pasa de sobra lo que tarda en
arrancar, así que cambiar de tamaño se sigue notando igual de inmediato; y si
alguien pulsa antes de que llegue, hay aviso en pantalla y **la carga en vuelo
se reaprovecha en vez de repetirse** (comprobado: el clic no suma una segunda
descarga). La página pasó de **7,15 MB a 4,15 MB**.

Lo que queda por decidir es si merece la pena comprimir los `.glb` con Draco o
meshopt: el de M son 1,48 MB que paga todo el mundo, y S y L 3,07 MB más para
quien cambie de tamaño.

El CLS es 0,0025 y el favicon ya no da 404: la auditoría no registra ni un error
de consola ni una petición fallida.

---

## Revisión de textos (lo que más falta hace)

El castellano de la página **no termina de sonar natural**. Está escrito con
voluntad de precisión técnica —cada afirmación va acotada, y lo que no está
verificado se dice que no lo está— pero el resultado se lee raro, como traducido
o como escrito por alguien que no habla así. Hace falta que alguien lo juzgue
como texto y no como maquetación.

Todo el contenido está en **`CONTENIDO.md`**, en orden de lectura y con la ficha
técnica incluida. No hace falta abrir el navegador.

Lo que se pide concretamente:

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
5. **¿Promete de más?** La página es deliberadamente cauta —«volumen de
   referencia, no verificado», «pendiente de cálculo», «ilustrativa»—. ¿Esa
   cautela se lee como honestidad o como inseguridad? Este es el punto más
   delicado: si suena insegura, el producto pierde aunque el dato sea correcto.
6. **Los titulares.** Van partidos con `<br>`, así que la decisión de dónde cae
   el corte es deliberada. ¿Funcionan leídos de corrido, que es como se ven en
   `CONTENIDO.md`?
7. **Nomenclatura.** «Biorretención», «sustrato», «francobordo», «restringidor»,
   «boca ciega», «prefiltro». ¿Son los términos que usaría alguien del sector, o
   hay alguno que suene a inventado?

No hace falta comprobar si los datos son correctos: ya se revisó. Lo que se pide
es si **se leen bien** y si dicen lo que tienen que decir.

---

## Qué mirar

1. **El recorrido.** ¿El marcador «↳ rama desde 07» comunica que el rebosadero es
   una vía de seguridad y no una novena etapa? ¿O el filete verde y la flecha se
   leen como un elemento más de la lista?
2. **El titular y el modelo.** Con la cámara corrida, ¿queda el modelo demasiado
   arrimado al borde derecho? En la vista de sección, en tamaño M, el borde del
   modelo está a 53 px del canto. ¿La composición sigue equilibrada o se ha ido
   de lado? Y en **`06-talla-L.png`**: el L tapa el párrafo del héroe. ¿Qué
   prefieres que ceda —el encuadre, el lienzo o el tamaño del texto—?
3. **Las secciones con render.** Con el recorte a 16:9, ¿el objeto se ve a un
   tamaño razonable o el recorte lo ha dejado demasiado grande y apretado?
   ¿Queda todavía demasiado hueco en familia y conexión?
4. **La nomenclatura.** ¿«RainLab Bioretention» con «biorretención modular
   pasiva» como descriptor se sostiene en todos los contextos de la página?
5. **El visor.** ¿Se entiende que las tres vistas y los tres tamaños son controles
   distintos? ¿La pista de arrastre basta?
6. **El peso.** Las imágenes ya no pesan (0,61 MB en total) y la precarga de S y
   L se cortó: la página bajó de 7,15 a 4,15 MB. Quedan 4,48 MB de `.glb` —1,48
   solo de M, que es el que se descarga al abrir— y 2,09 MB de motor 3D. ¿Se
   comprimen los `.glb` (Draco o meshopt) o se asume por ser un prototipo?
7. **Lo que falta.** Además del CTA y el descargable, ¿qué más impediría publicar
   esta página como V1?
8. **Defectos concretos.** Cualquier cosa rota, mal alineada o ilegible, con la
   toma y la zona exacta.

---

## Notas

- **Móvil queda fuera a propósito.** La revisión es sobre 1920 × 1080. Las
  decisiones de móvil se tomarán aparte.
- **Los textos ya se revisaron** en la ronda anterior en cuanto a exactitud
  técnica: no hace falta verificar si las capas suman 0,60 m ni si el caudal es
  plausible. Sí interesa si se leen bien y si dicen lo que tienen que decir.
- **El visor necesita WebGL.** Si alguna toma sale en negro, es eso y no un
  fallo de la página.

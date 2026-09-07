# RainLab Northsky — especificación dimensional e instrucciones para Blender/MCP

Revisión conceptual 1.0 · 7 de septiembre de 2026 · Unidades de proyecto: milímetros, salvo indicación expresa.

## 1. Alcance y grado de certeza

Modelar un módulo exterior de captación de lluvia y riego por goteo para **una planta de arándano Northsky**, inspirado en la imagen adjunta de RainLab: carcasa rectangular antracita, cultivo arriba, depósito integrado abajo, bomba, sensores y rebosadero lateral. Sustituir la vegetación ornamental de la imagen por Northsky. No añadir captación desde una cubierta de edificio, una batería, un panel solar ni conexiones reales que no estén especificadas.

La imagen no tiene escala: estas son **cotas propuestas para un prototipo digital coherente**, no medidas recuperadas de una fotografía ni planos aprobados para fabricar. No se ha comprobado la disponibilidad de Northsky en Deroose ni se afirma que el sistema esté instalado en un hotel determinado.

Clasificar todas las propiedades dimensionales:

- **M — fabricante:** dimensiones publicadas del EC-5 y del OTT PLS, para la variante expresamente indicada.
- **D — diseño:** medidas que fija esta propuesta para el módulo, compartimientos, posiciones y funcionamiento ilustrativo.
- **E — envolvente provisional:** espacio reservado para equipos sin referencia comercial elegida; no presentarlo como dimensión oficial.
- **B — biológico:** tamaño orientativo de una planta viva; no es una tolerancia de fabricación.

La entrega solicitada aquí es una especificación para otro agente. Un modelo animado sin datos físicos es un **prototipo digital paramétrico**. Para llamarlo gemelo digital operativo habrá que incorporar la unidad física, su identificación, telemetría, calibraciones y validación. El modelo no debe poder accionar hardware por defecto.

## 2. Dimensiones generales

| Elemento | Dimensión | Clase |
|---|---:|---|
| Cuerpo exterior, X × Y × Z | 800 × 600 × 800 mm | D |
| Huella del cuerpo, sin tuberías ni copa | 0,4800 m² | D |
| Superficie cultivada útil | 560 × 520 mm = 0,2912 m² | D |
| Espesor de sustrato cultivable | 350 mm | D |
| Volumen geométrico de zona cultivable | 101,92 L | D |
| Corredor técnico lateral en planta | 160 × 560 mm | D |
| Depósito exterior | 760 × 560 × 300 mm | D |
| Depósito interior rectangular de referencia | 750 × 550 × 290 mm | D |
| Planta adulta representada sobre el sustrato | 600 mm de altura; copa de 900 mm de diámetro | B/D |
| Cota superior de la planta representada | Z = 1.375 mm | D |
| Variante visual de crecimiento mayor | altura vegetal 900 mm; extremo Z = 1.675 mm | B/D |

La Universidad de Minnesota describe Northsky como aproximadamente 2 × 3 pies de alto × ancho, es decir, 610 × 914 mm. Se redondea a 600 × 900 mm para el modelo; OSU también recoge alturas de hasta 3 pies. No bloquear el crecimiento real a esas cotas. [S1, S2]

Reservar en la implantación aproximadamente **1.000 × 1.000 mm para cuerpo, copa y salientes inmediatos**, además del acceso de mantenimiento y del paso peatonal que se determine para el lugar. No interpretar este metro cuadrado como un requisito normativo de accesibilidad. El arbusto puede sobresalir de la maceta; no encoger su copa para que quepa visualmente.

## 3. Sistema de coordenadas

Origen en el centro del cuerpo, a nivel del pavimento. X es el lado de 800 mm; Y el de 600 mm; Z aumenta hacia arriba. Frente: Y negativo. Lado técnico: X positivo.

Límites exteriores del cuerpo: X = −400…400; Y = −300…300; Z = 0…800.

Las tablas de posición usan **centros de envolventes** salvo que indiquen expresamente base, extremo, eje o intervalo. En Blender usar 1 unidad interna = 1 metro y convertir cada valor de estas tablas multiplicando por 0,001. No introducir 800 unidades de Blender como si fueran 800 mm.

## 4. Apilamiento vertical: suma exacta de 800 mm

Las capas de cultivo sólo ocupan la superficie útil de 560 × 520 mm, no la totalidad del cuerpo. El corredor técnico está al lado, no encima de las raíces.

| Compartimiento o capa, de abajo arriba | Z inferior–superior | Alto | Observación |
|---|---:|---:|---|
| Zócalo y apoyo | 0–50 | 50 mm | Estructura y nivelación conceptual |
| Depósito, incluyendo fondo y tapa | 50–350 | 300 mm | Fondo 5; cavidad 290; tapa 5 mm |
| Cámara de drenaje y cassette extraíble | 350–390 | 40 mm | Incluye filtro de 15 mm; no son 40 mm libres completos |
| Plataforma portante perforada | 390–405 | 15 mm | Envolvente de una pieza nervada o sistema equivalente |
| Célula drenante plástica | 405–423 | 18 mm | Espacio drenante, no grava capilar |
| Geotextil de retención de finos | 423–425 | 2 mm | Espesor nominal para visualizar; producto por seleccionar |
| Mezcla de cultivo | 425–775 | 350 mm | Raíces y sustrato ácido |
| Cobertura superficial de corteza | 775–790 | 15 mm | Cota de representación ajustable tras validación hortícola |
| Borde libre superior | 790–800 | 10 mm | No es una reserva dimensionada contra tormentas |
| **Total** | **0–800** | **800 mm** | Sin contar vegetación |

Los 15 mm de plataforma representan una envolvente geométrica, no la aprobación de una placa lisa de ese espesor. Dimensionar estructura, apoyos, flecha y conexiones con las cargas reales antes de fabricar. La carga de sustrato no debe apoyarse en el cassette de filtro ni en una tapa flexible del tanque.

## 5. Distribución en planta y envolventes

| ID / elemento | Dimensiones X × Y × Z, mm | Centro X, Y, Z, mm | Clase / precisión |
|---|---|---|---|
| `BODY_ENVELOPE` | 800 × 600 × 800 | 0, 0, 400 | D, referencia no renderizable |
| `TANK_OUTER` | 760 × 560 × 300 | 0, 0, 200 | D |
| `TANK_VOID` | 750 × 550 × 290 | 0, 0, 200 | D, cavidad Z 55–345 |
| `GROWING_MEDIA` | 560 × 520 × 350 | −80, 0, 600 | D |
| `MULCH` | 560 × 520 × 15 | −80, 0, 782,5 | D; dejar libre el cuello de la planta |
| `ROOT_GEOTEXTILE` | 560 × 520 × 2 | −80, 0, 424 | D/E |
| `DRAIN_CELL` | 560 × 520 × 18 | −80, 0, 414 | D/E |
| `ROOT_SUPPORT` | 560 × 520 × 15 | −80, 0, 397,5 | D/E |
| `RAIN_FILTER_CASSETTE` | 560 × 520 × 15 | −80, 0, 367,5 | D/E; Z 360–375 |
| `TECH_SERVICE_CLEARANCE` | 160 × 560 × 445 | 300, 0, 572,5 | D; X 220–380, Y ±280, Z 350–795 |
| `TECH_TOP_COVER` | 160 × 560 × 5 | 300, 0, 797,5 | D |
| `PUMP_ENVELOPE` | 100 × 80 × 80 | 300, −170, 115 | E; base Z 75, extremo Z 155 |
| `ELECTRONICS_ENVELOPE` | 120 × 180 × 160 | 300, −160, 660 | E |
| `IRRIGATION_FILTER_ENVELOPE` | 60 × 70 × 120 | 300, −15, 630 | E |
| `NC_VALVE_ENVELOPE` | 60 × 45 × 50 | 300, 50, 700 | E; electroválvula normalmente cerrada |
| `DESICCANT_BOX_ENVELOPE` | 120 × 90 × 140 | 300, 215, 680 | E; no son dimensiones oficiales de OTT FAD |
| `EC5_CABLE_RESERVE` | 40 × 140 × 140 | 240, 60, 650 | E; comprobar con cable real |
| `EC5_OVERALL` | 89 × 7 × 18 en ejes globales | −160, −60, 625 | M para dimensiones; D para montaje |
| `PLS_OVERALL` | cilindro Ø22 × 195 | 300, 110, 172,5 | M para dimensiones; D para montaje |
| `PLS_GUIDE` | Ø exterior 40; Ø interior 32; alto 285 | 300, 110, 207,5 | D/E; Z 65–350 |

Las paredes interiores de la cubeta de raíces se modelan de 5 mm, por fuera de los límites útiles X = −360…200, Y = −260…260. La pared derecha ocupa X = 200…205; los 15 mm hasta X = 220 quedan para separación y pasos locales. Las paredes no descuentan volumen de la zona útil ya indicada.

Carcasa exterior: paneles antracita de 3 mm como decisión de visualización y revestimiento; marco portante independiente dentro de la envolvente. No confundir el espesor del revestimiento con capacidad estructural. El agente puede representar nervios y apoyos como envolventes marcadas `STRUCTURE_NOT_ENGINEERED`, sin inventar un despiece de fabricación certificado. Para tanque y cubeta proponer HDPE opaco de 5 mm como material/envolvente D/E; verificar grado, rigidez, compatibilidad, uniones y refuerzos antes de fabricar, sin presentar el espesor como estructuralmente calculado.

### Accesos que el modelo debe mostrar

1. Cassette de lluvia: abertura frontal aproximada de 580 × 30 mm, X = −370…210, Z = 355…385, con tapeta estanca a salpicaduras. Extraer el cassette hacia Y negativo, con al menos 600 mm despejados delante. Los raíles y el soporte portante son independientes.
2. Bomba: registro lateral derecho inferior, Y = −250…−90, Z = 65…315, envolvente de abertura 160 × 250 mm. Primero se retira el panel exterior. El tanque tendrá su propio puerto de mantenimiento registrable: para una apertura situada por debajo del agua, vaciar el depósito antes de abrir. No atravesar la pared del tanque como si no existiera.
3. OTT PLS: paso de extracción vertical de Ø60 mm sobre X = 300, Y = 110, hasta Z = 1.100 mm. La guía y el paso de la tapa deben permitir retirar la sonda completa, no sólo el cable. Desconectar y liberar su sujeción previamente; no tirar de un empalme.
4. Caja electrónica, filtro de impulsión y desecante: accesibles desde la tapa técnica superior desmontable. Mantener libre ese corredor de raíces y ramificaciones rígidas; contemplar poda o apartar follaje para mantenimiento.
5. El geotextil inmediatamente bajo el sustrato **no** se dibuja como un filtro que se pueda sacar sin mover la planta. El filtro de servicio extraíble es el cassette separado de la cámara inferior; el filtro de goteo es una tercera pieza diferente.

## 6. Northsky y sustrato

Una sola planta, cuello en (−80, 0, 775). Representar varios tallos finos leñosos, follaje de arbusto bajo y algunos frutos azules. No usar lavandas, gramíneas, un árbol de tronco grueso ni follaje tropical. La copa de referencia tiene 900 mm de diámetro, pero no debe ser una esfera maciza. Generar ramas y hojas con instancias y semilla aleatoria fija.

Las raíces visibles en corte son ilustrativas, finas y ramificadas, limitadas a la mezcla de cultivo. No modelarlas entrando al depósito, atravesando el separador o formando un puente capilar. Su geometría no constituye un cálculo de crecimiento o de absorción.

OSU recomienda para arándanos half-high recipientes de al menos 10 galones estadounidenses, unos 38 L, con drenaje. La zona propuesta, 101,92 L geométricos, supera esa referencia; no significa que se deban comprar exactamente 101,92 L de mezcla, porque el cepellón ocupa parte del espacio. Se propone mezclar **60 % corteza fina envejecida, 30 % turba y 10 % perlita o piedra pómez**, dentro de los intervalos de su guía, y verificar un pH de 4,5–5,5. No apilar esos ingredientes en estratos separados. [S2]

No prometer producción abundante en una fachada sombreada. Comprobar asoleamiento real y conveniencia de otro cultivar compatible en un módulo próximo para polinización. Esto no autoriza añadir una segunda planta a este módulo. [S1]

## 7. Sensores: medidas verificadas y representación

### 7.1 METER EC-5

Dimensiones oficiales: **89 mm de largo × 18 mm de ancho × 7 mm de espesor; púas de 50 mm**. Cable estándar de 5 m. Mide contenido volumétrico de agua, VWC, no humedad relativa del aire. [S3]

En el modelo, el eje largo es X, el ancho de 18 mm se orienta sobre Z y el espesor de 7 mm sobre Y. Así, la cara plana queda vertical y el sensor puede introducirse horizontalmente. El centro está 150 mm bajo la superficie del sustrato. Cuerpo y púas quedan completamente enterrados. Las instrucciones METER admiten distintas orientaciones y aconsejan que la cara plana no bloquee el movimiento descendente del agua. Evitar huecos de aire y contactos con grandes fragmentos de corteza. [S4]

Geometría permitida: envolvente exterior exacta y forma simplificada de dos púas. Si no existe dibujo de detalle, usar por aproximación una cabeza de 39 mm y dos púas de 50 mm; la resta 89−50 no es una certificación de la longitud exacta de la cabeza moldeada. Los anchos de cada púa, ranura, biseles, colores y salida del cable son aproximados. No inventar una tercera púa ni representar todo el sensor como una varilla de 50 mm.

Salida analógica; excitación conmutada de 2,5–3,6 V y lectura de hasta 10 ms. La conversión a VWC requiere la calibración adecuada, especialmente en esta mezcla orgánica. El controlador debe disponer de adquisición compatible; no conectar el EC-5 directamente a 12 V. [S3, S4]

El cable se dibuja como curva independiente, enterrado hasta un paso estanco hacia el corredor técnico. Su diámetro visual provisional es 4 mm, **no una cota oficial verificada**. Llevarlo hacia el perímetro antes de cruzar al corredor y reservar la longitud sobrante sin estirar ni cortar por conveniencia gráfica. Si el cable real no cabe en la reserva dibujada, ampliar esa reserva antes de afirmar que el conjunto es montable.

### 7.2 OTT PLS: fijar la variante

Para este prototipo se adopta **OTT PLS estándar, cable fijo, rango 0–4 m e interfaz SDI-12**, como configuración de modelado a confirmar con la unidad adquirida. Dimensiones oficiales del estándar: **195 mm de largo × 22 mm de diámetro**. La variante con cable enchufable mide **222 × Ø22 mm**; no es intercambiable geométricamente. No sustituirlo silenciosamente por PLS 500. [S5, S7]

Advertencia comercial: la ficha oficial consultada de 0–4 m / 4–20 mA, referencia 63.037.001.90B0, indica que está descontinuada. Esto obliga a confirmar suministro y referencia exacta; no demuestra por sí solo la disponibilidad o retirada de cada variante histórica SDI-12. [S8]

Montaje propuesto: vertical, eje X = 300, Y = 110; extremo inferior Z = 75 y superior Z = 270. Queda 20 mm por encima del suelo interior del tanque, Z = 55. Guiarlo y sujetarlo para que no se mueva con el funcionamiento de la bomba. La distancia horizontal al centro de la bomba es de 280 mm.

Representar la guía como tubo abierto/comunicado, no como cámara hermética: Ø40 exterior, Ø32 interior, Z = 65…350; entradas laterales ilustrativas Ø6 mm distribuidas por debajo de los niveles de operación. Evitar que el sedimento o aire atrapado aíslen la celda de presión. Mantener una fijación extraíble que no cargue la membrana.

El PLS mide presión hidrostática. La referencia relevante es la posición de su celda, no la punta exterior ni la longitud total. Para DEMO fijar `z_ref_pls_mm = 85`, explícitamente provisional. En el aparato físico obtener esa referencia mediante nivel de agua conocido y ajuste de offset. La celda debe quedar cubierta durante operación; comprobar el montaje definitivo con OTT, incluida la condición de inmersión parcial del cuerpo a nivel bajo. No afirmar que los 195 mm del cuerpo tengan que ser 195 mm de agua útil ni que cualquier montaje sea aprobado. [S5]

Llevar el cable compensado a una caja seca con desecante y referencia atmosférica. **El capilar del cable sirve para compensar presión; no tiene relación con riego capilar.** No taparlo con resina, sumergir su extremo ni dejarlo en una caja húmeda sin tratamiento. OTT requiere desecación del aire que entra al capilar. [S5]

Reservar un recorrido visual de Ø8 mm para el cable y curvas suaves con radio provisional de 50 mm; ambos son criterios de espacio por confirmar, no datos oficiales. La longitud de pedido debe elegirse después de medir el recorrido y la reserva de servicio. No inventar un conector final ni comprimir un cable comprado para encajar el render.

Alimentación publicada 9,6–28 V DC; usar una alimentación/interfaz adecuada, separada de la excitación del EC-5. La ficha distingue SDI-12 y RS-485 con protocolo SDI-12 de la versión analógica; no etiquetar todos esos modelos como Modbus. [S6]

Para el rango de 4 m, ±0,05 % de fondo de escala equivale a ±2 mm por linealidad/histéresis en la especificación SDI-12; 4–20 mA llega a ±4 mm. No confundirlo con precisión total de campo: añadir efectos de cero, instalación y estabilidad. En este tanque, cada milímetro equivale geométricamente a 0,4125 L; el PLS sirve para nivel y protección, pero no verifica por sí solo pequeños pulsos de riego de 100–200 mL. [S6; cálculo propio]

## 8. Depósito, capacidad y rebosaderos

Fondo interior en Z = 55 mm; techo interior en Z = 345 mm. `h_mm` siempre significa altura de agua sobre el fondo interior, **no altura sobre la calle**.

| Estado / referencia | h sobre fondo | Z del agua | Volumen geométrico bruto |
|---|---:|---:|---:|
| Vacío | 0 mm | 55 mm | 0 L |
| Corte protector de bomba propuesto | 120 mm | 175 mm | 49,500 L |
| Rearme por recuperación de nivel | 150 mm | 205 mm | 61,875 L |
| Estado inicial de DEMO | 200 mm | 255 mm | 82,500 L |
| Inicio del rebose principal | 250 mm | 305 mm | 103,125 L |
| Rebose secundario conceptual | 275 mm | 330 mm | 113,4375 L |
| Techo geométrico interior, no nivel operativo | 290 mm | 345 mm | 119,625 L |

Volumen geométrico utilizable entre corte y rebose principal: **53,625 L**. El agua, la bomba, guías, tubos y soportes no pueden ocupar a la vez el mismo volumen material: el volumen real neto será menor y se obtendrá descontando desplazamientos o mediante calibración de llenado. No rotular “tanque útil de 120 L”; 119,625 L es solamente su cavidad rectangular hasta el techo.

La cota de 250 mm marca el **inicio** del rebose, no un límite de nivel invariable durante la evacuación. Un caudal real necesita carga hidráulica sobre la entrada y puede elevar el agua; calcular esa sobreelevación y comprobar el margen hasta el respaldo y el techo. En esta revisión los niveles son referencias geométricas, no un ensayo de capacidad contra tormentas.

El corte a h = 120 mm es una decisión provisional: en esta disposición deja 20 mm de agua sobre la envolvente de la bomba. Confirmar inmersión, refrigeración y entrada mínima con el modelo comercial elegido. No disminuirlo sólo para anunciar más capacidad útil.

### Rebose principal que conserva la salida baja de la imagen

- Tubo vertical abierto por arriba en X = 300, Y = 0.
- Labio superior de entrada exactamente en Z = 305 mm.
- Diámetros de visualización: 32 mm interior y 40 mm exterior. Son dimensiones D/E, no una equivalencia automática con DN32.
- Conducir desde el tubo a un codo inferior con eje aproximadamente Z = 110 mm y después hacia +X.
- Puerto exterior con eje en (440, 0, 110). Resolver el paso estanco en el tanque y el paso independiente en la carcasa.
- Mantener la entrada superior abierta/ventilada y accesible para limpieza; rejilla desmontable cuya obstrucción se considere en diseño.
- No poner una llave normalmente cerrada en el recorrido de rebose. No dibujar una salida baja que comunique directamente con el volumen del tanque sin tubo elevado: vaciaría el agua hasta la salida.

Añadir como respaldo conceptual un segundo tubo elevado independiente, eje (−320, 220), labio en Z = 330 mm, diámetros D/E 32/40 mm, descarga por atrás hacia el punto (−320, 330, 110). Su capacidad y la conexión final requieren dimensionamiento hidráulico; no dar por hecho que estas secciones evacúan cualquier tormenta ni que dos ramales que comparten una salida bloqueada sean redundancia completa.

Representar la conexión externa como puerto y recorrido protegido hacia un drenaje autorizado por determinar. No poner una manguera suelta atravesando el itinerario peatonal ni verter automáticamente fertilizante lixiviado a la red pluvial. Revisar destino del rebose, contrapresión y requisitos del lugar antes de conectar físicamente.

## 9. Circuitos hidráulicos y separación de las raíces

### A. Captación y drenaje por gravedad

Lluvia sobre la zona de cultivo → mezcla → geotextil fijo → célula drenante → plataforma perforada → caída hacia cassette extraíble → entrada al depósito.

En la tapa del depósito, bajo el campo de drenaje, modelar una zona de entrada perforada o rejilla registrable; bajo el corredor técnico la tapa permanece cerrada salvo pasos estancos y ventilación protegida. No dibujar una tapa totalmente maciza interceptando el agua. La geometría de perforación, malla y antirraíces debe verificarse por drenaje y mantenimiento, no sólo por apariencia.

El cassette está en Z = 360…375. Quedan 15 mm de separación entre su cara superior y la base del soporte, y 10 mm hasta la tapa por debajo. El nivel normal máximo de agua está 40 mm por debajo de la cara inferior de la tapa. No hay mechas, fieltros colgantes, columnas de sustrato ni raíces sumergidas que unan tanque y cultivo.

Un geotextil no es una garantía absoluta contra todas las raíces, y un filtro no desinfecta agua. Prever inspección de raíces, finos, olores y calidad del agua si se recirculan lixiviados. El camino de gravedad sigue existiendo con la bomba apagada.

La superficie de lluvia directamente captada por el cultivo es 0,2912 m². Por ejemplo, **10 mm de lluvia equivalen a 2,912 L incidentes**, antes de retención, evaporación y pérdidas. No calcular la entrada como si toda la lluvia llegara inmediatamente al tanque ni atribuirle el área de una cubierta no conectada. El corredor técnico no se cuenta como captación sin definir su canalización.

### B. Riego activado

Depósito → bomba → filtro de impulsión accesible → válvula normalmente cerrada → anillo de goteo → sustrato. Prever conexiones desmontables; válvula antirretorno o dispositivo antisifón donde resulte necesario al seleccionar componentes. Una retención no sustituye una válvula de cierre.

Anillo: círculo de 320 mm de diámetro medido al eje del tubo, centro (−80, 0, 782). Tubo de visualización Ø6 mm exterior / Ø4 mm interior. El anillo queda dentro de la cobertura superficial, no profundamente enterrado. Cuatro emisores ilustrativos en (−240,0,782), (80,0,782), (−80,160,782) y (−80,−160,782); cada emisor se representa con envolvente de Ø12 × 20 mm, D/E, con salida hacia abajo.

Impulsión: tubería de visualización Ø8 exterior / Ø6 interior, con radio de curvatura no menor de 25 mm como reserva provisional. Subir desde la bomba dentro del corredor, atravesar filtro y válvula y entrar al anillo por el lateral. No atravesar la caja electrónica ni tapar la extracción del PLS. Los diámetros y accesorios finales dependen del producto seleccionado.

No elegir la bomba sólo por caber en 100 × 80 × 80 mm: comprobar caudal a la altura y presión reales, compatibilidad con los emisores, funcionamiento a caudal bajo, sólidos, servicio intermitente, potencia y ruido. El desnivel estático de este diseño ronda 0,67 m desde la salida baja propuesta hasta el anillo; se suma a pérdidas y presión de trabajo del emisor. No afirmar que una bomba de 1 m de altura máxima basta para goteros que requieren presión mayor.

La autonomía de agua y energía no está calculada. No hay batería ni fuente solar dimensionada en esta revisión. La alimentación eléctrica exterior, impermeabilidad, protección y mantenimiento invernal deben resolverse antes de construir. El rango de funcionamiento del PLS se especifica sin hielo: que el arbusto tolere frío no protege el tanque o la instrumentación frente a congelación. [S6]

## 10. Estados y datos para el prototipo digital

### Variables mínimas

Guardar metadatos en objetos y estados en un objeto raíz `RAINLAB_STATE`. Usar propiedades personalizadas y drivers o una función de actualización reproducible. Las propiedades personalizadas permiten conservar identificadores y parámetros con la escena; los drivers pueden enlazar estados con geometría y apariencia. [S9, S10]

- `asset_id`: `RAINLAB-NORTHSKY-001`.
- `source_mode`: `DEMO`, `REPLAY` o `LIVE_READ_ONLY`.
- `theta_vwc`: m³/m³; 0,30 significa 30 % de volumen de agua, no 30 % de humedad relativa.
- `water_level_mm`: h sobre el fondo interior.
- `water_volume_gross_L`: estimación geométrica.
- `water_volume_net_L`: nulo/no disponible hasta calibración de desplazamiento.
- `ec5_raw_mV`, `pls_head_m`: datos originales cuando existan, sin inventarlos para aparentar telemetría.
- `pump_command`, `pump_feedback`: campos distintos; sin realimentación física el segundo es desconocido.
- `valve_command`, `overflow_main`, `overflow_backup`, `alarm_code`.
- `timestamp_utc`, `data_age_s`, `quality`, `calibration_id`, `physical_sensor_id`.

No guardar valores JSON `null` como si fueran mediciones cero. Cuando el tipo de propiedad de Blender no admita nulo, usar una bandera de validez y un rótulo «sin dato»; conservar el nulo en el registro de intercambio.

### Conversión del nivel

Para un tanque ideal rectangular:

```text
V_bruto_L = 0.4125 * h_mm
Z_agua_mm = 55 + h_mm
Z_centro_malla_agua_mm = 55 + h_mm / 2
altura_malla_agua_mm = h_mm

# Sólo cuando el PLS entrega columna sin offset a nivel del fondo:
h_mm = 1000 * pls_head_m + (z_ref_pls_mm - 55)
```

Con `z_ref_pls_mm = 85` de DEMO, `pls_head_m = 0.170` corresponde a h = 200 mm. Si el logger ya entrega el nivel con offset al fondo, **no volver a sumar 30 mm**. Rechazar valores incoherentes; no ocultarlos simplemente recortándolos para que la animación se vea bien. Para la malla visible, limitar al volumen físico y mostrar alarma por desbordamiento o medición fuera de rango.

### Control de ejemplo, no prescripción agronómica

Umbrales iniciales para mostrar la lógica, pendientes de calibración:

- Encendido por demanda con `theta_vwc < 0.25`, confirmado por dos lecturas válidas.
- Límite superior ilustrativo `theta_vwc >= 0.35`.
- Bloqueo inmediato si h ≤120 mm; rearme del bloqueo de nivel sólo cuando h ≥150 mm.
- Pulsos máximos de 120 s y pausa de infiltración de 600 s antes de reevaluar.
- Caudal DEMO 0,10 L/min: un pulso de 120 s equivale a 0,20 L **estimados**, no medidos por el PLS ni garantizados por una bomba real.
- Tope acumulado DEMO de 2 L por escenario antes de bloquear y solicitar revisión; no es una dosis diaria recomendada. El límite del equipo real permanece sin comisionar.
- Corte por datos inválidos/obsoletos, falta de realimentación cuando esté disponible, mantenimiento o tope temporal.
- Un error de sensor no debe interpretarse como «suelo seco» ni reiniciar automáticamente una secuencia infinita de riego.

Hacer persistente la histéresis: un bloqueo por nivel bajo no desaparece en 121 mm. El algoritmo puede iniciar un pulso con demanda válida si no está bloqueado; detener siempre al llegar al límite bajo, al límite húmedo o al tiempo de pulso. Tras una pausa sólo repetir con nueva evaluación y con límite de dosis acumulada configurado. Dejar ese límite como parámetro por comisionar, no establecerlo como necesidad diaria universal de Northsky.

En DEMO los fallos son escenarios sintéticos. En LIVE_READ_ONLY se visualiza lo recibido: no se infiere caudal real a partir de la orden de marcha. Una futura integración que controle la bomba física exige autorización y protecciones independientes; no forma parte de estas instrucciones.

### Balance hídrico ilustrativo

Si se anima lluvia y consumo, separar al menos dos almacenamientos: agua del tanque y agua en el sustrato. El caudal de bomba se resta del tanque y se añade al sustrato; el drenaje hace la transferencia opuesta, con retardo. La lluvia es entrada exterior y la evapotranspiración/salida por rebose son pérdidas exteriores. No contar la misma agua dos veces.

```text
Delta tanque = drenaje + aporte_externo - riego - rebose
Delta sustrato = lluvia_efectiva + riego - drenaje - evapotranspiracion
```

Este balance es una representación de depósitos agregados, no una simulación validada de flujo insaturado. No crear una subida instantánea y homogénea del VWC en 102 L por un pequeño pulso de riego. En modo LIVE, el EC-5 mide localmente: su lectura no permite conocer por sí sola el agua total de todo el sustrato.

## 11. Parámetros maestros para el agente MCP

El siguiente JSON es válido. Constituye la fuente numérica principal de la escena; las otras tablas completan accesorios y mantenimiento. Derivar posiciones dependientes en vez de repetir constantes inconexas.

```json
{
  "schema_version": "rainlab-concept-1.0",
  "asset_id": "RAINLAB-NORTHSKY-001",
  "units": "mm",
  "mode": "DEMO",
  "hardware_writes_enabled": false,
  "body": {"size": [800, 600, 800], "base_height": 50},
  "tank": {
    "outer_size": [760, 560, 300],
    "inner_size": [750, 550, 290],
    "center": [0, 0, 200],
    "floor_z": 55,
    "ceiling_z": 345,
    "initial_h": 200,
    "pump_cutoff_h": 120,
    "pump_rearm_h": 150,
    "main_overflow_h": 250,
    "backup_overflow_h": 275
  },
  "layers": [
    {"id": "BASE", "z0": 0, "z1": 50},
    {"id": "TANK", "z0": 50, "z1": 350},
    {"id": "AIR_FILTER_CHAMBER", "z0": 350, "z1": 390},
    {"id": "SUPPORT", "z0": 390, "z1": 405},
    {"id": "DRAIN_CELL", "z0": 405, "z1": 423},
    {"id": "GEOTEXTILE", "z0": 423, "z1": 425},
    {"id": "MEDIA", "z0": 425, "z1": 775},
    {"id": "MULCH", "z0": 775, "z1": 790},
    {"id": "FREEBOARD", "z0": 790, "z1": 800}
  ],
  "root_zone": {"size": [560, 520, 350], "center": [-80, 0, 600]},
  "service": {"size": [160, 560, 445], "center": [300, 0, 572.5]},
  "plant": {
    "cultivar": "Northsky",
    "count": 1,
    "collar": [-80, 0, 775],
    "height_above_media": 600,
    "canopy_diameter": 900,
    "biological_geometry_is_illustrative": true
  },
  "ec5": {
    "manufacturer_length_width_thickness": [89, 18, 7],
    "prong_length": 50,
    "global_envelope_size": [89, 7, 18],
    "center": [-160, -60, 625],
    "long_axis": "+X",
    "flat_face_plane": "XZ",
    "cable_standard_length": 5000,
    "cable_visual_diameter_unverified": 4
  },
  "pls": {
    "model": "OTT PLS standard fixed cable",
    "interface_assumption": "SDI-12",
    "range_m": 4,
    "length": 195,
    "diameter": 22,
    "center": [300, 110, 172.5],
    "axis": "+Z",
    "demo_reference_z_unverified": 85,
    "guide_od_id_height": [40, 32, 285],
    "guide_center": [300, 110, 207.5],
    "extraction_clear_diameter": 60,
    "cable_visual_diameter_unverified": 8
  },
  "pump": {"envelope_size": [100, 80, 80], "center": [300, -170, 115], "sku": null},
  "drip": {
    "ring_center": [-80, 0, 782],
    "ring_centerline_diameter": 320,
    "tube_od_id_unverified": [6, 4],
    "emitter_count": 4,
    "measured_flow_L_min": null,
    "demo_flow_L_min": 0.1
  },
  "control_demo": {
    "theta_on": 0.25,
    "theta_off": 0.35,
    "pulse_seconds": 120,
    "soak_seconds": 600,
    "demo_scenario_dose_limit_L": 2,
    "accumulated_dose_limit_L": null,
    "real_operation_commissioned": false
  }
}
```

## 12. Instrucciones de ejecución para el agente Blender/MCP

### Paso 1 — Inspección segura

Lee este archivo completo y examina la imagen adjunta. Consulta las capacidades realmente expuestas por tu servidor MCP y la versión instalada de Blender. No supongas nombres de herramientas como si todos los servidores ofrecieran la misma API. Si hay ejecución Python, utiliza `bpy`; si no, traduce las operaciones a las herramientas disponibles. Si no tienes conexión con Blender, informa del bloqueo y no afirmes haber creado un `.blend`.

Inspecciona la escena y su ruta actual antes de modificarla. Crea una escena/colección propia con prefijo `RAINLAB_` y no borres trabajo ajeno. El proceso debe ser idempotente: al repetirlo, actualiza sólo objetos propios identificados, sin duplicar todos los componentes ni hacer un borrado global.

### Paso 2 — Unidades y parámetros

Configura sistema métrico y `scale_length = 1.0`; muestra milímetros si la interfaz lo permite. Convierte mm a metros en la creación de coordenadas, radios y espesores. Por ejemplo, 89 mm = 0,089 unidades y radio del PLS = 0,011 unidades. Consulta las propiedades soportadas por la versión instalada. [S11]

Guarda el JSON maestro dentro del proyecto y una copia legible en un bloque de texto de Blender. Añade `design_revision`, `source_class`, `source_url`, `physical_sensor_id`, `assumption` y `verified_dimension` a los componentes pertinentes. No asignar `verified_dimension = true` a toda una sonda si sólo su envolvente exterior está documentada.

### Paso 3 — Organización

Crea colecciones separadas: `RAINLAB_00_REFERENCE`, `RAINLAB_01_BODY`, `RAINLAB_02_TANK`, `RAINLAB_03_ROOT_ZONE`, `RAINLAB_04_HYDRAULICS`, `RAINLAB_05_SENSORS`, `RAINLAB_06_ELECTRICAL`, `RAINLAB_07_PLANT`, `RAINLAB_08_SERVICE_CLEARANCES`, `RAINLAB_09_DIMENSIONS`, `RAINLAB_10_DATA`, `RAINLAB_11_CAMERAS_LIGHTS`.

Las envolventes de referencia y de mantenimiento no se renderizan en la vista comercial. Se conservan como objetos wire/bounds en la vista técnica. Conservar una unidad física por sensor, no reemplazar el instrumento por un icono.

### Paso 4 — Construcción dimensional

Primero crea cuerpo, vacío del tanque, cubeta de raíces, cámaras y corredor, con materiales planos y sin vegetación. Verifica cotas antes de añadir detalle. Mantén paredes y objetos separados; un cubo azul encerrado dentro de otro cubo macizo no es un depósito hueco.

Añade soporte, drenante, geotextil y cassette con los intervalos de Z indicados. Modela agujeros y rutas hidráulicas reales en la representación, aunque el patrón de perforación sea simplificado. Dibuja raíles del cassette que no transmitan su carga a una malla filtrante. Abre los registros de servicio y añade tapas desmontables.

Aplica transformaciones cuando sea necesario antes de operaciones dependientes de escala. Usa biseles pequeños, aproximadamente 1–2 mm, sin alterar cotas nominales de la envolvente. No redimensionar todo el conjunto después de acotarlo.

### Paso 5 — Equipos y recorridos

Crea el EC-5 con envolvente exacta y detalles interiores aproximados etiquetados. Crea el PLS como sonda larga de Ø22 × 195 mm, extremo inferior protector y cuerpo metálico; las proporciones de tapas y transiciones son visuales si no existe dibujo dimensionado. Añade la guía, fijación y espacio de extracción.

Crea bomba, cajas, filtro y válvula como envolventes E de las dimensiones indicadas. Las mangueras y cables son curvas con radio propio y puntos de paso editables. No las fusiones con los equipos. Reserva conexiones, desmontaje y continuidad de rutas; no atravieses sólidos sin agujero/prensaestopas previsto.

La guía del PLS no debe quedar alineada bajo la caja de desecante: respetar sus centros Y = 110 y Y = 215. El rebose principal tiene Y = 0 y la bomba Y = −170. Verificar también accesorios, radios y tapas, no solamente centros.

### Paso 6 — Materiales y planta

Carcasa antracita mate, tanque opaco en vista exterior, agua translúcida azul sólo para lectura en corte, acero de la sonda con reflejos moderados, polímeros negros/grises, mezcla marrón con componentes distribuidos y follaje natural. No hacer transparente el depósito real como si esa fuera una especificación de fabricación.

Genera una Northsky de escala real con instancias de hojas y frutos. Haz editables altura y ancho, manteniendo diámetro independiente de altura. Los frutos son ornamentación estacional; no representan una predicción de cosecha. Mantén raíces y copa en colecciones distintas.

### Paso 7 — Estado y animación

Relaciona `water_level_mm` con la cara superior y centro del volumen de agua, y con los rótulos de nivel/volumen. Mantén fijo el fondo: no escalar el agua desde un origen central sin desplazar su centro. Para h = 0 oculta la malla de agua en vez de producir una geometría degenerada visible.

Añade indicadores separados para orden de bomba, confirmación de marcha, válvula, calidad de señal y rebose. Animar partículas o flechas sólo como explicación del recorrido; no llamarlas simulación hidráulica CFD. Mostrar «DEMO — datos sintéticos» permanentemente mientras no haya telemetría.

Implementa una función `update_state(payload)` o mecanismo equivalente que valide esquema, unidades, marcas temporales y calidad. Si hay un reproductor JSON/CSV, conservar los datos originales. No crear conexiones MQTT/HTTP, credenciales, brokers ni automatismos de control sin un destino configurado y autorización independiente. Mantener la escena operable sin red.

### Paso 8 — Vistas de entrega

Preparar al menos:

1. Perspectiva exterior de tres cuartos, con la planta y aspecto de la imagen, sin cotas invasivas.
2. Corte técnico frontal selectivo con compartimientos, bomba, ambos sensores, cassette y reboses visibles.
3. Planta ortográfica acotada que muestre cultivo, corredor y copa adulta.
4. Alzado ortográfico acotado con los nueve intervalos verticales y cotas de agua.
5. Vista explotada de tapas, cassette, PLS y bomba; no desplazar piezas sin conservar también su posición de montaje.
6. Detalle de EC-5 y PLS con sus cotas oficiales y escala legible.

Usar vista ensamblada como geometría maestra. El corte es una visualización no destructiva: retirar paneles y transparentar/cortar selectivamente sustrato y agua sin mover ni cortar los sensores para que se vean. No desplazar un sensor al frente sólo para mejorar la composición. Las cotas deben apuntar a la geometría ensamblada, no a sus posiciones explotadas.

Rótulos en español, tamaño legible y sin cruces. Distinguir “nivel sobre fondo” de “cota Z”. Mostrar una leyenda D/M/E/B. No saturar una sola imagen: distribuir la información entre vistas.

### Paso 9 — Comprobaciones y entregables

Ejecuta las pruebas del apartado 13 y guarda el informe con resultados reales. Renderiza una vista preliminar, comprueba solapes y legibilidad y corrige antes de exportar. Un archivo existente en disco no demuestra que la escena se vea correctamente.

Entregar `RainLab_Northsky_v1.blend`, el script generador si existe, el JSON de parámetros, un README con la versión de Blender y fuentes, los renders solicitados y un registro de pruebas. Si se ofrece GLB, exportar una copia visual y advertir que drivers, control y comportamiento de Python no se conservan necesariamente; el `.blend` es la entrega editable principal. No afirmar que esos archivos están creados hasta que se hayan generado y verificado realmente.

## 13. Criterios de aceptación verificables

| Prueba | Resultado esperado |
|---|---|
| Unidades | Cuerpo 0,800 × 0,600 × 0,800 m, no 800 m |
| Suma vertical | 50+300+40+15+18+2+350+15+10 = 800 mm |
| Cultivo | Envolvente útil 560 × 520 × 350 mm; 101,92 L geométricos |
| Tanque | Interior 750 × 550 × 290 mm; fondo Z 55 |
| Agua DEMO h=200 | Cara superior Z 255; volumen bruto 82,5 L |
| Agua h=250 | Cara superior y labio del rebose principal Z 305 |
| Reserva utilizable | Diferencia bruta entre h=250 y h=120: 53,625 L |
| EC-5 | Envolvente 89 × 18 × 7; púas 50; centro Z 625; enterrado |
| OTT PLS | Ø22 × 195; extremos Z 75 y 270; no modelo de 222 mm |
| Paso de PLS | Retirada vertical sin colisión con cajas; guía comunicada al agua |
| Protección de bomba | h≤120: orden OFF; bloqueo persiste hasta h≥150 |
| Separación capilar | Ningún sólido poroso o raíz une agua normal máxima y sustrato |
| Rebose | Una salida baja se conecta al tubo elevado, no directamente al tanque |
| Filtro | El cassette sale hacia el frente sin levantar soporte, mezcla o planta |
| Colisiones | Sin interferencias no previstas entre equipos, paredes, cables y accesos |
| Señal perdida | Rótulo de dato inválido; no inventar una lectura ni iniciar riego |
| Modo | DEMO distinguible de LIVE_READ_ONLY; escrituras físicas deshabilitadas |
| Presión y offset | El offset al fondo se aplica una vez, no dos |
| Balance | Riego transfiere agua entre tanque y sustrato; no la crea |
| Escena | Guardar, reabrir y comprobar cámaras, materiales, propiedades y estado inicial |

Las tolerancias de comprobación numérica del modelo pueden fijarse en ±0,1 mm para sensores y ±1 mm para envolventes de diseño; son tolerancias del archivo digital, **no tolerancias oficiales del fabricante**. El análisis de colisiones necesita distinguir contactos previstos —por ejemplo un soporte— de interferencias; no reportar una auditoría geométrica que no se haya ejecutado.

Escenarios DEMO mínimos: espera húmeda, demanda de riego con agua suficiente, pulso y pausa, nivel bajo con corte, rebose por lluvia, fallo de EC-5, fallo de PLS y mantenimiento. En el escenario de lluvia no capar h a 250 mm ocultando el rebose; calcular o representar explícitamente el exceso. El respaldo a 275 mm se activa sólo si el principal está obstruido o no evacua lo suficiente en el escenario planteado.

## 14. Pendientes antes de fabricar o llamar al sistema gemelo operativo

- Confirmar la referencia exacta y disponibilidad del PLS, y medir cable, conectores, referencia de la celda y condiciones de montaje.
- Elegir bomba, emisores, filtro, válvula, interfaces y fuente; reemplazar todas las envolventes E por dimensiones reales.
- Comprobar presión/caudal de goteo, niveles mínimos, inmersión, ruido, calentamiento y funcionamiento sin agua.
- Calibrar EC-5 en la mezcla y posición reales; obtener los umbrales hortícolas con observación, no copiando los valores DEMO.
- Calibrar nivel y litros con componentes instalados; ensayar filtro obstruido, rebose, fugas y contrapresión.
- Validar sustrato, mantenimiento de pH/sales, asoleamiento, invierno y polinización de Northsky en el emplazamiento.
- Dimensionar estructura, apoyos, estabilidad, pavimento y peso saturado. El agua hasta el rebose principal ya añade aproximadamente 103 kg antes de descontar desplazamientos; falta sustrato húmedo, estructura y demás cargas.
- Definir destino autorizado del agua de rebose y manejo de lixiviados; no asumir que todo líquido del tanque puede ir a la red pluvial.
- Resolver protección eléctrica y contra intemperie. El módulo no es energéticamente autónomo con lo especificado.
- Vincular datos de la unidad física, su serie, calibraciones y control de calidad. Validar el modelo frente a mediciones antes de usarlo para predecir consumo, rendimiento o seguridad.

## 15. Fuentes primarias consultadas

Las medidas y los criterios atribuidos a fabricantes/universidades se resumen; el dimensionamiento de RainLab y la lógica DEMO son elaboración de esta propuesta.

- **S1 — University of Minnesota Extension.** [Growing blueberries in the home garden](https://extension.umn.edu/fruit/growing-blueberries-home-garden). Tabla de cultivares: Northsky y recomendaciones de cultivo/polinización.
- **S2 — Oregon State University Extension, EC 1304.** [Growing blueberries in your home garden](https://extension.oregonstate.edu/catalog/ec-1304-growing-blueberries-your-home-garden). Northsky, cultivo en recipientes, composición de mezcla y pH.
- **S3 — METER Group.** [ECH2O EC-5, especificaciones oficiales](https://metergroup.com/products/ech20-ec-5-soil-moisture-sensor/). Dimensiones, púas, cable, salida y alimentación.
- **S4 — METER Group.** [EC-5 Manual](https://publications.metergroup.com/Manuals/20431_EC-5_Manual_Web.pdf). Instalación, conexiones y características del instrumento.
- **S5 — OTT HydroMet.** [OTT PLS Operating Instructions](https://cdn.hach.com/1XMCM0ZF/at/jsk5twqcz7vccp8vqkz56h/OTT_PLS_E.pdf). Instalación, compensación de presión, desecación y dimensiones estándar; especialmente secciones 5 y 11.
- **S6 — OTT HydroMet.** [OTT PLS Data Sheet, HY-OT-GS-ds-PLS-EN-220822](https://cdn.hach.com/1XMCM0ZF/at/xjs947wc73mmf9j7tmkswfpq/HY-OT-GS-ds-PLS-EN-220822.pdf). Rango, exactitud, alimentación e interfaces.
- **S7 — OTT HydroMet.** [OTT PLS Supplement: plug-in cable](https://cdn.hach.com/1XMCM0ZF/at/kmrnmzhcn75xm88tzhvqb99/OTT_PLS_Supplement_E.pdf). Variante de 222 mm.
- **S8 — OTT.** [Producto 63.037.001.90B0](https://www.ott.com/products/63.037.001.90b0). Estado comercial de la referencia 0–4 m / 4–20 mA consultada.
- **S9 — Blender Manual.** [Custom Properties](https://docs.blender.org/manual/en/latest/files/custom_properties.html).
- **S10 — Blender Manual.** [Drivers](https://docs.blender.org/manual/en/latest/animation/drivers/index.html).
- **S11 — Blender Python API.** [UnitSettings](https://docs.blender.org/api/5.2/bpy.types.UnitSettings.html). Comprobar disponibilidad de propiedades en la versión instalada.

Referencia visual del usuario: `1146AE24-B60D-4432-A8E9-E289AC853285.jpeg`. Si el agente no recibe la imagen, debe usar estas cotas como autoridad geométrica y solicitar el adjunto sólo para afinar el aspecto, sin inventar mediciones fotográficas.

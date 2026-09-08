# R19 — revisión de r18 y corrección del agua

## Hallazgo
El shader r17 usaba normalize(-vViewPosition) para Fresnel. Three r180 define la dirección hacia la cámara como normalize(vViewPosition), confirmado en lights_fragment_begin.glsl.js. El signo invertido saturaba Fresnel a 1 en las caras visibles: reflejo pálido constante, alpha multiplicada por 1.32 y ondas prácticamente invisibles. La captura r18 04-tank muestra el síntoma.

## Corrección
Dirección correcta: transparencia frontal y reflejo rasante recuperados; ondas superiores sin deformar paredes. Se mantiene el volumen FrontSide, opacidad base .65, depthWrite false, polygonOffset y las transiciones de ghost. Sin texturas ni pasadas adicionales, sin afirmar refracción física.

Uniform de tiempo compartido entre variantes compiladas. Las ondas actualizan como máximo 30 veces/s y no fuerzan render si el agua está oculta, fuera de pantalla o el documento está en segundo plano. Reduced-motion sigue estático. Checks añadidos para pausa oculta/fuera de pantalla y reanudación.

## Revisión r18
La precarga sigue en boot y restaura el estado mediante select(0). Se conserva. El timeout de 3.5 s limita la espera asíncrona; no puede interrumpir compilación síncrona del driver. Las mediciones SwiftShader documentadas no garantizan el mismo tiempo en todos los dispositivos.

Evidencia visual: reports/screenshots/2026-09-08-r19-water/tank.png, comparada con r18 04-tank. Sin cambios en geometría, cámaras o nube.

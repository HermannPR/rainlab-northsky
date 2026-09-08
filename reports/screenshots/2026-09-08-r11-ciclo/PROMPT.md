# Feedback ronda 11 — fase "Cómo funciona" + galería sin lluvia 2D

## Qué se hizo en esta ronda

1. **Nueva fase "Cómo funciona"** (la décima del visor, al final de la navegación — "10 / 10"):
   el **ciclo del agua en bucle sobre el modelo completo** — lluvia → infiltración en el
   sustrato → drenaje por capas → depósito → bomba → riego por goteo. Es un esquema técnico:
   una línea de ruta translúcida (teal) y 48 perlas de agua que circulan a lo largo de ella con
   fase escalonada (en cualquier instante hay agua en TODA la ruta). El nivel de agua del
   depósito sube mientras llueve/acumula y baja al bombear. El subtítulo bajo la descripción
   de la fase indica la etapa en curso ("1 · Lluvia" → "4 · La bomba riega por goteo").
   La cámara muestra el módulo entero; con prefers-reduced-motion la fase se ve estática.
   Clicar una pieza en esta fase salta a la fase de esa pieza (el modelo navega al producto).
2. **Se quitaron las gotas 2D de la galería** (decisión directa de Hermann, 2026-09-08:
   «don't do the water drop on the images, maybe it causes lag»): el scrollytelling ahora
   dibuja SOLO la nube, siempre anclada a la esquina del image panel del capítulo activo
   (lado del texto, transiciones de 700 ms). La zona segura (títulos, párrafos, ficha técnica,
   CTA) no se toca, y el sistema de lluvia 3D de rebosaderos NO se modificó.

## Qué revisar por imagen

- **01–09 (visor):** sin regresión — cero nube/lluvia fuera de la fase rebosaderos (el sistema
  rain/cloud sigue congelado desde r10c). El resto de la composición no cambió.
- **11-overflow-rain:** idéntica a r10c (congelada): nube gris translúcida sobre el módulo,
  gotas sobre el contenedor, texto "Rebosaderos" libre.
- **12-gallery-cloud:** la nube queda sola — sin gotas sobre las imágenes. Debe verse sobre el
  image panel del capítulo activo, del lado del texto, tenue (no protagonista).
- **13-cycle-water:** el ciclo completo: línea teal del recorrido (columna de infiltración
  bajando por el sustrato, entrada al depósito, riser de la bomba a la derecha, anillo de
  goteo arriba), perlas repartidas por TODA la ruta, nivel de agua visible, subtítulo con la
  etapa ("3 · Se almacena en el depósito" o similar). El recorrido es esquemático: se ve a
  través de las paredes del módulo (a propósito: es una respresentación técnica, no una
  simulación física).

## Aceptación esperada

- 13: el recorrido se lee completo en una sola vista; la ruta no tapa el producto; el subtítulo
  de etapa cambia al seguir mirando (en una captura estática solo se ve una etapa); el agua del
  depósito está en el nivel de esa etapa. Si el efecto compite con el modelo (perlas demasiado
  grandes, línea demasiado gruesa), pedir moderar — no reconstruir.
- 12: sin gotas; la nube no invade texto ni márgenes.
- 01–11: sin cambios respecto a r10c (0 regresiones).
- El ciclo es animación; una captura ve un instante. Gira el bucle mentalmente ~16 s completo.

# Feedback ronda 10 — segunda pasada (r10b) + polish r10c

## r10c — polish final aplicado (sistema congelado a partir de aquí)

Tras la revisión de r10b (que **pasó los criterios de aceptación**: 01–09 sin lluvia,
09-mobile limpio, 11 confinado al módulo, 12 anclado al capítulo con zona segura,
renders sin texto), se aplicó solo polish y **se congela el sistema lluvia/nube**:

1. Galería nube: escala −10% adicional, alphas 0.65–0.68, inset vertical 26–52 px desde el borde superior del image panel.
2. Galería lluvia: presencia −15% (alpha 0.43), clipping al image rect estricto (sin cambios).
3. Overflow lluvia: longitud ±25% por gota, brillo ±20% (vertexColors, se lee como opacidad), deriva lateral mínima por gota (−0.012…0.012), posición de spawn y zona del módulo sin cambios.
4. Overflow nube: opacidad .8 → .72; ni más blanca ni más grande.

Este set es el r10c: capturas re-generadas tras ese polish. Verificar que **no hay regresión** respecto a la pasada r10b (01–09 cero lluvia, 11 sobre el módulo, 12 en la esquina del image panel) y que el efecto se siente atmosférico, no protagonista.

### Veredicto del revisor (2026-09-08): r10c APROBADO — sistema congelado

PASS en los 4 ejes de aceptación: visor 01–09 (cero nube/lluvia fuera de overflow), mobile 09 (zona superior limpia), overflow 11 (lluvia sobre el producto, no sobre "Rebosaderos"), scrollytelling 12 (nube y gotas confinadas al panel visual, texto/CTA libres, "la lluvia se descubre, no se impone"), rendrers sin texto horneado. Única observación en 11: la nube es estilizada, no realista — aceptado como consistente con el resto del sitio. El revisor coincide en congelar: **RAIN / CLOUD SYSTEM: STATUS LOCKED** (una nueva iteración tiene más probabilidades de empeorarlo). Su recomendación de siguiente bloque (mayor valor): 1) vista "Cómo funciona" — ciclo del agua sobre el modelo (lluvia → sustrato → drenaje → depósito → bomba → goteo) animado; 2) interacción directa con componentes (hover/click EC-5, OTT PLS, bomba, rebosaderos, electrónica — el modelo como navegación); 3) transiciones cinematográficas cortas entre fases; 4) storytelling de la sección inferior (capítulos reales); 5) cierre de página con aplicación arquitectónica/contexto real.



## Qué pasó entre la ronda 10 y esta re-shot

La ronda 10 (renders sin texto + ficha de la lámina + scrollytelling) tuvo una regresión clara en el feedback: la lluvia/nube del scrollytelling 2D **se dibujaba sobre el visor 3D en TODAS las fases** (01–09). Causa raíz: el `IntersectionObserver` de la galería reportaba `isIntersecting:true` con el rect coincidiendo exactamente con el borde inferior del viewport (y=1000 = alto del viewport); `scrollyOn` nacía `true` y las gotas (con viento hacia la izquierda) caían sobre el título/margen — visible sobre todo en 09-mobile (nube pegada al título "Northsky y sustrato").

### Correcciones aplicadas (r10b)

1. **Separación estricta de sistemas** (lo más importante): la lluvia 3D del visor se activa SOLO en `phase === 'overflow'` (ya estaba; se mantiene). El canvas 2D de la galería ahora solo dibuja con la galería realmente en pantalla: `IntersectionObserver` con `rootMargin: -90px` + verificación de rect en cada tick (cinturón y tirantes) + **assert de regresión en `check-viewer.cjs`** (`scrollyOn` debe ser `false` con el visor arriba de la página).
2. **Ancla al capítulo activo** (no al viewport): la nube se posiciona sobre la esquina del image panel que da al texto; las gotas se re-inyectan en la imagen del capítulo activo y **mueren al salir del rect de la imagen** (zona segura: nunca sobre título, párrafos, ficha técnica ni CTA). Cambio de capítulo → nube desliza con fundido (~700 ms); lluvia fade out 200 ms → respawn → fade in 350 ms. Sin arrastre físico entre capítulos. Capa más discreta: 30 gotas, alfas reducidas.
3. **Nube/lluvia 3D pulida** (11): nube −20% (`cloud.scale .8`), gris frío translúcido (`0xd7dbde`, opacity .8 — adiós blanco puro "emoji"), 90 gotas (−25%), longitud/velocidad con variación, opacidad de línea .65. Zona de spawn sigue acotada al módulo (0.72×0.48 m) — intacta.

## Qué revisar por imagen

- **01–09 (visor):** cero nube/lluvia en cualquier fase — comparar con la ronda anterior donde aparecía en el margen izquierdo. El resto de la composición no cambió.
- **09-mobile:** el título "Northsky y sustrato" y la zona superior deben estar limpios de nube y gotas.
- **11-overflow-rain:** nube sobre el módulo (pequeña, gris-blanco), gotas cayendo sobre el contenedor de rebosaderos únicamente; el texto "Rebosaderos" libre de lluvia.
- **12-gallery-rain:** en un capítulo con texto a la izquierda, la nube está arriba-izquierda de la imagen; en uno con texto a la derecha, arriba-derecha. Las gotas caen solo sobre la imagen del capítulo, sin tocar títulos, párrafos, ficha ni CTA. Al hacer scroll de un capítulo a otro, la nube se desliza con fundido y la lluvia se recicla en la imagen nueva.
- **10-gallery:** renders sin texto (se mantiene el criterio de la ronda 10 — sin reintroducir títulos/tablas/cifras; las líneas de cota y geométrica sí pueden permanecer).

Nota: el pulso es animación temporal y la lluvia también (una captura ve un instante del ciclo). La galería debe seguir sintiéndose limpia: el efecto de lluvia es secundario, el contenido manda.

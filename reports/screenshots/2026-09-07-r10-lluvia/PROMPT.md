# Feedback ronda 10 — segunda pasada (r10b)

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

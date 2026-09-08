# Feedback ronda 10

Pase de edición sobre ronda 8, sin rediseño. Dos peticiones de Hermann: (1) renders **sin texto** — se quitó todo lo que decía "DEMO", "datos sintéticos" y las anotaciones de las laminas (hud, tablas, cotas), porque ese texto se explica en la web; (2) **scrollytelling** de nube + lluvia sobre la galería, con la nube siguiendo el lado del texto al hacer scroll.

Revisar, por imagen:

- **01–09 (visor):** composición intacta respecto a ronda 8. El visor no cambió aquí. Confirmar que no hay regresión: agua azul, guías, pulso ámbar, menú 1 fila, móvil.
- **10-gallery:** los 9 renders ahora van sin texto ni tablas; la ficha de la lámina sustituye las cifras en HTML. Revisar que el capítulo de alzado muestra la ficha (capas 0–800 mm) y el de instrumentación la ficha EC-5 / OTT PLS, y que **no hay texto horneado** en ninguna imagen (se aceptan líneas de cota y geométrica; son parte del dibujo).
- **11-overflow-rain:** lluvia 3D en el rebosadero — nube pequeña sobre el módulo, gotas con física (solo en fase overflow, 2 draw calls). Confirmar que cae sobre la zona de los rebosaderos y no sobre el texto ni sobre todo el visor.
- **12-gallery-rain:** fase galería — nube posicionada **del lado del texto** de cada capítulo (cambia de lado con el scroll, con easing), gotas cayendo con gravedad sobre las imágenes. Página con 9 capítulos + 1 sección libros; en captura centrada en un capítulo de texto a la izquierda la nube debe estar arriba-izquierda; en uno de texto a la derecha, arriba-derecha.

Alcance web: `scrollytelling` es una capa 2D sobre la galería (z-index 40, pointer-events none), sin WebGL; se oculta con `prefers-reduced-motion`. La lluvia 3D del visor no debe solapar el texto del capítulo (se pausa en vista por defecto).

Sugerencia: en móvil (foto 09) verificar que el scrollytelling no reduce FPS al hacer scroll sobre la galería — si hay dudas con el toggle de física (`threejs`), los renders queda igual.

Resultado esperado: renders limpios y profesionales sin letras ilegibles; galería con lluvia que acompaña la lectura sin tapar el texto; visor sin regresiones.

# Feedback ronda 11b — polish visual de "Cómo funciona" (13) tras el review de r11

## Resultado del review de r11 (2026-09-08, mismo revisor)

**01–12 PASS y se congelan**: rain/cloud 3D, gallery cloud, gallery sin gotas,
navegación existente, ghost/focus, móvil, cámaras de fases anteriores — "no tocar
ni reabrir salvo regresión real". **13 es buena conceptualmente y se conserva, pero
necesitaba un pase visual** — aplicado completo en esta ronda.

## Qué se cambió (todo dentro de la fase cycle, nada más se tocó)

1. **Perlas**: diámetro **−37%** (0.012 → 0.0075 m) y opacidad **0.85 → 0.6**;
   escala ±10% por perla (fija, no aleatoria en el tiempo). 48 perlas conservadas.
2. **Línea de ruta**: opacity 0.3 → **0.28**, y ahora con **intensidad por vértice**
   (240 muestras): el tramo de la etapa activa va **al 100%**, el resto de la ruta
   a **35%** (perlas a 55%) — la ruta completa se sigue viendo, pero la etapa en
   curso manda. Se conecta: subtítulo ↔ tramo activo ↔ componente físico.
3. **Etapa 1**: las primeras perlas del ciclo brillan un punto más (×1.35) para
   marcar la entrada del agua (sin nube nueva; el sistema rain/cloud congelado
   no se tocó).
4. **Framing**: cámara +7% de distancia (2.8 → 3.0): el follaje ya no se corta,
   quedan ~20–30 px sobre la hoja más alta.
5. **Flujo**: espaciado ligeramente orgánico (±0.008 en fracción de vuelta) y
   velocidad ±5% por perla — agua desplazándose, no nodos de spline.

## Qué revisar por imagen

- **01–12:** sin cambios respecto a r11 (0 regresiones — nada fuera de la fase
  cycle se tocó; el sistema rain/cloud está congelado desde r10c).
- **13-cycle-stage4** (bomba + riser + anillo en plena intensidad): el tramo
  bomba→riser→filtro→válvula→goteo es el brillante; el resto de la ruta se ve
  tenue; perlas pequeñas y discretas; producto protagonista.
- **13-cycle-stage1** (lluvia/entrada): el tramo corto inicial + la cabecera del
  ciclo (punto de entrada) brilla; follaje completo con margen.
- **13-cycle-stage3** (depósito): el tramo infiltración→entrada al depósito es el
  brillante; el nivel de agua del depósito alto (acumulando); el de stage4 en
  descenso (bombando).
- Las tres tomas: 48 perlas repartidas por TODA la ruta (agua presente en todo el
  recorrido, no solo en el tramo activo), línea teal guía secundaria.

## Aceptación esperada (criterios del revisor)

- Planta completa, ruta completa visible, producto sigue siendo protagonista.
- Las partículas ya no dominan (no parecen LEDs ni cuentas de collar).
- La etapa activa se identifica sin leer (el tramo brillante coincide con el subtítulo).
- El depósito cambia de nivel coherentemente entre tomas (stage3 alto / stage4 bajando).
- Sin regresiones 01–12.

## Si pasa

El revisor dijo explícitamente: "después de este pase, congelar también CÓMO
FUNCIONA" y que **no seguiría trabajando el visor principal** — el siguiente salto
de valor sería el **cierre arquitectónico de la página** (RainLab en contexto real,
"esto es lo que diseñamos y así viviría en un espacio" → ítem 5 de NEXT_STEPS §5).
Nota: 13 es animación: cada captura es un instante; el bucle ~16 s completo.

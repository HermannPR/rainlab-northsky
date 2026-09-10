# Bioretention: despliegue del modelo v02

Producción: https://bioretention.vercel.app/
Deployment: `bioretention-ozknblbzm-hermannprs-projects.vercel.app` (READY, producción).
Proyecto: `hermannprs-projects/bioretention` (`prj_aBe0jnARVYexDGVG8fz9iFFJvPlN`).
CLI Vercel 59.11.7, sesión de `hermannpr`. Desde `web/bioretention/`:

```powershell
npx vercel@59.11.7 deploy --prod
```

El proyecto está vinculado en `web/bioretention/.vercel/`, así que no hace falta
`--scope`. El despliegue es por CLI: **un push a GitHub no despliega nada**, las
dos cosas van por separado.

## Qué cambió

Es el primer despliegue con el modelo v02 y con las tres correcciones de la ronda:

- **Vegetación v02** — 17.024 triángulos por mata en vez de ~2.700. El visor pasa
  a contar lo mismo que los WebP que la página ya enseñaba.
- **Aro separado 1 mm del casco** — el z-fighting que centelleaba al orbitar.
- **Transmisión del agua apagada** — el `Transmission Weight` 0,6 del estudio
  metía al agua en la lista de transmisivos de three.js y eso forzaba un segundo
  pase de las 54 mallas opacas en cada frame: 54 → 108 draw calls y 0,27 → 5,21 ms
  por frame. No era la vegetación.
- **Pivote de la órbita en el centro de lo que se ve** — el corrimiento de héroe
  de 0,60 m lo dejaba fuera de la pieza, y era lo que se veía como «gira
  extraño».
- **La página abre explosionada y con el frente fuera**, con un velo del azul de
  escena para que el titular se lea sobre la vegetación.

## Comprobación

Contra producción, no contra localhost:

```powershell
cd web
$env:RAINLAB_URL = 'https://bioretention.vercel.app'
$env:RAINLAB_PATH = '/'
node check-bioretention.cjs
```

**51/51 en verde**, incluidos `no failed requests` y `no console errors`.

Los tres GLB que sirve producción coinciden byte a byte con los exportados:

| | bytes en producción | bytes locales |
|---|---|---|
| `rainlab-m.glb` | 2.169.100 | 2.169.100 |
| `rainlab-s.glb` | 2.178.100 | 2.178.100 |
| `rainlab-l.glb` | 2.256.616 | 2.256.616 |

Y los márgenes de encuadre medidos en producción salen idénticos a los de local
—0,781 / 0,822 / 0,724 de 1,000, con el vértice más exterior en
`RAINLAB_BIO_FAMILY_M_BASE` y `RAINLAB_BIO_M_RIGHT_DATA001`—, que es la prueba de
que lo desplegado es exactamente lo que se probó.

`styles.css?v=studio05` y `app.js?v=studio08`; `exploded` es el botón con
`aria-pressed="true"` en el HTML servido.

## Lo que sigue pendiente

- La suite de comprobaciones sólo mide el encuadre en **M**. El `k` de `HERO_FIT_L`
  —el que retira la cámara para que L entre en el cuadro— no lo ejercita ninguna
  comprobación. Los tres sets de capturas de 1920×1080 sí lo cubren a ojo.
- El `.glb` se sirve en brotli (`Content-Encoding: br`, `Content-Type:
  model/gltf-binary`), así que en el alambre pesa 0,86–0,89 MB por modelo.
- La conexión hidráulica entre módulos sigue sin validar, y la mezcla vegetal es
  ilustrativa.

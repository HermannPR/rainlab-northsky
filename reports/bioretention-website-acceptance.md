# RainLab Biorretention — website acceptance

Date: 2026-09-09
Status: **complete and verified locally**. Not deployed (none was requested).

Local URL: `http://127.0.0.1:4173/bioretention/` (serve with `npm run dev` from `web/`).

## 1. 21st.dev MCP — real use, with provenance

The 21st.dev tools were **not** exposed as native callable tools in this session; only
the Vercel MCP server was registered. Connection was made through a local JSON-RPC
client (`scripts/21st_session.py`, `scripts/21st_call.py`) that talks to
`https://21st.dev/api/mcp` over HTTPS.

The API key was supplied as `TWENTY_FIRST_API_KEY` in the process environment. It was
never written to any file, log, report, screenshot or commit. Verified by grep for the
real key across the project: absent.

Handshake result: server `21st`, version `0.1.1`, protocol `2024-11-05`, `tools`
capability advertised.

Tools actually called (`tools/list` inspected first, per the handoff):

| Tool | Purpose |
|---|---|
| `get_inspiration` | Art direction for the editorial/architectural brief (2 calls) |
| `search` | Component discovery across hero / process / table / selector / footer (5 calls) |
| `get_component` | Retrieved real source for 4 components |

**Important correction to the handoff's assumptions.** The documented `generate` tool
does **not** exist on this server. The live tool set is `search`, `search_picker`,
`get_inspiration`, `search_logo`, `get_component`, `get_theme`, plus bookmark, team,
profile and publishing tools. No generation endpoint was used or is available.

### What actually informed the build

Component **preview images were downloaded and visually inspected**, not just listed:

- **`hero-07` "Editorial Image Hero"** (id 19077, felipemenezes098) — the page's
  primary structural reference: full-bleed image above, small uppercase tagline, large
  serif headline offset against a narrower body-copy column, inline CTAs. Source
  retrieved and read (props, `variantStyles` scale steps, reduced-motion handling).
- **`hero-05` "Editorial Hero"** (id 19075) — same family; confirmed the tagline/
  headline/description rhythm used in the interior sections.
- **`how-it-works-2` "How It Works Timeline"** (id 19863, 7ovr) — reference for the
  eight-step water journey: numbered steps in a bordered grid with hairline rules and
  title-plus-copy density. Adopted as a numbered grid rather than a vertical timeline
  because eight stages stack better laterally.
- **`segmented-control`** (id 23552, ddoemonn) — the S/M/L selector: radio-group
  semantics, `aria-pressed`, arrow-key roving focus, and an animated sliding thumb.

`get_inspiration` returned weak matches (VHS hero, neon text, gooey morphing). Those
were **not** used; the catalogue search and the component previews carried the design.
This is recorded honestly rather than presented as a strong inspiration result.

No React/Tailwind shadcn code was installed. The references are MIT-style catalogue
components for a React stack; this page is dependency-free vanilla HTML/CSS/JS with
local Three.js, so the **patterns were adapted**, not the code copied.

## 2. What was built

`web/bioretention/` — a new page. The existing Northsky site in `web/` is untouched
and still serves.

- `index.html` — hero, anatomy, exploded, water journey, sizes, 3D explorer,
  modularity, maintenance, family, footer.
- `styles.css` — warm off-white / charcoal / muted olive; system serif display over
  sans body; fluid type; reduced-motion support.
- `app.js` — content rendering, segmented control, reveal-on-scroll, and the 3D explorer.
- `ficha.html` + `sheet.js` — working technical sheet rendered from the same data.
- `data/product.json` — page-side product data, mirroring the Blender config.
- `vendor/` — local Three.js (`three.module.js`, `three.core.js`, `GLTFLoader`,
  `OrbitControls`, `BufferGeometryUtils`). **No CDN dependency at runtime.**

### Explorer

Uses the real exported GLBs. Assembled / section / exploded views; per-view camera
framing; S/M/L switching in sync with the size selector; orbit, zoom, reset.

## 3. Three real bugs found by testing, and fixed

These are worth recording because each one passed a naive check:

1. **The model was never added to the scene.** Node counts, bounds and dimensions all
   passed while the canvas rendered four lights and nothing else. Fixed by adding the
   GLTF root to the scene, and the test now reads framebuffer pixels so it cannot
   silently pass again.
2. **GLB materials exported as pure white.** Materials whose Base Color is driven by a
   ColorRamp node (anthracite, gravel, soil, edge, hdpe, bark, fabric, ground) wrote
   **no `baseColorFactor`** — the glTF exporter cannot express that graph and dropped
   it silently. The cabinet rendered white instead of anthracite. Fixed in
   `export_bioretention_web.py` by evaluating each ramp at its midpoint and baking it
   into a flat factor **on the in-memory copy only**; the source `.blend` is never
   saved. This is an export-side fix, so the Blender renders are unchanged.
3. **Mobile horizontal overflow** (456 px content in a 390 px viewport): `aspect-ratio`
   combined with a `min-height` floor forced the viewer stage wider than its container.
   Replaced with a clamped height.

Two further issues were corrected: the explode offsets were too crude to match the
master presentation (now mirrors the generator's own recipe — layer gap 0.14, front
panel −Y, right panel +X, in glTF space), and each view now inherits its own camera
framing so the taller exploded stack is not cropped.

## 4. Branding and render cleanup

- `config/rainlab_bioretention_parameters.json`: `"brand"` is now `RainLab`
  (was `"RainLab by Deroose"`).
- Generator presentation: title now reads the brand from config; the
  `BIORRETENTION v01 / DEMO CONCEPT / HYDRAULICS TBD` footer banner and its panel are
  gone; legends reduced to the section and maintenance views only; captions shorten to
  `EXTERIOR | 1.20 x 0.80 x 0.60 m`; the intermodule note and the maintenance legend's
  `Flow / orifice: TBD` line were removed as presentation text, and the size list and
  layer depths now read from config instead of being hardcoded.
- All six `deliverables/renders_bioretention/*.png` regenerated clean. Verified
  visually: no Deroose, no DEMO banner. "RainLab" plus a discreet caption remains.
- **No Deroose string exists anywhere under `web/bioretention/`** (grep-verified).

### Honest engineering metadata was preserved, not deleted

`validation_state: DEMO`, `flow_rate: TBD`, `orifice_diameter: TBD` and
`underdrain_diameter: TBD` all remain in the config JSON and in the `.blend` custom
properties. The page states plainly that storage figures are concept references and
that orifice sizing and flow rate are still pending. Removing presentation labels did
not validate any hydraulic claim.

## 5. Verification

`scripts/build_rainlab_bioretention.py --render all --rerun` then `--verify-reopen`:
all 31 model checks pass, `generator_rerun: PASS`, `reopen: PASS`.

Northsky master preserved, SHA256 unchanged:

```
EA77C649638F4DA7692C618F9AB0643382E568BD5619C1A45CEDE31F328521A0
```

`npm run test:bioretention` → **39/39 PASS**, driving a real browser:

- model root in scene and canvas genuinely rasterising (pixel readback);
- cabinet shell measures 1.20 × 0.60 × 0.80 m for M, and S/L match their configs;
- all key components present as units (water, underdrain, restrictor, overflow,
  prefilter, cleanout, substrate, gravel, transition, vegetation, body);
- no positional drift across 12 explode/assemble cycles;
- orbit by real pointer drag; orbit settles with no teleport (guards the historical
  re-armed-auto-orbit bug); reset returns to the canonical view;
- every view fits in frame; segmented control and viewer stay in sync;
- no console errors, no failed requests, no horizontal overflow, desktop or mobile.

The existing Northsky suite (`npm test`) was left alone.

Screenshots: `reports/bioretention-web-check/` — desktop and mobile full pages, each
explorer view, both alternate sizes, each section, and the technical sheet.

### Not verified

- No deployment was performed or is claimed.
- GLB appearance was confirmed in headless Chromium (SwiftShader). Real-GPU output was
  not checked on this machine.
- The section view's panel-removal rule is keyed on semantic names because S and L
  carry only `BIO_FAMILY_SML` views, as the handoff warned. It is correct for the M
  master and applies consistently to S/L, but S/L section presentation was not
  individually art-directed.

## 6. Honest product claims

The page makes no claim of installations, certified performance, invented flow rates,
litres per minute, emptying times or filtration percentages. There are no pumps,
sensors, electronics, irrigation controllers or telemetry, and none were copied from
the Northsky site. CTAs go to the explorer and the technical sheet — no fake contact
form, no placeholder submission.

## 7. Reproduce

```powershell
# serve
cd web; npm run dev

# model + renders  (~4 min)
& 'tools/blender-5.2.1-windows-x64/blender.exe' --background --python 'rainlab-northsky/scripts/build_rainlab_bioretention.py' -- --render all --rerun
& 'tools/blender-5.2.1-windows-x64/blender.exe' --background --python 'rainlab-northsky/scripts/build_rainlab_bioretention.py' -- --verify-reopen

# web assets (images + GLBs, ~30 s)
& 'tools/blender-5.2.1-windows-x64/blender.exe' --background --python 'rainlab-northsky/scripts/export_bioretention_web.py'

# browser checks
cd web; npm run test:bioretention
```

For further 21st.dev calls, set `TWENTY_FIRST_API_KEY` in the environment and use
`scripts/21st_call.py`; the key is read from the environment only and never persisted.

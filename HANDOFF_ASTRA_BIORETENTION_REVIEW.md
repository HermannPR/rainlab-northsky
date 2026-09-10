# Handoff → Astra: review the current Biorretention website, then elevate it with 21st.dev

> **ESTADO · SUPERADO** — 2026-09-10 · **No usar como instrucciones.**
> Sus dos encargos ya se ejecutaron: Astra hizo la sesión de estudio v02 y la ronda que este
> documento abría se cerró y se desplegó a producción. Se conserva como registro de lo que se pidió.
> **No hay handoff activo**: el trabajo sigue en sesión, y el estado de la web vive en el brain,
> nodo `rainlab-biorretention-state`. Para producto, contenido, marca y pipeline sigue mandando
> `HANDOFF_BIORETENTION_WEBSITE.md` (2026-09-09, VIGENTE EN PARTE).

You built the base of this project and wrote `HANDOFF_BIORETENTION_WEBSITE.md`. A later session
took that base through four rounds of user-directed change on the website and the Blender model.
This document hands that work back to you with two jobs:

1. **Review what changed** — challenge it, especially the performance and correctness claims.
2. **Raise the page to very high quality using the 21st.dev MCP**, pulling in a lot of material
   from it, not just one component.

Read `AGENTS.md` first. Then this. `HANDOFF_BIORETENTION_WEBSITE.md` is still accurate on product
facts, content rules, Blender pipeline and acceptance criteria, and this document does not repeat
it. Where the two disagree about the *current state of the website*, this one is newer.

---

## 1. What the user asked for, in order

| # | Request (verbatim, Spanish) | State |
|---|---|---|
| 1 | "quiero que la parte del 3d sea lo primero que se ve, asi como la otra pagina northsky" | done |
| 2 | "do a check on 21st dev mcp so we can plan different implementations… i want maximum creativity" | **plan only; MCP not reachable this session** |
| 3 | "tambien quiero el mismo fondo que usamos en la vieja pagina northsky" → clarified: "fondo de la escena 3d de blueprint core" | done |
| 4 | "mejoras visuales para el diseño en blender, la tierra se ve plana, las flores se ven no naturales… cambios altamente optimizados para evitar bajar el performance" | done |
| 5 | scope clarifying answer: "muevelo desde donde necesites, puedes usar blender y revisar screenshoots"; flowers → **"Vegetación sin flor"** | applied |
| 6 | This handoff | you are reading it |

Authorized latitude, per the user: move things wherever needed, use Blender, review screenshots,
or ask him for a review.

---

## 2. What changed since your handoff

Everything is in `web/bioretention/`. All of it is untracked in git (the whole directory is new),
so `git diff` shows nothing — use the descriptions below.

### 2.1 The 3D viewer is now the first screen

`index.html` — the `.explorer` section moved to be the first child of `<main>`. The old `.hero`
was deleted, and a duplicate mid-page `#explorador` (left over from the move) was deleted too.
The topbar is now:

```html
<a href="#seccion">Anatomía</a> <a href="#recorrido">El recorrido</a>
<a href="#tamanos">Tamaños</a> <a href="#mantenimiento">Mantenimiento</a>
<a class="explorer-jump" href="ficha.html">Ficha técnica</a>
```

The skip link points at `#explorador`. The family section CTA changed from `.hero-cta` to
`.cta-row` ("Volver al modelo").

Layout follows the Northsky pattern: `.explorer` is `height: 100svh; min-height: 540px`, the canvas
fills it, and the identity text (`.stage-story`) is absolutely positioned over it at
`left: var(--column-inset)`.

**One design decision worth your scrutiny.** The bar is *always* `position: fixed`, and only its
background changes between the immersive and documentation states. I first wrote it as
`sticky` → `fixed`, which is the obvious reading of the Northsky pattern, but `sticky` occupies
layout space and `fixed` does not, so the swap jumped the whole page by the bar height (~79px).
Always-fixed avoids the jump at the cost of needing `--column-inset`:

```css
--column-inset: max(var(--gutter), calc((100% - var(--max)) / 2 + var(--gutter)));
```

That keeps full-bleed overlay content on the same axis as the content column. If you find a cleaner
resolution, the constraint is only "no vertical jump when the state flips".

### 2.2 The blueprint scene background

Ported from the Northsky core, CSS-only, over a transparent WebGL canvas:

```css
.explorer {
  background-color: var(--blueprint);              /* #172b3b */
  background-image:
    radial-gradient(ellipse at 68% 45%, transparent 15%, #101f2dd9 100%),
    linear-gradient(#89b5d00c 1px, transparent 1px),
    linear-gradient(90deg, #89b5d00c 1px, transparent 1px),
    linear-gradient(#89b5d00c 1px, transparent 1px),
    linear-gradient(90deg, #89b5d00c 1px, transparent 1px);
  background-size: auto, 24px 24px, 24px 24px, 120px 120px, 120px 120px;
}
```

Scene side: `scene.fog = new THREE.Fog(0x172b3b, 4, 12)`, `toneMappingExposure = 1.25`, hemi ground
`0x2b4257`, key light `2.6`, rim `1.3`.

**The subtle part.** Northsky's viewer lifts near-black GLB materials for the dark background via a
`palette` map. The Biorretention materials are even darker (anthracite 0.039, edge 0.078, hdpe 0.032,
black 0.018) and read as flat black holes against `#172b3b`. `liftForBlueprint(root)` in `app.js`
remaps them by material name after load. If you change material names in Blender, this silently
stops matching — check `BLUEPRINT_TINT` before touching the exporter.

### 2.3 Blender: vegetation without flowers, and a substrate with relief

`config/rainlab_bioretention_parameters.json`: removed `flower_count`, `flower_radius`,
`stem_radius`, and `"flower"` from `presentation.colors`. Added `blade_segments: 9`,
`sedge_clumps: 16`, `sedge_blades: 9`, `sedge_height_min: 0.20`, `sedge_height_max: 0.30`,
`substrate_relief: 0.014`, `substrate_cells: 24`.

`scripts/build_rainlab_bioretention.py`:

- `plants()` now calls a new `blade_patch()` twice — a tall clump family
  (`plant_clumps` × `blades_per_clump`) and a short sedge family at 0.62 spread — both into the same
  three vertex/face lists, tagged `CAREX_0..2` with component `vegetation`. Each blade is a
  graduated ribbon: width tapers `(1 - t·0.82)` and bulges with `sin(πt)^0.7`; reach follows
  `t²(1-droop) + droop·t`; 34% of blades get `droop` in 0.14–0.46, the rest 0–0.16.
- New `soil_slab()` replaces the flat substrate box. A `substrate_cells` grid with superimposed
  sinusoids (`.55·sin(21x)cos(17y) + .22·sin(47(x+y)) + .6·sin(7.3x+1.2)cos(5.1y-0.4)`) scaled by
  `substrate_relief`, skirted down to the layer bottom along an ordered edge contour.
- The layer loop now excludes SUBSTRATE; both panels are built by `soil_slab` in a separate loop.

**Why the soil looked flat, and this is the finding that matters most to you:** the browser was
never showing the Blender substrate material. `flatten_base_colors()` in
`scripts/export_bioretention_web.py` bakes ColorRamp-driven Base Color down to a flat factor,
because glTF cannot express that node graph. The relief is the fix that survives export; the grain
still does not. **If you want the grain in the browser, the exporter is the place to change, not
the generator.** I did not touch `export_bioretention_web.py` — it is unchanged from your version.

### 2.4 Performance: a real win, found by accident

While counting meshes I found that 102 of the 155 GLB meshes are individual gravel stones.
`mergeComponents(root)` in `app.js` merges meshes sharing `(userData.component, material uuid)`
using `mergeGeometries` from `vendor/jsm/utils/BufferGeometryUtils.js` (vendored locally; the page
has no CDN dependency). Applied to `vegetation` and `gravel` only.

Two traps I hit, so you do not re-hit them:

- `mergeGeometries` returns `null` when attribute sets differ — gravel has UVs, leaves do not. The
  fix is to intersect the attribute names across all parts, delete the rest, `toNonIndexed()` and
  `clearGroups()` before merging. My first fallback path also dropped `userData.component`, which
  quietly produced 108 unlabelled meshes.
- The first implementation reparented meshes into a `Group` without combining geometry, so draw
  calls never moved. Reparenting is not merging.

### 2.5 New: scroll-driven section assembly

`#explosionado` now assembles as it scrolls, following the *Container Scroll Animation* technique
(see §4). One module in `app.js`, ~120 lines, plus three CSS blocks.

- One `--p` custom property per figure, written with `setProperty`.
- Spring feel without a library: exponential approach (`p += (target - p) * 0.16`) inside a
  self-terminating `requestAnimationFrame` loop.
- **The scroll listener is only attached while the figure is within ±35% of the viewport.**
  An `IntersectionObserver` attaches it on approach and detaches it once the figure is behind the
  point where its progress can still change. Outside that band the page has no scroll listener
  of its own.
- `is-armed` / `is-settled` gate the `will-change` promotion so compositing layers are released
  at rest. `is-armed` is required: at the instant of a scroll the figure is not yet settled, and
  gating on `is-settled` would drop the transform for a frame.
- Reduced motion, no `requestAnimationFrame`, or no `IntersectionObserver` → the figure is born
  assembled (`is-locked`, `--p: 1`, `transform: none`), with no loop installed at all.

`window.__rainlabNudge` exists solely because headless Chromium delivers no `load` or `scroll`
events, so screenshot scripts must kick the loop manually. It does not skip the spring.

---

## 3. Verification — reproduce this before you trust any of it

```powershell
cd "C:\Users\herma\Desktop\PROGRAMMING SCHOOL TYPESHI\BLENDER MCP\rainlab-northsky\web"
python -m http.server 4173 -d .        # if not already up
node check-bioretention.cjs            # expect: 45 PASS, "ALL CHECKS PASSED"
node probe-perf.cjs                    # draw calls, triangles, CPU render time
node probe-scrollband.cjs              # layout stability + reduced-motion branch
node probe-unlabelled.cjs              # meshes with no component tag
node probe-errors.cjs                  # console + page errors
node shoot-detail.cjs                  # section screenshots into reports/
```

Probes I added: `probe-perf.cjs`, `probe-errors.cjs`, `probe-scrollband.cjs`,
`probe-unlabelled.cjs` (plus `probe-merge.cjs` from earlier). They are diagnostics, not gates.

### Measured

| Metric | Before | After |
|---|---:|---:|
| Draw calls (M, assembled) | 155 | **54** |
| Triangles | 33,396 | 33,396 (identical) |
| CPU render, median / p95 | 0.8 ms | **0.2 / 0.3 ms** |
| Scene meshes | 155 | 54 |
| GLB size (M) | 1.92 MB | **1.55 MB** |
| GLB vertices | 54,584 | 46,828 (−14%) |
| GLB nodes | 233 | 152 |
| Layout box at `--p` = 0 / 0.5 / 1 | — | **identical, 563.64 × 422.72 px** |
| Blender validation | — | 31/31, `source_intact: true` |

Northsky master SHA256 re-verified this session, unchanged:
`EA77C649638F4DA7692C618F9AB0643382E568BD5619C1A45CEDE31F328521A0`

**A caution about measurement that cost me a cycle.** My first `probe-perf.cjs` reported a 359 ms
median frame and I nearly reported it as a regression. Under Playwright the browser composites in
bursts, so wall-clock frame interval measures the harness, not the viewer. What is attributable is
CPU work per frame (`renderer.info` + time around the `render` call). Do not reintroduce a
wall-clock FPS number into this repo's claims.

---

## 4. The 21st.dev MCP — where it actually stands

**Be careful here. Two contradictory things are true and both matter.**

- A previous session **did** connect. `reports/21st-pass2.jsonl` holds six successful `search`
  calls and `reports/21st-previews/` holds four downloaded previews. So the connection has worked
  and is not theoretical.
- **This session it was not reachable.** `API_KEY_21ST`, `21ST_API_KEY`, `TWENTYFIRST_API_KEY` and
  `MCP_21ST` are all unset in process, user and machine scope. `~/.claude.json`,
  `~/.claude/settings.json`, `~/.claude/mcp-needs-auth-cache.json` and a repo `.mcp.json` search all
  come up empty for "21st". No 21st tools were exposed to my tool list.

So: **ask Hermann for the key at the start of your session.** He has supplied it before.

### Credential rules — non-negotiable

- The key is supplied in conversation or by the user's secure environment. **It must not appear in
  source, frontend code, logs, reports, commits, or any handoff — including this one.**
- `scripts/21st_bridge.py` (yours) already does the right thing: it reads the key as the first line
  of stdin and never saves it. Its one attempted launch failed on stdin EOF — feed it from a
  subprocess or a persistent input channel, and never from a visible PTY that echoes.
- Its endpoint is `https://21st.dev/api/mcp`, header `x-api-key`, protocol `2024-11-05`, carry the
  returned `Mcp-Session-Id`. Accept `application/json, text/event-stream`.
- **Inspect `tools/list` before inventing arguments.** Names to expect from the search output:
  `search`, `get_component`, `get_inspiration`, `get_usage`. Confirm, do not assume.
- `search` is free and metadata-only. **`get_component` is the paid step and draws on a daily
  retrieval quota — call `get_usage` before spending it, and spend it on the components you will
  actually adapt.** Previews are at `cdn.21st.dev`, fetchable without the key.
- Never represent local work as a 21st.dev response. If auth stays blocked, say so plainly.

### The plan I proposed and the user approved

The honest framing I gave: 21st.dev is React + Tailwind, copy-paste, and this site is vanilla
HTML/CSS/JS with a hand-rolled Three.js viewer. Nothing pastes in. **What transfers is the
technique, and every one of these is cheaper to hand-write than to integrate.**

| # | Component | Where | State |
|---|---|---|---|
| 1 | **Container Scroll Animation** — Aceternity, 8.5k | `#explosionado` | **done**, §2.5 |
| 2 | **Scroll Media Expansion** — @arunachalam, 9.4k | `.band-media` figures | pending |
| 3 | **Radial Orbital Timeline** — @jatin-yadav05, 6.7k | `#recorrido` | pending |
| 4 | **Spotlight Card** — @jahed, 7.7k | `.specs`, S/M/L buttons | pending |

The mechanism of #1, which is the one worth reusing: the original binds `useScroll` to a container
and maps progress through `useTransform` to `rotateX` 20°→0, `scale` 1.05→1, and `translateY` [0,
−100], all passed through `useSpring` (stiffness ~100, damping ~30), with `perspective: 1000px` on
the parent. In vanilla that is one `--p` and:

```css
transform: perspective(1000px)
           rotateX(calc((1 - var(--p, 0)) * 15deg))
           translateY(calc((1 - var(--p, 0)) * -36px))
           scale(calc(1 + var(--p, 0) * 0.08));
```

The `setupScrollBands()` infrastructure in `app.js` already generalizes to N figures — **#2 is
mostly adding `data-scroll-progress` to the other `.band-media` figures and a second transform
recipe.** Do not build a second scroll system.

Rejected, with reasons, in case the user asks again: *Background Paths* (permanently-live canvas
right where draw calls were just cut 155→54); *Spline Scene* (we have real Blender geometry already);
*Liquid Glass Button* (the segmented control already has a sliding `.segmented-thumb`); marquees,
carousels, pricing, testimonials (wrong genre for a technical dossier).

### What the user actually wants from you here

> "usando el mcp de 21st dev haga la pagina de muy alta calidad incluyendo **mucho material de ahi**"

Maximum creativity, and quantity of material — not one component. The four above are the ones I
scoped; **you are expected to search further and bring more.** The user explicitly said he wants
creativity. Constraints on whatever you bring:

- No runtime CDN dependency for anything load-bearing (vendoring locally is established practice
  here — see `vendor/`).
- No build step, unless you and Hermann agree to an isolated new app. The current page is
  framework-free and passing 45 checks; a React rewrite to accommodate pasted components would
  discard that and is a decision for Hermann, not a convenience for us.
- Whatever you add must keep the measured budget in §3 intact, or you must state the new numbers.

---

## 5. Things I want you to review adversarially

1. **Six meshes carry no `userData.component`** (found this session, `probe-unlabelled.cjs`):
   `RAINLAB_BIO_M_{PERMEABLE_SUPPORT,RIGHT,UNDERDRAIN}_DATA{,_1}` — 7,896 triangles. These are the
   material-split children the glTF exporter creates; the `extras` land on the parent node and the
   children do not inherit. Consequences: they never merge by component, and **any component-based
   visibility rule silently skips them.** The section-view tests pass, so hiding must currently work
   off node-name prefixes and not `component` — which means the two mechanisms disagree. Decide
   whether to fix at export (propagate `extras` to split children) or at load (inherit from parent
   in `mergeComponents`). I did not change either.
2. **`liftForBlueprint` matches on material name strings.** It is the only thing standing between
   the viewer and flat black boxes on the blueprint background, and it fails silently if the
   exporter renames anything. A test that asserts each of the seven tint keys matched at least one
   mesh would remove the trap.
3. **The always-fixed topbar** (§2.1) — see if the jump can be avoided a cleaner way.
4. **The spring constant 0.16 and the ±35% observer margin are eyeballed.** They look right in the
   captured screenshots but I have no perceptual benchmark.
5. **`scroll-band.is-locked` is my name for two unrelated conditions** (reduced motion, and no-rAF).
   If you add another locked-style state, rename first.
6. **Blender side is unverified by you.** I regenerated and re-rendered (31/31 validation,
   `source_intact: true`), but the vegetation reads quite differently from the original. Look at
   `deliverables/renders_bioretention/01_exterior_M.png` and the `section-*.png` web captures and
   form your own view on whether it is better.

---

## 6. Constraints that must not break

- **Never "Claude" as author or contributor** in any commit. Author is Hermann `<hermann@local>`,
  and there is **no `Co-Authored-By` trailer**.
- **Screenshots do go into the repo**, under `reports/`. That is the established convention.
- **Do not commit large binaries** (`.blend`, 4K PNG) without Hermann's explicit decision.
- **`deliverables/RainLab_Northsky_v1.blend` must remain untouched** — hash in §3.
- Do not start new review/iteration rounds on your own initiative. Hermann closed that loop
  explicitly; he asks when he wants another round.
- Keep `validation_state: DEMO` and the honest TBD fields. The user wants *clean presentation*,
  never *inflated claims*. No invented flow rates, capacities, botanical selections or installations.
- The user's key decision on the S/M/L family stands: own brand, configurations per unit, **not**
  Deroose. Do not reintroduce Deroose attribution anywhere.

---

## 7. Suggested sequence

1. Read `AGENTS.md`, this file, and §2 of `HANDOFF_BIORETENTION_WEBSITE.md`.
2. Start the server, run the six commands in §3, confirm 45/45 and the performance numbers yourself.
3. Review the six findings in §5 and tell Hermann which ones you consider real.
4. Get the 21st.dev key from Hermann. `tools/list`, then `get_usage`.
5. `search` broadly for the genres the page still lacks; fetch previews freely (no key needed);
   spend `get_component` only on what you will adapt.
6. Finish #2, #3, #4 and add whatever else the searching turns up.
7. Re-run §3. If any number moved, state it.
8. Screenshots into `reports/`, short report with 21st.dev provenance — which tool calls, which
   components, what you took from each.

---

## 8. Acceptance for this round

- [ ] Review delivered as findings, not vibes; §5 answered point by point.
- [ ] 21st.dev actually used, with provenance recorded; no fabricated connection claim.
- [ ] Credential absent from frontend, source, logs, reports and commits.
- [ ] `check-bioretention.cjs` still 45/45, or every failure explained.
- [ ] Performance budget in §3 held, or the new numbers stated openly.
- [ ] Reduced-motion path still works for every animation added.
- [ ] No horizontal overflow, desktop and mobile.
- [ ] Northsky master hash still matches.
- [ ] Screenshots and report under `reports/`.

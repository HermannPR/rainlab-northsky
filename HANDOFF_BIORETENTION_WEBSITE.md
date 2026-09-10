# RainLab Biorretention — website handoff

> **ESTADO · VIGENTE EN PARTE** — 2026-09-09 · Leer con matices.
> **Sigue mandando** en: hechos de producto, reglas de contenido y de marca, pipeline de Blender,
> y criterios de aceptación. **Está superado** en todo lo relativo al **estado actual de la web**:
> para eso manda `HANDOFF_ASTRA_BIORETENTION_REVIEW.md` (2026-09-10), que además lista los
> cambios posteriores y los hallazgos abiertos. Donde discrepen sobre la web, gana el de 2026-09-10.

## User authorization and latest instructions

Build a NEW website for the new RainLab Biorretention product, using the **21st.dev MCP** for UI design/components. This is an implementation request: finish and test the website, not just propose a design.

The user subsequently added:

> also delete the by deroose since we are not using their plants, also want the renders to not say demo, etc etc, want them clean just little text.

Therefore:

- Brand the new product **RainLab**, without “by Deroose.”
- Clean the new product's presentation renders: no DEMO/TBD banners, large legends, or old attribution. A small RainLab title and discreet view caption are enough.
- Preserve truthful technical uncertainty in parameter metadata and technical documentation. Removing presentation labels does not validate hydraulic performance.
- The user supplied a 21st.dev MCP configuration and API key in the immediately preceding conversation. Treat it as a credential: do not put it in source, this handoff, frontend code, logs, or commits.
- The latest request was to STOP implementation and provide this handoff because only 10% usage remained. No further website implementation was performed after that request.

## Workspace and scope

Windows / PowerShell.

Workspace:

`C:\Users\herma\Desktop\PROGRAMMING SCHOOL TYPESHI\BLENDER MCP`

Project:

`C:\Users\herma\Desktop\PROGRAMMING SCHOOL TYPESHI\BLENDER MCP\rainlab-northsky`

Blender executable:

`C:\Users\herma\Desktop\PROGRAMMING SCHOOL TYPESHI\BLENDER MCP\tools\blender-5.2.1-windows-x64\blender.exe`

Read `rainlab-northsky/AGENTS.md` first. Its older Northsky instructions must be interpreted in light of the newer Biorretention brief and latest user instructions. The new brief is:

`C:\Users\herma\Downloads\ASTRA_RAINLAB_BIORETENTION_MODEL_V01.md`

That brief's “no website in this phase” restriction was superseded by the user's explicit new website request. Its product architecture and technical uncertainty still apply.

The project contains many existing uncommitted/untracked user files. Preserve unrelated work. Do not reset the worktree or rewrite the existing Northsky website. The chosen location for the new website is **`web/bioretention/`**, accessible as `/bioretention/` when serving `web/`.

No deployment was requested in this turn. Finish a locally working, reviewable website; do not assume permission to overwrite an existing production deployment.

## Exact current status

### Completed before the website request

- `deliverables/RainLab_Bioretention_v01.blend`
- `scripts/build_rainlab_bioretention.py`
- `config/rainlab_bioretention_parameters.json`
- `deliverables/renders_bioretention/01_exterior_M.png`
- `deliverables/renders_bioretention/02_cutaway_M.png`
- `deliverables/renders_bioretention/03_exploded_M.png`
- `deliverables/renders_bioretention/04_family_SML.png`
- `deliverables/renders_bioretention/05_interconnection.png`
- `deliverables/renders_bioretention/06_maintenance.png`
- `reports/bioretention-v01-acceptance.md`
- `reports/bioretention-v01-validation.json`

The model passed 31 checks, generator rerun without duplicate object names/count, and reopening in a fresh Blender process followed by rerendering the cutaway. Its new scene contains 1,932 objects. The original Northsky scene remains only as reference inside the new copy.

**The old Northsky master must remain untouched:**

`deliverables/RainLab_Northsky_v1.blend`

Verified unchanged SHA256:

`EA77C649638F4DA7692C618F9AB0643382E568BD5619C1A45CEDE31F328521A0`

### Completed during the website request

Created and successfully ran **`scripts/export_bioretention_web.py`**. It opens the accepted Biorretention file, exports web assets, and does NOT save or modify the source `.blend`.

Assets now exist under `web/bioretention/assets/`:

| Asset | Content | Approximate size |
|---|---|---:|
| `exterior.png` | Clean exterior M, transparent background | 1.08 MB |
| `cutaway.png` | Clean section M, transparent background | 0.97 MB |
| `exploded.png` | Clean exploded view, transparent background | 1.00 MB |
| `family.png` | Clean S/M/L family, transparent background | 0.74 MB |
| `connection.png` | Clean pair with lateral connection | 0.83 MB |
| `maintenance.png` | Clean maintenance view | 1.05 MB |
| `rainlab-m.glb` | Actual M geometry | 1.92 MB |
| `rainlab-s.glb` | Actual S geometry, recentered | 1.92 MB |
| `rainlab-l.glb` | Actual L geometry, recentered | 1.93 MB |

Images are 1400 × 1050 RGBA. The export removes text, presentation panels, and floor from renders, so these web images have no Deroose or DEMO text. GLBs contain extras/custom properties for component/view control.

**No new website HTML, CSS, or JS has been written yet.** `web/bioretention/` currently contains only `assets/`. GLB export succeeded, but browser rendering and interactions have not been tested.

Created `scripts/21st_bridge.py`, a small Python standard-library HTTP MCP bridge, described below. No successful authenticated 21st.dev request has happened yet. Do not claim that 21st.dev has already designed or generated this website.

### Branding cleanup still pending

- The JSON still has `"brand": "RainLab by Deroose"`.
- The main Blender generator still produces “RAINLAB / by Deroose,” DEMO/TBD footer banners, and large legends.
- The six original validation PNGs in `deliverables/renders_bioretention/` still contain those labels.
- The clean web PNGs already omit all labels.

Update the new JSON, generator, embedded data, new `.blend` presentation, and original Biorretention render outputs to honor the latest branding/clean-render request. Do not rewrite historical Northsky assets just to remove attribution.

## 21st.dev MCP — connection and actual usage

The session's callable tools did NOT include 21st.dev. Local Codex configuration showed only the Blender MCP. Neither `API_KEY_21ST` nor `TWENTY_FIRST_API_KEY` was set when checked. The user then provided the required key in conversation.

The official current MCP endpoint/config is:

```json
{
  "mcpServers": {
    "21st": {
      "url": "https://21st.dev/api/mcp",
      "headers": {
        "x-api-key": "<use the credential provided by the user>"
      }
    }
  }
}
```

Official references already consulted:

- https://github.com/21st-dev/magic-mcp
- https://github.com/21st-dev/magic-mcp/blob/main/llms-install.md
- https://21st.dev/mcp

The current service is the unified 21st MCP. Old Magic keys were reset according to its official docs; do not install an obsolete backend or assume legacy tool names. The user supplied a new `21st_sk_…` key; do not reproduce it in deliverables.

Preferred path:

1. Discover whether 21st tools are now exposed to the resumed session.
2. If available, call its actual tools directly.
3. Otherwise use the supplied authorized credential to connect to `https://21st.dev/api/mcp` with the `x-api-key` header through a server-side/local HTTP MCP client.
4. Initialize the MCP connection, list tools, inspect returned schemas, and actually use the appropriate design/component tools.
5. Official docs mention `search`, `get_inspiration`, `get_component`, and `generate`, but **inspect `tools/list` before inventing arguments**.
6. Record which tools/components informed the implementation. Never represent local work as a 21st response when no successful call occurred.

Example JSON-RPC requests, using the supported protocol negotiated by the server:

```json
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"rainlab-builder","version":"1.0"}}}
{"jsonrpc":"2.0","method":"notifications/initialized"}
{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}
```

Accept `application/json, text/event-stream` and preserve any returned MCP session header.

### Existing HTTP bridge

`scripts/21st_bridge.py`:

- Reads the API key as its first stdin line, without saving it.
- Reads subsequent stdin lines as JSON-RPC messages.
- Sends them to the fixed official HTTPS endpoint.
- Supports JSON or SSE responses and carries a returned session ID within the process.
- Prints response bodies; do not feed credentials into RPC params or print request headers.
- Its only attempted launch exited immediately because the noninteractive process received EOF on stdin. **That launch did not authenticate or call 21st.dev.**

To use it, supply stdin from a secure process environment/subprocess or a suitable persistent input channel. Do not repeat the empty-stdin launch expecting a session. Avoid a visible PTY that echoes credentials. A local client can instead POST directly with a credential obtained from the existing conversation/session or the user's securely configured environment.

If the credential is unavailable after handoff, ask the user to configure it securely for the session. Do not invent a key or silently claim MCP success. Continue independent implementation while waiting. The plugin-management skill was read; no plugin search/suggestion tools were exposed in this session, so it could not establish this connection automatically.

## Product facts and content rules

RainLab is a modular, passive outdoor bioretention concept intended for Vancouver-type use contexts: plazas, terraces, hotels, offices. Do not claim actual installations, certified performance, or final plant selection.

Conceptual flow:

Direct rain / optional lateral runoff → removable prefilter where applicable → vegetation → bioretention substrate → transition/geotextile → drainage gravel → perforated underdrain → temporary storage → replaceable restrictor → site storm drainage interface.

Independent passive overflow provides a separate discharge route. Top cleanout supports inspection and cleaning. Lateral module coupling demonstrates modularity only.

There are NO pumps, sensors, electronics, cables, irrigation controllers, drip irrigation, or a dedicated irrigation tank in the new product. Do not copy old Northsky text, telemetry panels, or sensor interactions into this website.

Read values from `config/rainlab_bioretention_parameters.json` rather than scattering new dimensions in frontend code:

| Variant | Exterior size, metres | Reference storage |
|---|---|---|
| S | 0.80 × 0.80 × 0.60 | ~40 L |
| M | 1.20 × 0.80 × 0.60 | ~75 L |
| L | 1.60 × 1.00 × 0.60 | ~150 L |

Storage values are concept references, not verified usable capacities. If displayed publicly, label them discreetly as references; do not present them as certified ratings.

Layers: freeboard 0.05 m; substrate 0.28 m; transition 0.01 m; gravel 0.08 m; chamber 0.14 m; structural base 0.04 m. Total 0.60 m.

Restrictor visual variants: `FLOW_SLOW`, `FLOW_MEDIUM`, `FLOW_FAST`. Flow rates and final orifice diameters remain TBD. No invented litres/minute, emptying times, filtration percentages, or hydraulic simulation claims.

Keep `validation_state: DEMO` and technical TBD fields in data/documentation. The user requested clean presentation, not deletion of honest engineering metadata. Do not litter the public page with internal implementation labels, DEMO banners, or testing details.

## Website design direction

This direction was communicated to the user; final execution should be informed by actual 21st.dev tool output:

- Premium architectural/editorial feel, with generous whitespace and a calm nature-led palette.
- Warm off-white, charcoal, muted olive/green; considered typography and restrained motion.
- RainLab wordmark only, without a new complex branding exercise.
- Spanish page copy is a reasonable default given the original project and request; user later switched to English for instructions, but did not explicitly request changing page language.
- Strong hero with a large clean product render. Possible headline: “La lluvia tiene un lugar mejor.” Refine the copy to fit the actual design.
- Clear navigation into product, water journey, modular sizes, and maintenance.
- Interactive 3D explorer using the actual new GLBs, with assembled / section / exploded views, drag/orbit controls and reset.
- A legible explanation of the passive water journey, connected to the section visual.
- S/M/L selector updating actual model, dimensions, and responsibly labelled reference storage.
- Modular connection and maintenance sections using the clean exports.
- Useful working CTAs, such as jump to explorer, view sizes, or download a generated factual product sheet. Do not fabricate contact details or add a form that pretends to submit.
- Responsive mobile layout, accessible controls, visible focus states, reduced-motion support.

Avoid a generic SaaS template, gratuitous glowing gradients, giant disclaimers, fake testimonials/clients, stock photos claiming installations, or old Northsky screenshots.

## Existing frontend environment

The old site is in `web/`; leave its implementation intact.

`web/package.json` currently provides:

- dependency `three`: `0.180.0`
- dev dependency `@playwright/test`: `^1.63.0`
- dev dependency `prettier`: `3.6.2`
- `npm run dev` and `npm run preview`: `python -m http.server 4173 -d .`

`web/node_modules/` already exists. The previous site is plain HTML/CSS/JS with Three.js. Its `index.html` uses a Three import map pointing to jsDelivr, but the new page can use the installed local module paths to avoid a runtime CDN dependency when served from `web/`.

Reuse the existing environment if it fits the 21st design. If 21st returns React/Tailwind components, adapt them deliberately or establish an isolated new app build; do not break the old project for convenience.

At the last check, ports 4173 and 4174 had no active listeners. Check again before starting a server. On Windows, launch background services hidden if using `Start-Process`.

## GLB/viewer implementation notes

The web export uses the actual Blender meshes and `export_extras=True`. Inspect the loaded graph before depending on assumptions about GLTFLoader names/material grouping.

- Main object names begin `RAINLAB_BIO_M_`.
- S objects begin `RAINLAB_BIO_FAMILY_S_`.
- L objects begin `RAINLAB_BIO_FAMILY_L_`.
- `module_key`, `component`, `views`, and other source metadata are exported where present.
- Blender coordinates are converted by the glTF exporter to glTF Y-up. Use Three's coordinate system for camera and exploded offsets.
- M source `views` distinguish exterior and section: `BIO_EXTERIOR_M`, `BIO_CUTAWAY_M`.
- **S/L source views only say `BIO_FAMILY_SML`.** Normalize their section rules by semantic object suffix/component, or improve the exporter to attach consistent viewer metadata. Do not reuse M visibility strings blindly for S/L.
- Section presentation hides outer front/right panels and front pieces of substrate, transition, and gravel; water becomes visible. Remaining geometry stays at assembled positions.
- Exploded presentation must use offsets from saved original transforms, not accumulate new offsets on repeated button clicks.
- Browser meshes can split materials into children; apply component visibility at the correct scene graph node level.
- Curves were included in selected exports, but inspect the browser result to ensure all important pipes/stems survived conversion. Successful export alone does not prove visual correctness.
- Dispose unused models/materials/textures or cache a bounded set when changing variants. Limit device pixel ratio and render only when needed; avoid a full-frame loop when an offscreen viewer is idle.
- Keep a clean poster visible until the model is ready; handle WebGL/load failure gracefully.

## Blender cleanup and reproducibility

Relevant source: `scripts/build_rainlab_bioretention.py`.

- Reuses generic helpers from `scripts/build_rainlab.py` but never calls the old build/initialize/control workflows.
- Owns only `RAINLAB_BIO_` objects and its six named cameras in the new copy.
- Scene is `RAINLAB_BIO_SCENE`.
- Frames 1–6 bind cameras and object visibility: exterior, cutaway, exploded, family, interconnection, maintenance.
- Camera names: `BIO_EXTERIOR_M`, `BIO_CUTAWAY_M`, `BIO_EXPLODED_M`, `BIO_FAMILY_SML`, `BIO_INTERMODULE`, `BIO_MAINTENANCE`.
- JSON and generator are embedded as Blender Text datablocks.
- Existing `hud`, `hud_panel`, and `presentation` functions generate the labels the user now wants simplified. Remove unwanted presentation objects as part of the idempotent generator, not just by editing PNG pixels.
- The generator currently hardcodes the header text, so changing only `brand` in JSON will not remove Deroose from renders.

Run from workspace:

```powershell
& 'tools/blender-5.2.1-windows-x64/blender.exe' --background --python 'rainlab-northsky/scripts/build_rainlab_bioretention.py' -- --render all --rerun
& 'tools/blender-5.2.1-windows-x64/blender.exe' --background --python 'rainlab-northsky/scripts/build_rainlab_bioretention.py' -- --verify-reopen
& 'tools/blender-5.2.1-windows-x64/blender.exe' --background --python 'rainlab-northsky/scripts/export_bioretention_web.py'
```

Full generation twice plus six renders took approximately four minutes. Exporting web images and three GLBs took approximately 30 seconds. Avoid rebuilding geometry repeatedly for website-only work.

Important known Blender validation behavior: immediately after reopening, hidden objects may have identity `matrix_world` until their view is activated. The validator was fixed to activate frame 1 for M or frame 4 for S/L before measuring mesh vertices. Do not regress this into a false dimensions failure. The latest reopen test passed all checks after that fix.

The export script's no-text filter currently matches fonts, `PANEL_BIO_`, and `RAINLAB_BIO_STUDIO_FLOOR`. Keep it consistent if generator overlay names change.

## Recommended execution sequence

1. Read this handoff, applicable agent instructions, the new JSON, and only the relevant generator/export code.
2. Connect/authenticate to 21st.dev using the user's credential. List tools and use the real design/inspiration/component tools for the RainLab brief.
3. Implement the new page in `web/bioretention/` with the existing clean images. Build the actual GLB explorer and responsive sections.
4. Update brand data and simplify the Blender render presentation. Keep technical status metadata intact.
5. Regenerate/reopen/validate the new `.blend` and refresh assets as necessary. Preserve the original Northsky hash.
6. Run the local website and test real interactions using Playwright, not only syntax checks.
7. Inspect desktop/mobile screenshots and fix layout/rendering failures.
8. Write a concise website acceptance report with actual outcomes and 21st tool provenance, then hand off the working local URL and files.

Do not stop at a plan or ask for confirmation of work already authorized. Do not spawn subagents unless the user or applicable instructions explicitly request delegation.

## Acceptance checklist

- [ ] Actual 21st.dev MCP use verified; no fabricated claim of connection/generation.
- [ ] New website loads at `/bioretention/` and old Northsky site remains intact.
- [ ] No Deroose attribution in new public page, new images, or updated product brand data.
- [ ] Presentation renders have clean, minimal text without DEMO/TBD banners.
- [ ] New page uses only Biorretention visuals and correct passive-product content.
- [ ] Actual M/S/L models load, with correct sizes and functioning selection.
- [ ] Orbit, reset, assembled/section/exploded controls work repeatedly without drift.
- [ ] Water, underdrain, restrictor, overflow, prefilter and cleanout remain intelligible.
- [ ] No false flow-rate, validated capacity, botanical, or installation claims.
- [ ] All navigation and CTAs work; no placeholder submissions.
- [ ] Desktop and mobile layouts inspected; no horizontal overflow, clipped content, or obscured controls.
- [ ] Keyboard focus and controls work; reduced motion respected.
- [ ] No browser console errors or missing asset requests.
- [ ] Loading/error states work and large assets are loaded deliberately.
- [ ] New source `.blend` and original Northsky master are preserved appropriately; cleaned presentation updates validated.
- [ ] Screenshots and concise report saved under `reports/`.
- [ ] Credential is absent from frontend, source files, logs, reports and commits.

## Suggested final response

Keep it short. Provide the working local URL, what was built, that branding/renders were cleaned, verification status, and relevant files. Be explicit if 21st.dev authentication remains blocked; do not label the provider requirement complete unless it was actually used. Do not expose the API key.

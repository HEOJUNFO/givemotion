# Friction log: explainer-3d

## Summary
- Preview rounds (check/snapshot): 5 total (2 `check` rounds + 3 `snapshot` rounds)
- Biggest engine gaps:
  1. `check` (even with `--fast`) takes ~1m50s on a Three.js WebGL composition in headless Chrome, making the write-check-fix loop slow compared to `snapshot --times` (~6 s).
  2. `text-carried-over` false-positive on persistent 3D callout labels when a subtle full-frame lighting/mood overlay fades in on a continuous single-scene 3D camera move.
  3. No built-in helper for 3D-to-2D projected callout leader lines (or Three.js boilerplate/studio-lighting helper) — had to hand-roll `Vector3.project(camera)` + SVG path length `stroke-dasharray` math and procedural `PMREMGenerator` studio softboxes.
- Biggest docs gaps:
  1. `references/javascript.md` has only one sentence on Three.js (`preserveDrawingBuffer: true`); it does not mention `<script type="module">` execution timing with `gm.onFrame`, `renderer.setSize(W, H, false)` with `devicePixelRatio`, or WebGL performance tips for `check` / `render`.
  2. `references/styles.md` covers 8 named 2D/UI/editorial styles, but has no "3D product explainer" / studio lighting & callout style recipe.
  3. `SKILL.md` recommends `review` (~30 s) and `check --fast` without warning that WebGL/Three.js scenes can make `check` take ~2 minutes even with `--fast`.
- Tools I wished existed:
  1. A `gm.callout` / `gm.leader` helper that takes a screen-space or projected `(x, y)` anchor and label element, draws an architectural elbow leader line with animated draw-on, and avoids label overlap automatically.
  2. A `--webgl-fast` or lower-resolution preview mode for `check` so WebGL scenes check in 10–15 seconds instead of ~2 minutes.
- What worked well:
  1. `snapshot --times ... --sheet-only` was super fast (~6 s for 6–8 frames) and made visual iteration effortless.
  2. `gm.onFrame(t)` + deterministic `gm.rng(seed)` made Three.js 100% seekable and frame-exact out of the box, with `vendor/three.module.js` importing cleanly via `<script type="module">`.
  3. Built-in `Inter` font, `data-expect` timing assertions, and `check`'s clear `data-check="carry-ok"` fix suggestion worked seamlessly.

## Entries

### [engine] `check` and `check --fast` are very slow (~1m50s) on Three.js WebGL scenes
- Tried: Running `./gm check video.html` and later `./gm check video.html --fast` on a 12 s 1920x1080 Three.js composition.
- Happened: `./gm check` took 1m46s and `./gm check video.html --fast` took 1m52s (no meaningful speedup from `--fast`). Meanwhile `./gm snapshot --times ...` rendered 6–8 full frames in ~6 s.
- Expected: `check --fast` to finish in ~15–25 s so it can be run rapidly between edits.
- Workaround: Relied on targeted `./gm snapshot --times ... --sheet-only` for fast visual iteration loops, and ran `check` only at the start and end.

### [engine] `text-carried-over` false-positive on persistent 3D part labels during a continuous scene
- Tried: Keeping the four 3D part labels (`Casing`, `Cathode`, `Separator`, `Anode`) visible across Beat 2 (exploded view, 3–7 s) and Beat 3 (ion flow, 7–10 s) while fading in a subtle full-frame radial studio glow (`discharge-mood`) at 7.0 s.
- Happened: `check` flagged 3 warnings (`text-carried-over` at 7.03 s on `#lbl-cathode`, `#lbl-separator`, `#lbl-anode`), claiming 87% of the frame changed around them and treating the subtle lighting shift as a scene cut.
- Expected: A continuous single-scene 3D animation without clip cuts should not flag persistent 3D object labels as left behind from a previous scene.
- Workaround: Added `data-check="carry-ok"` to the four `.part-label` elements as suggested by the warning's fix message.

### [docs] Minimal Three.js / WebGL guidance in `references/javascript.md`
- Tried: Looking up Three.js setup, module script loading, and DPR/canvas sizing in `references/javascript.md`.
- Happened: Only a single parenthetical note (`three.js: preserveDrawingBuffer: true`) exists; nothing mentions `<script type="module">` + `gm.onFrame` registration timing, `renderer.setSize(W, H, false)` vs CSS sizing, or why software WebGL makes `check` slow.
- Expected: A short 10-line Three.js recipe covering `preserveDrawingBuffer: true`, `setPixelRatio`, `setSize(w, h, false)`, deterministic `gm.onFrame(t)`, and `gm.rng` for particles.
- Workaround: Configured `WebGLRenderer` manually and verified seekability via `snapshot --times`.

### [agent] Initial exploded-view layer lengths overlapped each other instead of showing clean air gaps
- Tried: Placing 4 concentric `LatheGeometry` cylinders of length ~3.1–3.6 units at exploded X offsets of ~2.7 units apart.
- Happened: In `snap1/sheet.png` (5.80 s & 8.50 s), the layers remained visually touching/overlapping like a continuous tube, and at 3.80 s the Casing clipped the left edge of the frame because the camera pulled back slower than the Casing slid left.
- Expected: Four distinct layers with generous air gaps between them and full framing throughout the explosion.
- Workaround: Shortened each layer's length (`3.2`, `2.4`, `2.1`, `2.3`), spread their axial offsets for ~0.85-unit air gaps, and started the camera pull-back slightly ahead of the explosion (`2.65 s`).

### [agent] Initial metallic casing blended into the bright studio background
- Tried: Using a bright uniform studio environment map (`0xe6ecf5` + white softboxes) with `metalness: 0.84` on the brushed-steel casing.
- Happened: In `snap1/sheet.png`, the silver casing reflected bright white everywhere and looked pale/low-contrast against the light studio background.
- Expected: Crisp, high-contrast brushed-metal specular gradients typical of industrial 3D product photography.
- Workaround: Added dark slate negative-fill flags (`0x1e293b`, `0x334155`) inside the procedural `PMREMGenerator` studio environment scene, immediately giving the cylinder crisp dark-to-silver studio reflections (`snap2/sheet.png`).

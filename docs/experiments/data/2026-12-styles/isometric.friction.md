# Friction log: isometric

## Summary (fill in at the end)
- Preview rounds (check/snapshot): 2 full `review` rounds (+ 1 initial `check` and 1 targeted `snapshot` strip of the parcel hop)
- Biggest engine gaps:
  1. No built-in isometric / 2.5D orthographic block & depth-sorting helper; true 30° isometric geometry and 3D vehicle cornering had to be coded from scratch in Canvas2D.
  2. `check` has no visibility into Canvas2D content (reports `0 timed elements` for canvas scenes and cannot flag visual overlaps inside the canvas).
  3. `render` prints `no motion blur: the page uses requestAnimationFrame` even when the page only uses `gm.onFrame` and `gm.timeline` (never calls `requestAnimationFrame`).
- Biggest docs gaps:
  1. `review/REVIEW.md` beat parser concatenates all subsequent numbered beats onto earlier beats when `brief.md` uses a numbered storyboard list (`1. 0-3 s: ... 2. 3-7 s: ...`).
  2. No guidance in `references/styles.md` or `references/techniques/` on building isometric / 2.5D worlds (Canvas2D vs SVG vs CSS 3D trade-offs).
- Tools I wished existed:
  - A lightweight isometric helper (`gm.iso` or a reference recipe) for 30° orthographic projection, flat-shaded boxes, and painter's-algorithm depth sorting.
- What worked well:
  - `./gm review` (`overview.png`, `beats.png`, `holds.png`, `motion-*.png`) made spotting visual overlaps, framing issues, and timing problems effortless.
  - `./gm snapshot --from --to --every` was super fast for inspecting the parcel hop and check mark pop.
  - Built-in `Nunito` font, `gm.timeline` word-split reveals, and `gm.onFrame` virtual clock rendered 360 frames deterministically in 4.4s with zero setup.

## Entries

### [engine] No built-in isometric projection or depth-sorting helper
- Tried: Building a true 30° orthographic isometric miniature world with flat-shaded blocks, a warehouse, a house, trees, and a delivery van that turns corners accurately in isometric.
- Happened: Had to implement a custom Canvas2D isometric engine from scratch (30° projection math, top/left/right flat-shaded boxes, rotated 3D box visibility culling for the van turning corners, and painter's-algorithm depth sorting).
- Expected: A small helper or technique recipe for isometric/orthographic blocks and sorting would save significant setup time.
- Workaround: Wrote a clean self-contained Canvas2D isometric renderer inside `video.html` driven by `gm.onFrame`.

### [engine] `check` cannot inspect Canvas2D elements
- Tried: Running `./gm check video.html` to verify layout, overlaps, and timing.
- Happened: `check` reported `0 timed elements` and `✓ No problems found.` even when the check mark badge overlapped the warehouse behind the house in round 1.
- Expected: Expected at least a note that canvas-drawn elements are opaque to DOM layout checks.
- Workaround: Relied on `./gm review` (`overview.png`, `beats.png`, `holds.png`, `motion-*.png`) and targeted `./gm snapshot` strips to visually catch and fix overlaps.

### [engine] Misleading `no motion blur` reason during `render`
- Tried: Running `./gm render video.html -o out/video.mp4` on a composition using `gm.onFrame` and `gm.timeline`.
- Happened: CLI printed `no motion blur: the page uses requestAnimationFrame`, even though `video.html` never calls `requestAnimationFrame`.
- Expected: Accurate reason (e.g. `uses gm.onFrame` or `canvas`) so users don't search their code for a `requestAnimationFrame` call that isn't there.
- Workaround: Ignored the message since crisp flat-shaded isometric blocks look cleaner without motion blur anyway.

### [docs] `review/REVIEW.md` beat parser concatenates numbered storyboard items
- Tried: Reading `review/REVIEW.md` after running `./gm review video.html` with `brief.md`.
- Happened: Beat 1 (`0–3 s`) printed the entire text of beats 1, 2, 3, and 4 concatenated together; beat 2 printed beats 2, 3, and 4, etc.
- Expected: Each beat row in `REVIEW.md` to show only that beat's description.
- Workaround: Cross-referenced `beats.png` directly against `brief.md`.

### [agent] Round 1 visual overlap and framing polish
- Tried: Placing the check mark badge at `z: 2.72` above the house and the title in the top-left corner at `86px`.
- Happened: In round 1 `beats.png`/`holds.png`, the check mark overlapped the warehouse corner behind the house, the parcel was slightly small against the cream house wall, and the top-left title left the upper-right unbalanced.
- Expected: Clean separation in open sky and balanced end-frame poster composition.
- Workaround: Moved the check mark higher-left into open sky (`x: 1.75, y: 4.75, z: 2.95`), enlarged the parcel with richer cardboard shading and subtle stroke, and centered the bold `104px` Nunito title above the pulled-back island.

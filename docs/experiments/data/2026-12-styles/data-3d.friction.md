# Friction log: data-3d

## Summary (fill in at the end)
- Preview rounds (check/snapshot): 3 (2 check+snapshot rounds + 1 full `review` round with overview/holds/beats/motion strips)
- Biggest engine gaps:
  1. Headless Chrome has WebGL disabled (`GL_VENDOR = Disabled`), so `THREE.WebGLRenderer` fails even though `vendor/three.module.js` is bundled and `references/javascript.md` documents three.js.
  2. `check` flags `text-overlap` and `moving-overlap` on CSS 3D flip-card faces hidden by `backface-visibility: hidden` (rotated 180° away from camera).
  3. `check` flags `text-clipped` on intentional split-flap half-masked digits (`overflow: hidden` showing top/bottom half of a number).
- Biggest docs gaps:
  - `references/javascript.md` mentions three.js (`preserveDrawingBuffer: true`) without noting that headless Chrome may lack WebGL in sandboxed/headless environments or how to test/fallback.
  - No built-in note on which Unicode symbols (like `→`) are missing from the bundled `Inter` font subset.
- Tools I wished existed:
  - Working software/GPU WebGL in headless Chrome (SwiftShader/ANGLE) so three.js works out of the box.
  - A built-in flip-card / split-flap helper or `data-check="clip-ok"` for intentional half-clipped split-flap digits.
- What worked well:
  - `./gm check` caught every real layout issue immediately (off-screen `40%` tick, `20%` vs `18%` overlap, `→` missing glyph in Inter, leader dot overlapping `21%`, tiny 20px text).
  - `./gm snapshot` and `./gm review` (`overview.png`, `holds.png`, `beats.png`, `motion-*.png`) made visual iteration super fast and accurate.
  - Deterministic virtual clock (`gm.onFrame(t)`) worked seamlessly with HiDPI 2D Canvas + projected HTML HUD labels.

## Entries

### [engine] Three.js WebGLRenderer fails in headless Chrome (WebGL disabled)
- Tried: Importing the provided `vendor/three.module.js` and creating `new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true })` as described in `references/javascript.md`.
- Happened: `./gm check` and `./gm snapshot` failed with `THREE.WebGLRenderer: A WebGL context could not be created. Reason: Could not create a WebGL context, VENDOR = 0xffff, DEVICE = 0xffff, GL_VENDOR = Disabled, GL_RENDERER = Disabled, Sandboxed = yes`.
- Expected: Since `vendor/three.module.js` is bundled and `references/javascript.md` documents three.js with `preserveDrawingBuffer: true`, headless Chrome should enable software/GPU WebGL (e.g. SwiftShader/ANGLE) so three.js renders out of the box.
- Workaround: Replaced `THREE.WebGLRenderer` with a custom 3D perspective projection + studio lighting/shadow renderer on HiDPI 2D `<canvas>`.

### [engine] Split-flap half-clipped year card triggers text-clipped error
- Tried: Building a classic split-flap year card (`2015` -> `2025`) using top/bottom halves with `overflow: hidden` so each half shows the top or bottom half of the digits.
- Happened: `./gm check` reported `✖ [text-clipped]` on all 4 half-elements because the text bounding box exceeded the 56px half container.
- Expected: Either a built-in flip-card helper or a way to mark intentional split-flap masking, or clearer guidance in docs on how to animate a flipping year label without tripping `text-clipped`.
- Workaround: Switched to a full-card 3D `rotateX` flip (where the full height of the year text fits inside its container without clipping).

### [engine] check reports text-overlap on backface-visibility: hidden faces
- Tried: A 3D CSS flip card (`rotateX(0deg)` to `rotateX(180deg)`) with `.front` ("2015") and `.back` ("2025") both using `backface-visibility: hidden`.
- Happened: `./gm check` reported `⚠ [text-overlap]` and `⚠ [moving-overlap]` between "2015" and "2025" throughout the entire video, even though the hidden backface is never rendered.
- Expected: `check` should recognize when an element is culled by `backface-visibility: hidden` (facing away from camera) and not treat it as visible overlapping text.
- Workaround: Toggled `visibility: hidden` explicitly at the 90-degree midpoint (`flipDeg < 90` vs `>= 90`) inside `onFrame`.

### [docs] Bundled Inter font lacks arrow glyph (→)
- Tried: Writing `"2% in 2015 → 21% in 2025"` in the callout subtext using the built-in `Inter` font.
- Happened: `./gm check` reported `⚠ [missing-glyph]` because the bundled `Inter` font does not include `→`.
- Expected: Docs mentioning the built-in fonts could note common missing symbols (like arrows) or suggest inline SVG arrows.
- Workaround: Replaced `→` with a crisp inline `<svg>` arrow.

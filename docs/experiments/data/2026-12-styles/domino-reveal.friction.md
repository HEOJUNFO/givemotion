# Friction log: domino-reveal

## Summary (fill in at the end)
- Preview rounds (check/snapshot): 3 (snap1 + check, snap2 + check, full `review` pack)
- Biggest engine gaps: WebGL context creation fails in headless Chrome (`GL_VENDOR = Disabled`), making the bundled `vendor/three.module.js` unusable for rendering; `review` beat text parser duplicates later numbered beats into earlier beats; `render` misreports `no motion blur: the page uses requestAnimationFrame` for pure `gm.onFrame` canvas compositions.
- Biggest docs gaps: `references/javascript.md` recommends Three.js (`preserveDrawingBuffer: true`) without mentioning any software WebGL fallback flag or headless WebGL caveat.
- Tools I wished existed: Software WebGL (SwiftShader/ANGLE) enabled by default in headless Chrome so Three.js works out of the box, and optional motion blur for `gm.onFrame` canvas draws.
- What worked well: `check`, `snapshot --every 1`, `review` (`overview.png`, `holds.png`, `beats.png`, `motion-*.png`), `gm.onFrame` / `gm.timeline` / `gm.rng` virtual clock determinism, and ultra-fast multi-worker rendering (360 frames in 4.4 s at 82.6 fps).

## Entries

### [engine] Three.js WebGLRenderer fails in headless Chrome
- Tried: Used `vendor/three.module.js` (provided in the workspace) with `new THREE.WebGLRenderer({ preserveDrawingBuffer: true })` as documented in `references/javascript.md`.
- Happened: `./gm check video.html` failed with `THREE.WebGLRenderer: A WebGL context could not be created. Reason: Could not create a WebGL context, VENDOR = 0xffff, DEVICE = 0xffff, GL_VENDOR = Disabled, GL_RENDERER = Disabled, Sandboxed = yes`.
- Expected: WebGL (hardware or SwiftShader software fallback) should work in givemotion's browser, especially since `vendor/three.module.js` is bundled and `references/javascript.md` explicitly recommends Three.js.
- Workaround: Built a custom 3D perspective software renderer on 2D `<canvas>` with real 3D box geometry, directional + hemisphere shading, dual-layer planar cast/contact shadows, and depth sorting.

### [agent] Painter's-algorithm depth sorting ties and non-transitive comparator
- Tried: Sorted 3D dominoes in 2D canvas by camera-space `camDepth`, then added a conditional `Math.abs(a.zRow - b.zRow) < 0.32` override for fallen dominoes.
- Happened: On the first snapshot (`snap1`), `camDepth` tied across columns when `fwd.x === 0`, drawing right-side fallen dominoes (`N T U M`) in reverse overlap order (red/white slivers). On the second snapshot (`snap2`), the conditional comparator was non-transitive and caused 1–2 mid-fall overlap glitches at `9.00s`.
- Expected: Clean back-to-front shingle overlap across all standing, tipping, and fallen dominoes.
- Workaround: Replaced the comparator with a single strictly transitive scalar sort key (`-d.z * 10 + withinRow`).

### [engine] `review` beat parser repeats later beats in `REVIEW.md` and `render` misattributes `requestAnimationFrame`
- Tried: Ran `./gm review video.html` against `brief.md` and `./gm render video.html -o out/video.mp4`.
- Happened: In `review/REVIEW.md`, beats 1–3 each included the text of all subsequent numbered beats (though `beats.png` itself sampled the right times). During `render`, the log reported `no motion blur: the page uses requestAnimationFrame` even though `video.html` never called `requestAnimationFrame` directly (only `gm.onFrame` and `gm.timeline`).
- Expected: Each beat in `REVIEW.md` should show only its own line, and `render` should accurately report why motion blur was skipped.
- Workaround: None needed; verified timestamps directly in `review/beats.png` and confirmed the rendered MP4 output.

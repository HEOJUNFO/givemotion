# Friction log: glow-atom

## Summary (fill in at the end)
- Preview rounds (check/snapshot): 3 rounds (check + snapshot each: `snap1`, `snap2`, `snap3`)
- Biggest engine gaps:
  1. No built-in bloom/glow post-process helper or 3D orbit/trail primitive — had to build a custom offscreen quarter-res multi-pass bloom canvas and 3D perspective/Z-sorting pipeline in JS.
  2. `check` flagged `[empty-start]` at `0.00s` and `[empty-frame]` at `2.53–3.03s` for intentional minimalist dark-space compositions (a single pinpoint flare in deep black, and a solo centered nucleus) because pixel-area coverage thresholds don't distinguish intentional minimal neon focal points from accidental blank screens.
- Biggest docs gaps:
  1. `references/techniques/light-and-depth.md` focuses heavily on CSS DOM blobs/text bloom (`filter: blur()`), with no recipe for canvas/WebGL optical bloom (offscreen downsample + additive blur) or avoiding additive stroke-cap beading on 2D canvas.
  2. `vendor/three.module.js` is bundled in the project without `EffectComposer`/`UnrealBloomPass`, and `references/javascript.md` only gives a one-line mention of Three.js (`preserveDrawingBuffer: true`) without noting whether post-processing bloom is available offline or recommending 2D canvas for lightweight glowing 3D graphics.
- Tools I wished existed:
  - A built-in lightweight optical bloom post-filter (e.g., `data-bloom` or `gm.bloom(canvas)`) and a quick `--diff` or side-by-side contact sheet flag for comparing `snap1` vs `snap2`.
- What worked well:
  - Virtual clock + `gm.onFrame('#main', fn)` + `gm.timeline('#main')` worked seamlessly together with zero drift, 100% deterministic seeking, and fast `snapshot --times ...` turnaround (~5–8 s).
  - `data-expect="in-by 9.95; hold 2; in-frame"` on the title element verified brief timing automatically inside `check`.
  - Built-in `Space Grotesk` font loaded immediately offline with crisp rendering and `data-split="chars"` worked out of the box.

## Entries

### [engine] `check` flags intentional dark-space neon focal points as empty
- Tried: Opening at `0.00s` with a subtle pinpoint star flare on deep `#02040a` black (matching the brief: "a single point of light flares in the dark"), and holding the solo nucleus at `2.5–3.0s` before orbits draw.
- Happened: `./gm check video.html` emitted `⚠ [empty-start] at 0.00s` and `ℹ [empty-frame] at 2.53–3.03s`.
- Expected: A bright centered focal point on an intentional dark background should be recognized as active visual content, or have a sensitivity note for dark/minimal styles.
- Workaround: Enlarged the initial star flare, anamorphic streak, and atmospheric radial core at `0.00s`, and scaled the nucleus slightly larger (~15%) so both moments looked stronger visually and passed `check` with zero warnings.

### [agent] Additive `lineCap = 'round'` segments and overlapping quads caused beading/ladder artifacts
- Tried: Drawing 3D orbit rings as 144 Z-sorted `lineCap = 'round'` segments under `globalCompositeOperation = 'lighter'`, and later drawing electron trails as 56 overlapping quads (`0.6px` overlap) under `'lighter'`.
- Happened: Inspecting full-res 1080p frames (`snap1/t6_50s.png` and `snap2/t6_50s.png`) revealed subtle beaded dots along orbit rings and faint vertical tick marks ("ladder rungs") along electron comet trails where additive regions overlapped.
- Expected: Smooth, continuous liquid-neon tubes and seamless glowing comet trails.
- Workaround: Split each orbit and trail into contiguous back (`cz >= cam.distance`) and front (`cz < cam.distance`) runs relative to the nucleus, stroking each orbit run as one continuous path and filling each tapered comet trail as one single closed polygon with a linear gradient.

### [docs] Limited guidance on offline optical bloom for Canvas / Three.js
- Tried: Deciding between `vendor/three.module.js` and 2D Canvas for a glowing 3D neon atom with real bloom.
- Happened: `vendor/` includes `three.module.js` and `three.core.js` without post-processing bloom passes, and `references/javascript.md` only briefly mentions `preserveDrawingBuffer: true` for Three.js without recipes for multi-pass bloom on canvas or WebGL.
- Expected: A short recipe in `references/techniques/light-and-depth.md` or `references/javascript.md` showing a fast offscreen canvas bloom pipeline (transparent emissive buffer + downsampled blurred additive passes) that preserves pure black backgrounds.
- Workaround: Built a dedicated transparent `emissiveCanvas` + quarter-res `bloomCanvas` composited back onto the `#02040a` background in two additive blur passes (`14px` tight + `38px` wide).

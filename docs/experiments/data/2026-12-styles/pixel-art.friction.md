# Friction log: pixel-art

## Summary (fill in at the end)
- Preview rounds (check/snapshot): 3 rounds (round 1: `check` + `snapshot` of 10 beat frames; round 2: `check` + `review` + `snapshot` of log-hop strip; round 3: `check` + `review` + `snapshot` of refined log-hop strip)
- Biggest engine gaps:
  1. `check` warns `no-expect` on pure-canvas compositions that draw everything on `<canvas>` without DOM elements for each beat, requiring a hidden semantic anchor element with `data-expect` to clear the warning.
  2. Canvas pixel-art workflow (`image-rendering: pixelated` on a low-res integer buffer like 320x180) conflicts with the general canvas guidance in `references/javascript.md` (which assumes scaling canvas backing store by `devicePixelRatio`), with no pixel-art-specific note.
  3. `./gm` wrapper invoked outside-sandbox engine path, causing sandboxed CLI calls to fail with `MODULE_NOT_FOUND` until run outside the sandbox.
- Biggest docs gaps:
  1. `references/javascript.md` only documents high-DPI `devicePixelRatio` canvas sizing and does not mention how to preserve crisp integer nearest-neighbor scaling (`image-rendering: pixelated`) for low-res pixel-art buffers.
  2. `references/styles.md` covers 8 modern vector/editorial/UI looks but has no recipe or palette/dithering guidance for retro/pixel-art or canvas-native sprite animation.
- Tools I wished existed:
  1. A built-in `snapshot --crop x,y,w,h` option to zoom into a small sprite (like a 24x16 pixel fox hopping over a log) across a motion strip without opening full 1920x1080 frames.
  2. A `check` flag or metadata hint for canvas-driven scenes so `no-expect` doesn't require invisible DOM proxy elements.
- What worked well:
  - Virtual clock + `gm.onFrame((t) => ...)` made a 100% deterministic, seekable 320x180 pixel-buffer renderer effortless and super fast.
  - `./gm review video.html` (`overview.png`, `holds.png`, `beats.png` parsed automatically from `brief.md`) immediately caught timing issues (title starting 0.2s early at 9.87s, moon overlapping a tree canopy, hard outer light ring) in seconds.
  - `./gm snapshot --from ... --to ... --every 0.1` made verifying the stepped hop arc and pendulum lantern swing over the fallen log crystal clear.

## Entries

### [engine] `no-expect` warning on pure-canvas compositions
- Tried: Built a 100% canvas-based pixel-art composition with a 7-beat `SHOT LIST` comment in `video.html` and ran `./gm check video.html`.
- Happened: `check` reported `⚠ [no-expect]` ("The shot list has 7 timed beats, but no element carries data-expect").
- Expected: Either canvas-only compositions can declare expectations without DOM elements, or `check` recognizes single-canvas scenes.
- Workaround: Added a transparent `#title-anchor` DOM element aligned with the pixel title's screen box, with `data-expect="in-by 10.5; hold 1.5; in-frame"`, toggled to `opacity: 1` when the title lands.

### [docs] Canvas DPR guidance conflicts with crisp low-res pixel art
- Tried: Read `references/javascript.md` for canvas best practices before writing the 320x180 pixel-art renderer.
- Happened: The doc advises `canvas.width = cssWidth * devicePixelRatio` and `ctx.scale(devicePixelRatio, devicePixelRatio)` to avoid softness. Following that directly on a 320x180 pixel-art canvas would break integer 1:1 pixel-buffer indexing (`ImageData`).
- Expected: A short note explaining that low-res pixel-art buffers should keep fixed integer `width`/`height` attributes and use CSS `image-rendering: pixelated` instead of scaling the backing store.
- Workaround: Kept `<canvas width="320" height="180">` with `width: 1920px; height: 1080px; image-rendering: pixelated;`, producing exact 6x6 crisp square pixels at 1080p.

### [agent] Bayer dithering applied to uniform dark ambient created checkerboard noise
- Tried: Applied a constant Bayer 4x4 dither amplitude (`0.34`) across all pixels in the lighting pass, with `ambientBoost = 0.21`.
- Happened: In Round 1 snapshots, the entire dark night forest rendered with a distracting uniform checkerboard pattern because `ambientBoost` sat right on a palette threshold boundary.
- Expected: Clean solid dark-teal silhouettes in unlit shadow, with crisp Bayer 4x4 dithering only in the falloff halos of the lantern and shrine lights.
- Workaround: Scaled the Bayer dither amplitude proportionally to actual warm light intensity (`clamp(warm * 2.2, 0, 0.24)`), eliminating background noise and giving silky-smooth dithered light circles.

### [agent] Fox hop timing and title start slightly misaligned with brief beats
- Tried: Placed the fallen log at `x = 204` with hop at `4.56-5.26 s` and started the `LANTERN FOX` title reveal at `9.68 s`.
- Happened: Round 1/2 snapshots showed the fox jumping slightly past the log rather than centered over it, and `beats.png` at `9.87 s` showed partial `LANTER` letters before the 10-12 s title beat.
- Expected: Fox crouches right before the log and arches cleanly over its center; Beat 3 (`7-10 s`) ends cleanly on the lit shrine before `LANTERN FOX` enters at `10.0 s`.
- Workaround: Shifted the hop window to `4.22-5.22 s` over `LOG_WORLD_X = 220` and started the title reveal at `10.00 s` (settled by `10.45 s`), verified cleanly in Round 3 `beats.png` and `snap_hop2/sheet.png`.

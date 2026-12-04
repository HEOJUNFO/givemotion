# Friction log: synthwave

## Summary (fill in at the end)
- Preview rounds (check/snapshot): 2 (Round 1: `check` + `snapshot --every 1.0` + `snapshot --times` for title sequence; Round 2: `check` + `review` generating overview, holds, beats, and 4 motion strips)
- Biggest engine gaps:
  1. `data-expect="hold 5"` treats a 60 ms intentional neon flicker (`opacity: 0.42`) as the element disappearing permanently, failing `check` with `expect-failed`.
  2. `./gm render` reports `no motion blur: the page uses requestAnimationFrame` even when the composition never calls `requestAnimationFrame` (only `gm.timeline`, `gm.camera`, `gm.burst`, `gm.onFrame`).
  3. `./gm review`'s `REVIEW.md` brief-beat parser concatenates all remaining storyboard lines into each beat description (beat 1 shows beats 1–4, beat 2 shows beats 2–4, etc.).
- Biggest docs gaps:
  - `data-expect` visibility threshold (e.g., `opacity < 0.5`) is not documented in `SKILL.md` / `review.md`.
  - No technique recipe for VHS/CRT scanlines, RGB chromatic slice glitches, or chrome metallic text effects (had to compose from scratch).
- Tools I wished existed:
  - A built-in `gm.glitch` / RGB-split helper and a CRT scanline/VHS overlay block.
  - A `data-expect` option or tolerance for brief intentional flickers (< 100 ms).
- What worked well:
  - `gm.timeline`, `gm.camera().shake()`, `gm.burst()`, `gm.onFrame()`, `gm.rng()` / `gm.random()`, and `gm.color.mix()` all worked seamlessly and deterministically on the first try.
  - `./gm review` (`overview.png`, `holds.png`, `beats.png`, `motion-*.png`) and `./gm snapshot --times` made visual iteration fast and surgical.
  - Multi-worker rendering finished 360 frames (1920x1080 @ 30fps) in 12.2 s (~30 fps).

## Entries

### [engine] `data-expect` hold fails on 2-frame neon flicker
- Tried: Added `data-expect="in-by 6.4; hold 5; in-frame"` on `#title` while giving `#title` a brief 60 ms neon voltage flicker (`opacity: 0.42`) at 6.58 s.
- Happened: `./gm check video.html` failed with `✖ [expect-failed] at 6.20s #title — Expected to stay visible for 5 s once in (data-expect "hold 5"), but it is visible for only ~0.4 s from 6.2 s.`
- Expected: Brief 1–2 frame flicker effects should either be tolerated or the exact opacity visibility threshold should be documented.
- Workaround: Kept `#title` `opacity >= 0.62` during the flicker and achieved the voltage dip via `filter: brightness(0.45)` plus dipping `#title-outline` to `opacity: 0.18`.

### [engine] Render logs "no motion blur: the page uses requestAnimationFrame" when rAF is not used
- Tried: Rendered `video.html` using only `gm.timeline`, `gm.camera`, `gm.burst`, and `gm.onFrame` (no `requestAnimationFrame` anywhere in the file).
- Happened: `./gm render` printed `[mp4, 6 workers, screenshot, no motion blur: the page uses requestAnimationFrame]`.
- Expected: Either automatic motion blur should still work, or the message should accurately identify what disabled it (e.g., canvas / `gm.onFrame`).
- Workaround: Added explicit `filter: blur(14px)` → `blur(0px)` on `#title-stage` during its fast slam-in tween.

### [engine] `review/REVIEW.md` beat list concatenates subsequent storyboard items
- Tried: Ran `./gm review video.html` with the provided `brief.md` (which has a 4-item numbered Storyboard list).
- Happened: `review/REVIEW.md` listed Beat 1 with the text of beats 1–4 concatenated, Beat 2 with beats 2–4, Beat 3 with beats 3–4 (`beats.png` timestamps were still correct).
- Expected: Each beat section in `REVIEW.md` should display only that beat's own text.
- Workaround: Cross-checked `beats.png` directly against `brief.md`.

### [docs] No recipe for VHS/CRT scanlines, RGB slice glitch, or chrome lettering
- Tried: Looked through `references/styles.md` (Neon Night) and `references/techniques/` for retro synthwave / glitch / chrome text recipes.
- Happened: `light-and-depth.md` covered bloom, sheen, and grain well, and `impacts-and-energy.md` covered slam/shake/sparks, but chrome bevels, RGB `clip-path` glitches, and perspective grids had no recipe.
- Expected: A short retro/glitch recipe or block would speed up authoring neon/VHS looks.
- Workaround: Built a deterministic 3D perspective grid + wireframe mountains + striped sun on `<canvas>` via `gm.onFrame`, and layered CSS `background-clip: text` horizon-chrome + `aria-hidden` neon outline/bloom/sheen/RGB-glitch layers.

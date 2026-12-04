# Friction log: blueprint

## Summary (fill in at the end)
- Preview rounds (check/snapshot): 3 check rounds, 2 full snapshot rounds (+ 2 motion strips and 1 still)
- Biggest engine gaps: `draw` on SVG paths replaces `stroke-dasharray`, so drawing dashed fold lines and a dashed flight path requires building duplicate `<mask>` paths; also no built-in pen-plotter head follower for `draw` tweens (had to sync `gm.path.point` manually in `gm.onFrame`).
- Biggest docs gaps: `references/styles.md` covers 8 named looks, none of which is Blueprint / technical drafting, and `tiny-text` / `data-check="ignore"` for decorative drafting border ticks (`A-F`, `1-4`) is only found by reading `references/check-codes.md`.
- Tools I wished existed: A native `draw` option that preserves `stroke-dasharray` (auto-masking dashed strokes), and a `followDraw` / pen-nib helper that attaches an element to the leading tip of a `draw` tween.
- What worked well: `gm.timeline` SVG `draw` + `gm.path.travel` + `gm.camera` shake worked frame-exact on the first try; `./gm check` immediately caught a missing Caveat glyph (`≈`), a stamp text overlap, and camera edge-cropping; `./gm snapshot` + `--from/--to` strips made verifying the flight path and stamp bounce fast and effortless; rendering took only 7.0 s for 360 frames at 1080p.

## Entries

### [engine] SVG `draw` replaces `stroke-dasharray` on dashed lines
- Tried: Wanted dashed fold lines and a curved dashed flight path to draw on like a pen plotter.
- Happened: `draw` animates `stroke-dasharray` directly, overwriting custom dash patterns (documented in `references/timeline.md` and `references/techniques/paths-and-maps.md`).
- Expected: A single tween on a dashed `<path>` that reveals the dashes progressively without duplicating geometry.
- Workaround: Created 6 matching `<mask>` paths (`maskUnits="userSpaceOnUse"`) and animated `draw` (or `strokeDasharray` via `trip.progress(t)`) on the mask paths instead.

### [engine] No built-in plotter-head / drawing-tip attachment for `draw` tweens
- Tried: Wanted a subtle glowing pen-plotter crosshair to track the active drawing tip across 10 sequential outline strokes.
- Happened: `gm.timeline` `draw` does not expose a live tip position or attach a head element automatically.
- Expected: A helper or option (like `gm.path.travel` has `.progress(t)`) to attach a pen nib to a `draw` tween.
- Workaround: Maintained a stroke schedule array and manually computed the tip coordinates in `gm.onFrame` using `gm.path.point(d, easeInOutCubic(raw))`.

### [agent] Camera pans cropped neighbour labels & failed data-expect
- Tried: Used `gm.camera('#world')` with zoomed-in `fit` shots on bottom-right title block, left top view, and right side view.
- Happened: `./gm check` flagged `text-offscreen` on neighbour labels (`210 mm` sliced to `mm` on left edge during side view), `fast-no-blur` (90 px/frame) during pans, and `expect-failed` on `hold` expectations for labels panned offscreen.
- Expected: Clean blueprint viewing without slicing adjacent orthographic views in half.
- Workaround: Switched to subtle architectural drafting-table camera drift (`zoom` 0.99–1.015, small offsets ±22px) keeping the entire sheet framed cleanly, then settling to 1.00 for the final hold.

### [agent] Caveat missing approximate-equals glyph (≈)
- Tried: Used `CG ≈ 35% from nose` in built-in `Caveat` handwriting font.
- Happened: `./gm check` reported `missing-glyph` because Caveat lacks `≈`, causing fallback font rendering.
- Expected: Uniform handwritten glyph styling.
- Workaround: Replaced `≈` with `~` (`CG ~35% from nose`), which Caveat includes.

### [agent] APPROVED stamp overlapped CG note and sub-label
- Tried: Placed the tilted `APPROVED` stamp at `(935, 635)` with two stacked text lines (`gap: 2px`).
- Happened: Snapshot revealed the stamp overlapped `CG ~35% from nose`, and `./gm check` caught `text-overlap` between `APPROVED` and `SPEC OK · REV A`.
- Expected: Crisp unobstructed stamp with clear visual hierarchy.
- Workaround: Moved the stamp to the open pocket above the title block (`left: 1380px; top: 584px`) and simplified it to a bold single-line `APPROVED` inside a double rubber-stamp border.

### [docs] Decorative drafting border ticks triggered `tiny-text` warnings
- Tried: Added 14px architectural sheet border coordinate labels (`A-F`, `1-4`) around the outer double border.
- Happened: `./gm check` emitted a dozen `tiny-text` warnings; `SKILL.md` didn't mention `data-check="ignore"`, so I had to look it up in `references/check-codes.md`.
- Expected: Clear upfront note in `SKILL.md` or check output on how to mark intentionally decorative micro-text.
- Workaround: Added `aria-hidden="true" data-check="ignore"` to `#zone-marks` and increased all readable technical labels (`45 mm`, `12°`, title block cells, view headers) to `>= 24px`.

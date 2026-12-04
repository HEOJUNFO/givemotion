# Friction log: bauhaus

## Summary (fill in at the end)
- Preview rounds (check/snapshot): 4 (2 `check` + `snapshot` rounds, 2 `check` + `review` rounds)
- Biggest engine gaps:
  1. `gm.timeline` overrides CSS stylesheet `transform-origin: 0 0` on SVG `<g>` elements by applying inline center-origin / `fill-box` transform behavior, breaking edge/corner pivots and bar scaling until `!important` + `transform-box: view-box !important` (or inline style) is added.
  2. `review` beat parser (`beats.png` / `REVIEW.md`) greedily concatenates subsequent numbered beats into earlier beat descriptions when parsing `brief.md`.
- Biggest docs gaps:
  1. `references/timeline.md` says "SVG shapes scale and rotate around their own center unless you set `transform-origin`", but does not warn that a CSS class rule (`.shape { transform-origin: 0 0 }`) is silently overridden unless `transform-box: view-box` / inline `style` / `!important` is used.
- Tools I wished existed:
  1. A built-in `--grid` overlay option on `still` / `review` (it exists on `snapshot --grid`, which is handy, though custom modular grid lines in SVG were easy to add).
- What worked well:
  - `gm.timeline` GSAP-style choreography (`fromTo`, `to`, `keyframes`, `ease`, `arc`) rendered frame-exact, snappy Bauhaus motion with zero glitches.
  - `./gm inspect --at 0 --el "#bar-main"` immediately revealed the exact computed transform matrix and bounding box, diagnosing the SVG `transform-origin` bug in seconds.
  - `./gm review` (`overview.png`, `holds.png`, `beats.png`, `motion-1..4.png`) made visual QA effortless—catching both an unintended "googly eye / cartoon face" silhouette and a half-clipped word at 9.87s before final render.
  - Built-in `Space Grotesk` font rendered crisply with zero setup or network access.

## Entries

### [engine] CSS class `transform-origin: 0 0` on SVG `<g>` overridden by `gm.timeline`
- Tried: Set `.shape { transform-origin: 0 0; }` in `<style>` on SVG `<g>` elements so bars scale from their left/top edges, the yellow triangle pivots around its bottom-left corner `(0,0)`, and half-circles rotate around their flat-edge midpoints `(0,0)`.
- Happened: On the first snapshot (`snap1`), `#bar-main` scaled from its horizontal center (floating as a short dash in the middle of the frame at `t=0`), `#bar-vert` scaled from its vertical center, and half-circles rotated around their bounding-box centers instead of their flat edges. `./gm inspect --at 0 --el "#bar-main"` showed `x: 859.2` despite `translateX: 120`, proving center-box scaling was applied.
- Expected: A CSS `transform-origin: 0 0` rule on `.shape` should be respected by `gm.timeline` on SVG elements.
- Workaround: Added `transform-origin: 0 0 !important; transform-box: view-box !important;` on `.shape` plus inline `style="transform-origin: 0 0"` on each animated `<g>`, which fixed every pivot immediately.

### [docs] SVG `transform-origin` caveat doesn't explain inline-style / `transform-box` precedence
- Tried: Followed `references/timeline.md` ("SVG shapes scale and rotate around their own center unless you set `transform-origin`") using a stylesheet class rule instead of inline `style`.
- Happened: Wasted one full snapshot/inspect round debugging why `transform-origin: 0 0` had no effect.
- Expected: `references/timeline.md` should explicitly note that `gm.timeline` sets `transform-box: fill-box` / center origin unless overridden inline or with `transform-box: view-box`.
- Workaround: Diagnosed with `./gm inspect` and switched to inline `style="transform-origin: 0 0"` + `!important` CSS `transform-box: view-box`.

### [agent] Red circle rolling cue + stacked right-side shapes accidentally formed a cartoon face
- Tried: Put a white circle with a black dot inside the red circle to show rolling rotation, and stacked a black half-circle directly above the red circle and a red half-circle below it in Layout B.
- Happened: In `snap1/t11_00s.png`, the combination looked like a cartoon bird/man with a beret and a googly eye, and the red half-circle overlapped the yellow triangle.
- Expected: Pure, non-figurative Bauhaus geometric abstraction with zero unintended overlaps.
- Workaround: Replaced the white/black dot with a Bauhaus mechanical compass spoke + quarter-arc, and rearranged Layout B's right side into an asymmetric, zero-overlap grid composition.

### [agent] Beat 4 title started slightly too early (9.55s), clipping mid-slide at Beat 3's end frame (9.87s)
- Tried: Started `FORM FOLLOWS FUNCTION` at `9.55s` to maximize the final hold length.
- Happened: `review/beats.png` showed `FUNCTION` half-clipped at `9.87s` ("beat 3 end"), and the entering blue squares/half-circles looked momentarily pale because their `opacity: 0 -> 1` tween spanned the full 0.5–0.65s move.
- Expected: Clean pure-geometry Layout B at 9.87s, crisp opaque ink entrances, and `FORM FOLLOWS FUNCTION` snapping in right on the 10s beat.
- Workaround: Separated `opacity: 1` into a fast 0.05s tween on entering shapes and shifted the title reveal to `9.95s–10.47s`, leaving `9.87s` clean and `10.5s–12.0s` rock-solid.

### [engine] `review` beat parser concatenates subsequent numbered beats in `REVIEW.md`
- Tried: Ran `./gm review video.html` with `brief.md` in the same folder.
- Happened: In `review/REVIEW.md` under "The brief, beat by beat", Beat 1's description included the text of Beats 2, 3, and 4; Beat 2 included Beats 3 and 4; etc. (The sampled timestamps in `beats.png` were still accurate.)
- Expected: Each numbered beat row in `REVIEW.md` should display only that beat's text.
- Workaround: Ignored the duplicated text in `REVIEW.md` and checked `beats.png` directly against `brief.md`.

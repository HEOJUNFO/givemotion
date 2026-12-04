# Friction log: math-diagram

## Summary (fill in at the end)
- Preview rounds (check/snapshot): 4 (4 full `./gm review` passes + 1 initial `./gm check`, plus 1 independent critic sub-agent review)
- Biggest engine gaps:
  1. `check` `[still]` heuristic can false-positive on minimalist dark-background line-drawing animations (thin 4px SVG `draw` strokes change a small pixel percentage even while actively animating).
  2. `check` `[tiny-text]` flags semantic HTML `<sup>` elements inside valid 26–28px headers because superscripts are naturally smaller than body text.
  3. No built-in math/TeX or geometric-constraint helper (e.g. automatic outward square construction from a segment or clean `a²` SVG superscript baseline alignment without manual `<tspan dy>` tuning).
- Biggest docs gaps:
  1. No caveat in `references/techniques/light-and-depth.md` or `references/timeline.md` about SVG `filterUnits="objectBoundingBox"` and `gradientUnits="objectBoundingBox"` silently clipping horizontal/vertical `<line>` elements to invisible (a very common trap when drawing glowing math diagrams).
- Tools I wished existed:
  - An SVG glow/chalk-stroke helper or warning in `check` when an SVG `<filter>` or `<linearGradient>` with default `objectBoundingBox` is applied to a zero-width/zero-height `<line>`.
- What worked well:
  - `gm.timeline` with `draw`, `scale`, `x`/`y`, `arc: 0`, and `filter` made precision geometric choreography and camera glides effortless and frame-exact.
  - `./gm review` (`overview.png`, `beats.png`, `holds.png`, `motion-N.png`) plus the critic sub-agent workflow caught every visual bug (invisible axis-aligned lines, mid-slide triangle overlaps, trapped labels, tiny end-frame ticks) immediately.
  - Final render was super fast (`7.0s` at `51.6 fps` for 360 frames at 1080p).

## Entries

### [agent] SVG glow filter clipped horizontal and vertical lines to invisible
- Tried: Applied `<filter id="glow-soft" x="-30%" y="-30%" width="160%" height="160%">` directly to horizontal/vertical `<line>` elements (`edge-a`, `edge-b`, `eq-rule`).
- Happened: All axis-aligned `<line>` elements rendered completely invisible because SVG's default `filterUnits="objectBoundingBox"` computes zero width/height on axis-aligned lines (`0 * 160% = 0`), while the diagonal `edge-c` rendered fine.
- Expected: Glowing lines for all three sides of the right triangle and the final underline.
- Workaround: Set `filterUnits="userSpaceOnUse"` with explicit bounds on the SVG glow filters.

### [agent] SVG `<linearGradient>` with default `objectBoundingBox` hid horizontal `<line>` stroke
- Tried: Stroked `#eq-rule` (`<line x1="30" y1="12" x2="650" y2="12">`) with `url(#eq-grad)` using default `gradientUnits="objectBoundingBox"`.
- Happened: The gradient underline rendered completely invisible because a horizontal `<line>` has zero bounding-box height.
- Expected: A glowing gold-to-cyan-to-violet gradient underline beneath the final equation.
- Workaround: Switched `#eq-grad` to `gradientUnits="userSpaceOnUse" x1="30" y1="0" x2="650" y2="0"` (and later simplified the end frame by removing the underline per critic feedback).

### [engine] `check` flagged `[still]` during 0.00–3.53s despite active line drawing
- Tried: Drew thin 4px glowing SVG edges on a dark navy background from 0–3s with a subtle camera push.
- Happened: `check` emitted `⚠ [still]` because pixel-diff on thin lines against a dark background fell below the still-frame threshold.
- Expected: Active SVG `draw` animations in minimalist line-art diagrams not to be flagged as stalled.
- Workaround: Enlarged and centered Beat 1 (`scale: 2.02 -> 2.14`), removed the inter-edge pause, and added vertex pulse rings — clearing the warning to 0 warnings.

### [engine] `check` flagged `[tiny-text]` on HTML `<sup>` inside header kicker
- Tried: Used `<sup>2</sup>` at `18px` inside a `26px` header kicker (`a² + b² = c²`).
- Happened: `check` flagged all three `<sup>` elements with `⚠ [tiny-text]` (`18px < 24px`).
- Expected: Mathematical superscripts inside a readable header not to trigger tiny-text warnings.
- Workaround: Switched to Unicode `²` at `32px`, then removed the persistent header altogether per critic review.

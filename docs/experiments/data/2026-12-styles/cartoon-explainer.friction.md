# Friction log: cartoon-explainer

## Summary (fill in at the end)
- Preview rounds (check/snapshot): 4 (3 check+snapshot rounds + 1 full `review` pass with `beats.png`, `holds.png`, and `motion-*.png` strips)
- Biggest engine gaps:
  1. `gm.timeline` overwrites the SVG `transform` attribute rather than composing on top of it, making positioned SVG sub-parts (like arrowheads) silently jump to `(0, 0)` unless double-wrapped in extra `<g>` tags.
  2. `review`'s brief-beat parser in `REVIEW.md` concatenated all subsequent numbered storyboard items into each earlier beat's summary (beats 1–3 each repeated the rest of the list).
  3. On `render`, the engine printed `no motion blur: the page uses requestAnimationFrame` even though the composition only used `gm.timeline` and `gm.onFrame` (no direct `requestAnimationFrame` call).
- Biggest docs gaps:
  1. `references/styles.md` covers 8 named looks (tech, whiteboard, editorial, pop, swiss, neon, SaaS, terminal) but has no cartoon / kids-explainer style reference (outline weights, character face rigging, sticker-style titles).
  2. No recipe showing how to combine `gm.timeline` with continuous `gm.onFrame` ambient motion (e.g. buoyancy bobbing) without transform collisions (requires nested `<g>` wrappers).
- Tools I wished existed:
  1. A built-in `gm.blink(selector, times)` or expression-swap helper for simple character faces (eyes blinking, mouth state toggling) so character animation is less boilerplate.
  2. Automatic SVG `transform` composition in `gm.timeline` (reading an element's base SVG `transform="translate(...) rotate(...)"` the way it already preserves CSS `translate(-50%, -50%)` on HTML elements).
- What worked well:
  - `./gm check` caught a subtle background-tree overlap inside the `"rain"` badge (`stray-mark`) and fast-move strobing (`fast-no-blur`) on the very first pass.
  - `./gm snapshot --times ...` and `./gm review` (`beats.png`, `holds.png`, `motion-4.png`) made visual bugs (missing arrowheads, shoreline seam, label exit overlap) immediately obvious.
  - `gm.timeline` OKLab color blending on SVG `fill` (`#ffffff` → `#7f93ab`), `draw: 0 → 1` on curved arrows, `gm.path.point()` for raindrops sliding along the river, and 3.7 s parallel MP4 rendering all worked smoothly and deterministically.

## Entries

### [agent] SVG arrowheads vanished because `gm.timeline` replaced `transform`
- Tried: Put `id="arr-evap-head"` and `transform="translate(1056 238) rotate(-2)"` on the same `<g>`, then animated `scale: 0 → 1` in `gm.timeline`.
- Happened: In `snap1/sheet.png` (10.80 s), all three cycle arrows drew on without their arrowheads because the tween replaced the SVG `transform` attribute, moving them to `(0, 0)`.
- Expected: Arrowheads to scale in place at the tips of the three arrows.
- Workaround: Moved `transform="translate(...) rotate(...)"` to an outer wrapper `<g>` and put the animated `id` on an inner `<g style="transform-origin: 0px 0px">`.

### [engine] Composing continuous `gm.onFrame` bobbing with `gm.timeline` requires extra wrapper `<g>` elements
- Tried: Wanted `#hero-drop` and `#cloud-rig` to have a gentle continuous vertical bob throughout the whole 12 s (especially during holds) while also running `gm.timeline` position/scale keyframes.
- Happened: Writing `style.transform` in `gm.onFrame` on the same element would fight `gm.timeline`'s transforms.
- Expected: A clean way to layer additive ambient motion on top of a timeline-animated SVG character.
- Workaround: Added `<g id="hero-bob">` and `<g id="cloud-float">` wrapper groups driven by `gm.onFrame`.

### [agent] Sea path vertical right edge and `rain` badge overlapping tree highlight
- Tried: Ended `#sea-back` and `#sea-front` paths vertically at `x = 1140` / `1080` on top of the green hill, and placed `#lbl-rain` at `(1585, 430)`.
- Happened: `snap1/sheet.png` showed an awkward vertical navy wall cutting across the green hill, and `./gm check` flagged `⚠ [stray-mark]` where `#tree-1`'s highlight circle sat behind the `"rain"` badge.
- Expected: A natural cartoon shoreline where the river feeds into the sea and completely unobstructed labels.
- Workaround: Layered `#sea-back` behind `#hills-front`, curved `#sea-front` smoothly into the shoreline, and moved `#lbl-rain` up into the open sky (`top: 355px`) and trees slightly right.

### [engine] `review/REVIEW.md` brief-beat parser repeats later beats inside earlier beats
- Tried: Ran `./gm review video.html` with `brief.md` beside the page.
- Happened: `beats.png` picked the exact right timestamps (1.50 s, 2.87 s, 4.50 s, 5.87 s, 7.50 s, 8.87 s, 10.50 s, 11.87 s), but in `REVIEW.md` under "The brief, beat by beat", beat 1's text included beats 2, 3, and 4 verbatim, beat 2 included 3 and 4, etc.
- Expected: Each beat bullet in `REVIEW.md` to show only that beat's own description.
- Workaround: Read `brief.md` directly alongside `beats.png`.

### [engine] Render message mentions `requestAnimationFrame` when only `gm.onFrame` is used
- Tried: Rendered `video.html` with `./gm render video.html -o out/video.mp4`.
- Happened: CLI logged `no motion blur: the page uses requestAnimationFrame` even though `video.html` never calls `requestAnimationFrame` (only `gm.timeline` and `gm.onFrame`).
- Expected: Either clearer wording (e.g. mentioning `gm.onFrame` disables auto motion blur) or motion blur working with `gm.onFrame`.
- Workaround: Tuned `#hero-drop`'s leap duration so `./gm check` reported zero `fast-no-blur` notes even without motion blur.

### [docs] No cartoon / kids-explainer style guide or character-rigging recipe
- Tried: Checked `references/styles.md` and `references/techniques/shapes-and-motion-graphics.md` for flat cartoon character guidance (outline thickness, blinking eyes, mouth swaps, sticker-style titles).
- Happened: `styles.md` covers 8 corporate/tech/editorial/whiteboard looks, none of which is cartoon illustration; character expression rigging had to be designed from scratch.
- Expected: A short recipe or style entry for flat vector cartoon / character explainers.
- Workaround: Built custom SVG character rigs with `scaleY` eye-blink keyframes, opacity-toggled mouth/brow states, and thick rounded `#243046` strokes.

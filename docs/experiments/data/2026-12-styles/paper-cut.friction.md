# Friction log: paper-cut

## Summary (fill in at the end)
- Preview rounds (check/snapshot): 3
- Biggest engine gaps: `check` misclassifies non-text `<svg>` graphics as `[text-carried-over]`; `[still]` pixel-diff heuristic flags both small-subject focal beats (falling seed / unfolding sprout) and a brief-mandated 2 s held end card; `render` reported "no motion blur: the page uses requestAnimationFrame" even though the composition only used `gm.timeline` and `gm.onFrame`.
- Biggest docs gaps: No paper-cut / layered shadowbox diorama recipe or Z-depth parallax push-in example (`references/styles.md` covers 8 digital/editorial/whiteboard looks, and `references/camera.md` focuses on panning/fitting over a 2D world rather than multi-layer Z-depth diorama push-ins); unclear in docs whether `gm.onFrame` disables auto motion blur.
- Tools I wished existed: A built-in scissor-cut / irregular organic polygon path helper (similar to `data-sketch` for hand-drawn lines, e.g. `gm.paperCut()` or irregular edge filter) and a Z-depth diorama camera helper that automatically scales and translates `.layer[data-depth]` during a push-in.
- What worked well: `gm.timeline` with `back.out(...)` and `keyframes` made tactile paper bounce and flutter effortless; `check` + `snapshot --every 1` + `snapshot --times ...` + `still` caught every single visual flaw (frame-0 sun leak, floating ferns, translucent cloud over sun, sprout hold length) in seconds; built-in `Playfair Display` rendered crisply with zero setup; 6-worker parallel rendering finished 360 frames at 1080p30 in ~11 seconds.

## Entries

### [engine] `check` reports `[text-carried-over]` on pure `<svg>` shapes with no text
- Tried: Animated `#sun-wrap` (containing `<svg id="sun-outer">` and `<svg id="sun-inner">` with `<path>` elements only) starting at 3.95 s.
- Happened: `./gm check video.html` emitted two warnings: `⚠ [text-carried-over] at 0.50s #sun-outer` ("This text stays put while almost the whole picture changes around it") and `#sun-inner`.
- Expected: Non-text SVG graphics should not be described as "This text stays put", and elements with no text content shouldn't trigger text carry-over warnings (though catching that the sun was unexpectedly visible at 0.50 s was helpful!).
- Workaround: Hid `#sun-wrap` with CSS `opacity: 0` and animated it with `fromTo(..., { opacity: 1, ... }, 3.90)` so it stays hidden until it rises behind the hills.

### [engine] `check` `[still]` warning fires on small-subject focal beats and required 2 s end hold
- Tried: Choreographed a quiet seed-drop & hinged-sprout beat (2.0–4.5 s) where the focal subject is intentionally small in the center of the frame, and a clean 2 s held end frame (10.0–12.0 s) as required by `brief.md` ("The last 2 seconds hold a clean, readable end frame").
- Happened: `./gm check video.html` warned `⚠ [still] at 2.03–4.53s` and `⚠ [still] at 10.03–12.00s` even with drifting clouds, rotating sun, swaying trees, flapping birds, and subtle camera drift.
- Expected: `check` should either allow opting into an intentional end hold (e.g. `data-check="hold-ok"` or respecting `data-expect="...; hold 1.7"`) or distinguish small-area high-interest motion from a frozen slide.
- Workaround: Added gentle early camera lean-in during 2.1–4.6 s and continuous ambient cloud/bird/sun/tree motion through 12.0 s, and verified visually on the contact sheets that both stretches feel natural and alive.

### [engine] `render` says "no motion blur: the page uses requestAnimationFrame" when only `gm.onFrame` is used
- Tried: Rendered `video.html` using `./gm render video.html -o out/video.mp4` with only `gm.timeline` and `gm.onFrame` (no direct `requestAnimationFrame` calls in user code).
- Happened: Render log printed `[mp4, 6 workers, screenshot, no motion blur: the page uses requestAnimationFrame]`.
- Expected: Either `gm.onFrame` should remain compatible with motion blur (since `gm.onFrame` is pure deterministic function of `t`), or the message should accurately say `gm.onFrame` instead of `requestAnimationFrame`.
- Workaround: Slowed the hill entrances slightly so `check` showed minimal fast-movement strobing without needing motion blur.

### [docs] No guidance on Z-depth shadowbox diorama push-ins vs. 2D world camera
- Tried: Read `references/camera.md` and `references/styles.md` to plan a 7-layer paper-cut diorama with a slow push-in (7–10 s) where foreground hills scale faster and part outward while far sky/sun scale slower.
- Happened: `references/camera.md` documents `gm.camera('#world')` with `data-parallax` for 2D panning/fitting over a wide world, and `references/styles.md` covers 8 other styles without a paper-craft / layered diorama pattern.
- Expected: A brief note or recipe on multi-layer Z-depth parallax scaling (or whether `gm.camera` scales `data-parallax` layers differently on zoom).
- Workaround: Implemented deterministic depth-scaled `translate3d` + `scale` per `.layer[data-depth]` inside `gm.onFrame('#main-scene', t => ...)`.

### [agent] `tl.from()` immediateRender exposed the sun on frame 0 and long opacity fade made a paper cloud translucent
- Tried: Used `tl.from('#sun-wrap', { y: 460 }, 3.95)` before the hills slid up, and `tl.fromTo('#cloud-3', { x: -340, opacity: 0 }, { x: 110, opacity: 1, duration: 8.1 }, 3.9)`.
- Happened: Round 1 snapshot showed the sun floating in the blue sky on frame 0 before hills covered it; round 2 still at 8.2 s showed `#cloud-3` semi-transparent in front of the sun instead of solid opaque paper.
- Expected: Sun hidden until 3.90 s; paper clouds 100% opaque cardstock as soon as they enter.
- Workaround: Set `#sun-wrap { opacity: 0 }` + `tl.fromTo` at 3.90 s, and split each cloud's `opacity: 0 -> 1` into a fast 0.45 s tween separate from its 9 s `x` drift.

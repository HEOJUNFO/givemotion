# Twelve styles, one engine: a style showcase made by Gemini 4 Neon (2026-12-04)

Twelve 12-second videos, each in a different visual style, each made with givemotion by a fresh agent from a short
brief. The point is range: the same engine and docs can make paper-cut, synthwave, isometric, a maths proof, a 3D
product explainer or pixel art. Each run records its prompt, brief, model, effort, token counts, time and the engine
version it ran on.

<img src="../media/styles-showcase.gif" width="100%" alt="Twelve videos made with givemotion playing at once in a grid: paper-cut, synthwave, isometric, 3D explainer, 3D data chart, glow atom, cartoon explainer, maths diagram, domino reveal, blueprint, Bauhaus geometric and pixel art">

**Tested 4 December 2026.** Maker: Gemini 4 Neon, effort medium (`gemini-4-neon-medium`), in the Antigravity CLI
(`agy` 1.5.24), one fresh session per style. Engine: givemotion 0.1.7 development code (main at `43c9290`; not yet
on npm, the latest npm release is 0.1.6) for ten styles, and the same code plus the fixes below (`ab91879`, branch
`styles-showcase`) for the two styles that were made again. Not judged: these are showcases, one run per style, not a
benchmark.

## Results

Every maker that was allowed to finish delivered a 12.0 s, 1920x1080, 30 fps video on its first try: 14 of 15 runs.
The one that did not (a second glow-atom) is under "What went wrong".

| style | engine | minutes | input tok | output tok | thinking tok | cache read | tool calls | check / snapshot / review | lines of code | render (s) |
|---|---|---|---|---|---|---|---|---|---|---|
| Paper-cut | 43c9290 | 11.4 | 157k | 49k | 11k | 1.62M | 42 | 4 / 4 / 0 | 1118 | 21.2 |
| Synthwave | 43c9290 | 9.8 | 112k | 35k | 10k | 1.37M | 36 | 3 / 2 / 1 | 994 | 20.8 |
| Isometric | 43c9290 | 10.6 | 131k | 49k | 15k | 0.95M | 36 | 1 / 1 / 2 | 1189 | 8.2 |
| 3D explainer (three.js) | ab91879 | 45.4 | 112k | 53k | 15k | 1.54M | 30 | 2 / 3 / 0 | 991 | 52.8 |
| 3D data chart | 43c9290 | 13.5 | 147k | 55k | 14k | 1.66M | 46 | 3 / 3 / 1 | 878 | 16.3 |
| Glow atom | 43c9290 | 10.9 | 126k | 46k | 12k | 1.15M | 37 | 3 / 3 / 0 | 932 | 9.0 |
| Cartoon explainer | 43c9290 | 12.3 | 134k | 60k | 15k | 1.51M | 38 | 4 / 4 / 1 | 851 | 5.3 |
| Maths diagram | 43c9290 | 17.5 | 157k | 65k | 23k | 2.45M | 51 | 2 / 0 / 4 | 396 | 14.2 |
| Domino reveal | 43c9290 | 13.8 | 148k | 60k | 24k | 1.32M | 43 | 4 / 4 / 1 | 657 | 7.8 |
| Blueprint | 43c9290 | 11.3 | 128k | 51k | 15k | 1.65M | 41 | 3 / 4 / 0 | 713 | 13.3 |
| Bauhaus geometric | 43c9290 | 13.7 | 139k | 58k | 25k | 1.78M | 51 | 4 / 2 / 2 | 424 | 6.4 |
| Pixel art | ab91879 | 16.9 | 111k | 62k | 12k | 1.14M | 39 | 4 / 4 / 2 | 1336 | 5.8 |

- **Tokens** are the CLI's own counts for the whole session: input (not cached), output, thinking, and input read
  from cache, which `agy` reports apart. The CLI's "total" is input + output: 147k-246k per video.
- **Minutes** is wall time from start to the agent's last reply, which includes its own renders and checks. The 3D
  explainer's 45 minutes is mostly waiting on WebGL: its `check` runs took 2-6 minutes each (see below).
- **Render** is a cold re-render of the final page with `givemotion render` at default settings (the parts cache
  cleared first), one at a time, on an Apple M4 Pro (12 cores), macOS 26.5.2. Other work was running on the machine
  (load average 25-30), so read these as rough. Three first attempts stalled for 11-15 minutes and gave times near
  900 s; run again a few minutes later they took 5-9 s. We count that as the machine, not the engine, but did not
  prove it.
- The per-run records (the full prompt, the full brief, every token count, tool calls by tool, start and end times,
  conversation id) and each maker's friction log are in [`data/2026-12-styles/`](data/2026-12-styles/).

## How it was run

- **Briefs.** One per style in `bench/styles/briefs/`: a title, the look in a few sentences, and a 4-beat storyboard
  with times, plus a common spec (`_common.md`: 1920x1080, 30 fps, exactly 12 s, silent, everything drawn by the
  maker, built-in fonts only, the last 2 s a held end frame). The briefs name the look. They do not say how to
  build it.
- **What each maker got.** Its own folder with the brief, givemotion's agent docs (`SKILL.md`, `references/`,
  `blocks/`), a friction log and `./gm`, a frozen copy of the engine. The four 3D-ish briefs (3D data chart,
  3D explainer, glow atom, domino reveal) also got three.js r187 (MIT) in `vendor/`, offered as an option next to CSS
  3D. The prompt is `bench/styles/prompt.md`, identical for every style apart from the folder and that one line.
  Budget: "about 25 minutes".
- **The CLI.** `agy -p <prompt> --model gemini-4-neon-medium --output-format stream-json`, in the CLI's default
  permission mode, six sessions at a time. No other instructions or skills were loaded. The CLI's sandbox blocked
  every maker's first `./gm` call (the frozen engine lives outside the maker's folder). Each agent then ran it again
  outside the sandbox, so all 15 runs worked the same way.
- **Harness.** `bench/styles/run.mjs` (setup, run, render, table), `export.mjs` (records, web clips, the site's data)
  and `media.mjs` (the grid above, itself a givemotion composition of twelve `<video>` tiles).

## What the agents built, and how

- **3D works, three ways.** The 3D data chart is CSS 3D (`preserve-3d`: real bar sides, a camera that orbits).
  The domino reveal, glow atom and the first 3D explainer did their own 3D maths (projection, depth sorting) and drew
  on a 2D canvas, the explainer with three.js's maths classes but no WebGL. The second 3D explainer is real three.js WebGL: a lit metal cell with shadows and reflections. So
  3D scenes are within reach. What is missing is a WebGL path as fast as the rest (below).
- **Every style was hand-built.** No maker used a block. The looks come from SVG and CSS (paper layers with drop
  shadows, neon glows, isometric blocks shaded on three faces, a blueprint that draws like a pen plotter) and from
  canvas for pixel art and the domino field.
- **The review loop was used.** Every maker ran `check` at least once and looked at frames (`snapshot` or `review`)
  1-6 times. `check` caught real faults: a glyph Caveat lacks (`≈`), a stamp over a note, labels cut by a camera pan,
  a badge over a tree.

## What went wrong

- **WebGL did not work on default settings (engine, fixed).** Three of the four makers that were offered three.js
  tried it and got "A WebGL context could not be created ... GL_VENDOR = Disabled". The data chart fell back to CSS
  3D. The domino reveal and the explainer wrote their own projection onto a 2D canvas. On macOS the engine's headless Chrome refused WebGL on its GPU path, and
  Chrome no longer falls back to SwiftShader unless told to. Fixed in `ab91879`: the GPU path now allows that
  fallback. A test three.js page then renders, and 1 worker and 4 workers give identical frames. The 3D explainer
  made again on the fixed engine used three.js as planned.
- **WebGL is slow (engine, open).** On SwiftShader, the CPU, the three.js explainer renders at about 7 fps (52.8 s for
  12 s) where the 2D styles render at 20-70 fps, and its `check` runs took 2-6 minutes. Getting the real GPU under
  headless begin-frame control is the open item, now in `docs/NEXT.md`.
- **`review` repeated later beats (engine, fixed).** Six makers reported that in `REVIEW.md` each beat of a
  numbered storyboard ("1. 0-3 s: ...") carried the text of every beat after it. `beats.png` had the right times.
  Fixed in `ab91879`, with a test.
- **A wrong log line (engine, fixed).** `render` printed "no motion blur: the page uses requestAnimationFrame"
  whenever motion blur was off, including by default, which sent five makers looking for a `requestAnimationFrame`
  they never wrote. It now says so only when it is true.
- **A copied look (brief, our mistake).** The first pixel-art brief asked for coins, a flag and "STAGE CLEAR", and
  the agent drew something close to a famous platformer: a capped hero, question blocks, a flagpole and castle, its
  HUD. We do not show it. The brief was rewritten as an original world ("Lantern Fox": a fox with a lantern in a night
  forest, explicitly no copied game elements) and made again on `ab91879`. That is the one in the grid.
- **A run that never rendered (agent and CLI).** The second glow-atom (on `ab91879`, three.js available) followed
  SKILL.md's advice to hand the near-final cut to a critic sub-agent, then ended its turn "waiting on" it. In `agy`'s
  print mode that ends the session, so it never rendered (31.8 min, 169k tokens). The first glow-atom is shown.
- **`check` false alarms (engine, open).** `still` on intentionally dark, sparse neon frames and on a slow
  line-draw; `text-carried-over` on SVG shapes with no text and on 3D part labels that are meant to stay;
  `text-overlap` between the two faces of a flip card whose back is hidden. Each cost a maker a round.
- **Docs.** Several makers noted that `references/styles.md` covers eight looks and none of these. They also noted
  that the three.js guidance is one line (`preserveDrawingBuffer: true`), and that `data-check="ignore"` for
  decorative tiny text is only in `check-codes.md`.

## What it means for givemotion

Sorted by where the fix belongs (CLAUDE.md, "How to handle feedback"):

- **Engine, done:** WebGL on the default settings, the `review` beat text, the misleading render log (`ab91879`,
  `npm test` passes).
- **Engine, next:** WebGL on the real GPU, or a faster software path; the `check` false alarms above.
- **Skill:** a short three.js recipe in `references/javascript.md` (a module import from a local file, render inside
  `gm.onFrame`, project 3D points to place HTML labels and leader lines). Style recipes for the common looks seen here
  (paper-cut layering, neon glow and bloom, isometric shading and depth order, pen-plotter drawing, pixel-art scaling)
  would be general craft, not one user's taste.
- **Harness:** start sub-agent-capable CLIs in a mode that waits for sub-agents, or tell print-mode makers to finish
  their render before handing anything off.

## Files

- Briefs, prompt and harness: `bench/styles/` (`README.md` explains it).
- Per-run records and friction logs: `docs/experiments/data/2026-12-styles/`.
- The grid GIF: `docs/media/styles-showcase.gif`; one small GIF per style for the README: `docs/media/styles/`.
- Web files per style in `website/public/videos/styles/`: a 640x360 preview the site autoplays, the full 1920x1080
  video it opens in a modal on click (`<style>-1080.mp4`), and a poster.
- The run folders (code, session logs, frames) stay local in `bench/styles/runs/` (not committed).

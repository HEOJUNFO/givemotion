# Style showcase rounds

One fresh agent per visual style makes a 12-second video with givemotion from a short brief. The point is range:
the same engine and docs, many looks (paper-cut, synthwave, isometric, a maths proof, 3D charts...). Every run
records what it cost next to the date and engine version, so a reader can tell an old test from a new one.

```
bench/styles/
  briefs/<style>.md      one brief per style (story, look, 4-beat storyboard); briefs/_common.md is appended to each
  prompt.md              the maker prompt ({{DIR}} and {{VENDOR}} are filled in)
  friction-template.md   the friction log every maker keeps (tags: engine, docs, agent)
  run.mjs                the script below
  runs/                  run folders, logs, videos (not committed; results go to docs/experiments/data/)
```

```bash
node bench/styles/run.mjs setup styles1 [--model gemini-4-neon-medium] [--styles paper-cut,synthwave]
node bench/styles/run.mjs run styles1 --jobs 6     # one `agy -p` session per style, stream-json log per run
node bench/styles/run.mjs render styles1           # each video again with the frozen engine, one at a time, timed
node bench/styles/run.mjs table styles1            # → runs/styles1/results.md
```

## What each maker gets

- `brief.md`, givemotion's agent docs (`SKILL.md`, `references/`), `blocks/`, `FRICTION.md` and `./gm`, which runs a
  frozen copy of the engine made at setup (`runs/<round>/engine/`), so edits to the repo while agents work do not
  change their tool.
- The 3D briefs (data-3d, explainer-3d, glow-atom, domino-reveal) also get three.js r187 (MIT) in `vendor/`, offered as
  an option next to CSS 3D. It is fetched from npm at setup and not committed.
- The makers run with the Antigravity CLI (`agy -p <prompt> --model <model> --output-format stream-json`) in their own
  folder, in the CLI's default permission mode, with no web access asked for and nothing else in the folder.

## What is recorded per run (`runs/<round>/<style>.stats.json`)

Date, engine version and commit, CLI and its version, model and effort, machine, the full prompt and brief, start and
end time, minutes, the CLI's token counts (input, output, thinking, cache read), tool calls by tool, how many times
it ran `check`, `snapshot`, `review`, `still` and `render`, non-empty lines in `video.html`, the video's length and
size, and (after `render`) the timed re-render.

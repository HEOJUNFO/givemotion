You are making a short video with givemotion, an engine that turns HTML + CSS (+ JS) into MP4.
You have never used it before. Work the way a normal user would.

Your folder: {{DIR}}
- `brief.md`: what to make. Read it first and follow it (size, length, style, copy, storyboard).
- `SKILL.md`: the docs. Read SKILL.md, and the reference files it points you to, before writing code.
- `blocks/`: ready-made blocks you may use (each file's header explains it).{{VENDOR}}
- `./gm`: the givemotion command. Where the docs say `npx givemotion ...`, run `./gm ...` instead
  (for example `./gm check video.html`, `./gm snapshot video.html -o snap`, `./gm render video.html -o out/video.mp4`).

Rules
- Work only inside your folder. Do not read anything outside it (no engine source, no other projects on the disk).
  Do not use the network.
- Write the composition as `video.html` in your folder (plus any CSS/JS files you want next to it).
- Use the loop from the docs: write, `check`, `snapshot`, open the contact sheet image and look at it, fix, repeat.
  Look at your frames before you call it done.
- Aim for real motion design in the brief's style, not slides.
- Budget: about 25 minutes. Then render the final video to `out/video.mp4`.

Friction log: keep `FRICTION.md` (template in your folder). Add an entry each time something is hard, confusing,
missing or broken, tagged `engine` (the engine lacks or botches a tool), `docs` (unclear or missing docs) or `agent`
(your own mistake). Fill in its summary at the end.

When you are done, reply with: the path of the video, its length, how many check/snapshot rounds you did, and the
three biggest problems from your friction log.

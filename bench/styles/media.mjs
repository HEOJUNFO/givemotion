#!/usr/bin/env node
// The README GIF of a style showcase: a labelled grid video made with givemotion itself (every style playing at
// once, 3 columns), then a GIF of it in docs/media/styles-showcase.gif. Pairs give the grid order and each run.
//
//   node bench/styles/media.mjs paper-cut=styles1 glow-atom=styles2 ...
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '..', '..');
const pairs = process.argv.slice(2).map((p) => p.split('='));
const names = JSON.parse(readFileSync(join(HERE, 'names.json'), 'utf8'));
const ff = (a) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...a], { stdio: 'inherit' });
const kb = (f) => Math.round(statSync(f).size / 1024);

const cols = 3, tw = 640, th = 360, rows = Math.ceil(pairs.length / cols);
const gridDir = join(HERE, 'runs', 'grid'); mkdirSync(join(gridDir, 'clips'), { recursive: true });
// the page can only load files in its own folder: copy each clip next to it
for (const [s, round] of pairs) copyFileSync(join(HERE, 'runs', round, s, 'out', 'video.mp4'), join(gridDir, 'clips', `${s}.mp4`));
const tiles = pairs.map(([s], i) => {
  const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
  return `  <div class="tile" style="left:${x}px;top:${y}px"><video src="clips/${s}.mp4" muted></video><span>${names[s]}</span></div>`;
}).join('\n');
writeFileSync(join(gridDir, 'grid.html'), `<!DOCTYPE html>
<html data-width="${cols * tw}" data-height="${rows * th}" data-fps="30" data-duration="12">
<head><style>
  body { margin: 0; background: #0b0b0f; }
  .tile { position: absolute; width: ${tw}px; height: ${th}px; overflow: hidden; }
  .tile video { width: 100%; height: 100%; display: block; object-fit: cover; }
  .tile span { position: absolute; left: 14px; bottom: 14px; padding: 6px 13px 7px; border-radius: 8px;
    font: 600 24px/1 Inter, sans-serif; color: #fff; background: rgba(10, 10, 14, 0.75); }
  .tile::after { content: ''; position: absolute; inset: 0; box-shadow: inset 0 0 0 2px #0b0b0f; }
</style></head>
<body>
${tiles}
</body></html>
`);
const engine = join(REPO, 'src', 'cli.js');
const gridMp4 = join(gridDir, 'grid.mp4');
execFileSync('node', [engine, 'render', join(gridDir, 'grid.html'), '-o', gridMp4], { stdio: 'inherit', cwd: gridDir });

// GIF: 840 px wide (about 7.5 MB), 10 fps, one palette for the whole clip, then gifsicle.
const gif = join(REPO, 'docs', 'media', 'styles-showcase.gif');
const pal = join(gridDir, 'pal.png');
const vf = 'fps=10,scale=840:-1:flags=lanczos';
ff(['-i', gridMp4, '-vf', `${vf},palettegen=max_colors=200:stats_mode=diff`, pal]);
ff(['-i', gridMp4, '-i', pal, '-lavfi', `${vf}[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle`, gif]);
try { execFileSync('gifsicle', ['-O3', '--lossy=60', '-b', gif]); } catch {}
console.log(`grid: ${gridMp4}, gif ${kb(gif)} KB`);

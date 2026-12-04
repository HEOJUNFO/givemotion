#!/usr/bin/env node
// Publishes a style showcase: picks one run per style (style=round pairs), copies each run's full record (prompt,
// brief, tokens, time, model, effort, engine version, date) to docs/experiments/data/<name>/, and writes per style:
//   website/public/videos/styles/<id>.mp4       a light 640x360 preview the site autoplays (muted, looping)
//   website/public/videos/styles/<id>-1080.mp4  the full 1920x1080 video, opened in a modal on click
//   website/public/videos/styles/<id>.webp      poster (the held end frame)
//   docs/media/styles/<id>.gif                  a small GIF for the README, linking to the 1080p file
// and website/src/data/styles.json for the site.
//
//   node bench/styles/export.mjs <name> paper-cut=styles1 glow-atom=styles2 ...
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '..', '..');
const [name, ...pairs] = process.argv.slice(2);
const names = JSON.parse(readFileSync(join(HERE, 'names.json'), 'utf8'));
const dataDir = join(REPO, 'docs', 'experiments', 'data', name);
const web = join(REPO, 'website', 'public', 'videos', 'styles');
const gifs = join(REPO, 'docs', 'media', 'styles');
mkdirSync(dataDir, { recursive: true }); mkdirSync(web, { recursive: true }); mkdirSync(gifs, { recursive: true });
const ff = (a) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...a], { stdio: 'inherit' });
const kb = (f) => Math.round(statSync(f).size / 1024);

const out = [];
for (const p of pairs) {
  const [style, round] = p.split('=');
  const roundDir = join(HERE, 'runs', round);
  const stats = JSON.parse(readFileSync(join(roundDir, style + '.stats.json'), 'utf8'));
  // the run's own record, as it was, plus its friction log; absolute paths of this machine become repo-relative
  const local = (t) => t.split(REPO + '/').join('').split(homedir()).join('~');
  writeFileSync(join(dataDir, `${style}.json`), local(JSON.stringify(stats, null, 2)) + '\n');
  const fr = join(roundDir, style, 'FRICTION.md');
  if (existsSync(fr)) writeFileSync(join(dataDir, `${style}.friction.md`), local(readFileSync(fr, 'utf8')));
  const src = join(roundDir, style, 'out', 'video.mp4');
  const h264 = (vf, crf, dest) => ff(['-i', src, ...(vf ? ['-vf', vf] : []), '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', dest]);
  h264('scale=640:360:flags=lanczos', 27, join(web, `${style}.mp4`));
  h264(null, 19, join(web, `${style}-1080.mp4`));
  const tmp = join(roundDir, '.poster.png');
  ff(['-ss', '11', '-i', src, '-frames:v', '1', '-vf', 'scale=960:540:flags=lanczos', tmp]);
  execFileSync('cwebp', ['-quiet', '-q', '78', tmp, '-o', join(web, `${style}.webp`)]); rmSync(tmp);
  // README GIF: 320 px, 8 fps, its own palette (12 of them stay near 9 MB in all)
  const gif = join(gifs, `${style}.gif`), pal = join(roundDir, '.pal.png'), gvf = 'fps=8,scale=320:-1:flags=lanczos';
  ff(['-i', src, '-vf', `${gvf},palettegen=max_colors=96:stats_mode=diff`, pal]);
  ff(['-i', src, '-i', pal, '-lavfi', `${gvf}[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle`, gif]); rmSync(pal);
  try { execFileSync('gifsicle', ['-O3', '--lossy=120', '-b', gif]); } catch {}
  console.log(`${style} (${round}): preview ${kb(join(web, `${style}.mp4`))} KB, 1080p ${kb(join(web, `${style}-1080.mp4`))} KB, poster ${kb(join(web, `${style}.webp`))} KB, gif ${kb(gif)} KB`);
  out.push({
    id: style, name: names[style], round, date: stats.date,
    givemotion: stats.engine.version, commit: stats.engine.commit,
    cli: `${stats.maker.cli} ${stats.maker.cliVersion}`, model: stats.maker.model, effort: stats.maker.effort,
    minutes: stats.minutes, renderSeconds: stats.renderSeconds ?? null, tokens: stats.tokens, toolCalls: stats.toolCalls, gmCommands: stats.gmCommands, codeLines: stats.codeLines,
    seconds: stats.video?.seconds ?? 12,
    video: { src: `/videos/styles/${style}.mp4`, full: `/videos/styles/${style}-1080.mp4`, poster: `/videos/styles/${style}.webp`, width: 1920, height: 1080 },
    gif: `docs/media/styles/${style}.gif`,
    record: `docs/experiments/data/${name}/${style}.json`,
  });
}
writeFileSync(join(REPO, 'website', 'src', 'data', 'styles.json'), JSON.stringify(out, null, 2) + '\n');
console.log(`wrote ${out.length} styles`);

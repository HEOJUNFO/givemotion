#!/usr/bin/env node
// Publishes a style showcase: picks one run per style (style=round pairs), copies each run's full record (prompt,
// brief, tokens, time, model, effort, engine version, date) to docs/experiments/data/<name>/, its video's web clip
// and poster to website/public/videos/styles/, and writes website/src/data/styles.json for the site.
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
mkdirSync(dataDir, { recursive: true }); mkdirSync(web, { recursive: true });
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
  // web clip (960x540) and a poster from the held end frame
  const src = join(roundDir, style, 'out', 'video.mp4');
  ff(['-i', src, '-vf', 'scale=960:540:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', join(web, `${style}.mp4`)]);
  const tmp = join(roundDir, '.poster.png');
  ff(['-ss', '11', '-i', src, '-frames:v', '1', '-vf', 'scale=960:540:flags=lanczos', tmp]);
  execFileSync('cwebp', ['-quiet', '-q', '78', tmp, '-o', join(web, `${style}.webp`)]); rmSync(tmp);
  console.log(`${style} (${round}): mp4 ${kb(join(web, `${style}.mp4`))} KB, poster ${kb(join(web, `${style}.webp`))} KB`);
  out.push({
    id: style, name: names[style], round, date: stats.date,
    givemotion: stats.engine.version, commit: stats.engine.commit,
    cli: `${stats.maker.cli} ${stats.maker.cliVersion}`, model: stats.maker.model, effort: stats.maker.effort,
    minutes: stats.minutes, renderSeconds: stats.renderSeconds ?? null, tokens: stats.tokens, toolCalls: stats.toolCalls, gmCommands: stats.gmCommands, codeLines: stats.codeLines,
    seconds: stats.video?.seconds ?? 12,
    video: { src: `/videos/styles/${style}.mp4`, poster: `/videos/styles/${style}.webp`, width: 960, height: 540 },
    record: `docs/experiments/data/${name}/${style}.json`,
  });
}
writeFileSync(join(REPO, 'website', 'src', 'data', 'styles.json'), JSON.stringify(out, null, 2) + '\n');
console.log(`wrote ${out.length} styles`);

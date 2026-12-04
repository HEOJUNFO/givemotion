#!/usr/bin/env node
// Style showcase rounds: one fresh agent per style makes a 12 s video with givemotion from a brief, and every run
// records what it cost (prompt, model, effort, tokens, tool calls, time) next to the engine version and date.
// Zero dependencies, like the engine. See bench/styles/README.md.
//
//   node bench/styles/run.mjs setup <round> [--styles a,b] [--model gemini-4-neon-medium]
//   node bench/styles/run.mjs run <round> [--styles a,b] [--jobs 6]
//   node bench/styles/run.mjs render <round> [--styles a,b]   re-render each video with the frozen engine, timed
//   node bench/styles/run.mjs table <round>                   markdown table of every run → runs/<round>/results.md
import { spawn, execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync, createWriteStream, chmodSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '..', '..');
const BRIEFS = join(HERE, 'briefs');
const THREE_D = new Set(['data-3d', 'explainer-3d', 'glow-atom', 'domino-reveal']);

const [cmd, round, ...rest] = process.argv.slice(2);
const args = {};
for (let i = 0; i < rest.length; i++) if (rest[i].startsWith('--')) args[rest[i].slice(2)] = rest[i + 1] && !rest[i + 1].startsWith('--') ? rest[++i] : true;
if (!cmd || !round) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(4, 9).join('\n')); process.exit(1); }

const roundDir = join(HERE, 'runs', round);
const metaFile = join(roundDir, 'round.json');
const allStyles = () => readdirSync(BRIEFS).filter((f) => f.endsWith('.md') && !f.startsWith('_')).map((f) => f.slice(0, -3)).sort();
const pick = (meta) => (args.styles ? String(args.styles).split(',') : meta?.styles || allStyles());
const sh = (c, a, o = {}) => execFileSync(c, a, { encoding: 'utf8', ...o }).trim();

if (cmd === 'setup') setup();
else if (cmd === 'run') await run();
else if (cmd === 'render') render();
else if (cmd === 'table') table();
else { console.error('unknown command ' + cmd); process.exit(1); }

function setup() {
  mkdirSync(roundDir, { recursive: true });
  const model = args.model || 'gemini-4-neon-medium';
  const effort = model.split('-').pop();
  // A frozen copy of the engine, so edits to the repo while agents work do not change their tool.
  const engine = join(roundDir, 'engine');
  if (!existsSync(engine)) {
    for (const d of ['src', 'blocks', 'skills', 'templates']) cpSync(join(REPO, d), join(engine, d), { recursive: true });
    cpSync(join(REPO, 'package.json'), join(engine, 'package.json'));
    symlinkSync(resolve(REPO, 'node_modules'), join(engine, 'node_modules'));
  }
  const meta = {
    round,
    date: new Date().toISOString().slice(0, 10),
    engine: { version: JSON.parse(readFileSync(join(REPO, 'package.json'), 'utf8')).version, commit: sh('git', ['-C', REPO, 'rev-parse', '--short', 'HEAD']) },
    maker: { cli: 'agy (Antigravity CLI)', cliVersion: sh('agy', ['--version']), model, effort },
    machine: `${sh('sysctl', ['-n', 'machdep.cpu.brand_string'])}, ${sh('sysctl', ['-n', 'hw.ncpu'])} cores, macOS ${sh('sw_vers', ['-productVersion'])}`,
    styles: pick(null),
  };
  // three.js (MIT) for the 3D briefs, as an option next to CSS 3D. Fetched once from npm, not committed.
  const vendor = join(roundDir, 'vendor');
  if (!existsSync(join(vendor, 'three.module.js'))) {
    mkdirSync(vendor, { recursive: true });
    const tgz = sh('npm', ['pack', 'three@0.187.0', '--silent'], { cwd: vendor });
    sh('tar', ['-xzf', join(vendor, tgz), '-C', vendor, 'package/build/three.module.js', 'package/build/three.core.js', 'package/LICENSE']);
    for (const f of ['build/three.module.js', 'build/three.core.js', 'LICENSE']) cpSync(join(vendor, 'package', f), join(vendor, f.split('/').pop()));
    rmSync(join(vendor, 'package'), { recursive: true }); rmSync(join(vendor, tgz));
  }
  meta.three = '0.187.0';
  const common = readFileSync(join(BRIEFS, '_common.md'), 'utf8');
  const prompt = readFileSync(join(HERE, 'prompt.md'), 'utf8');
  for (const s of meta.styles) {
    const dir = join(roundDir, s);
    if (existsSync(dir)) { console.log(`${s}: exists, kept`); continue; }
    mkdirSync(join(dir, 'out'), { recursive: true });
    writeFileSync(join(dir, 'brief.md'), readFileSync(join(BRIEFS, s + '.md'), 'utf8') + '\n' + common);
    cpSync(join(engine, 'skills', 'givemotion'), dir, { recursive: true });
    cpSync(join(engine, 'blocks'), join(dir, 'blocks'), { recursive: true });
    writeFileSync(join(dir, 'gm'), `#!/bin/sh\nexec node "${join(engine, 'src', 'cli.js')}" "$@"\n`); chmodSync(join(dir, 'gm'), 0o755);
    writeFileSync(join(dir, 'FRICTION.md'), readFileSync(join(HERE, 'friction-template.md'), 'utf8').replace('{{ID}}', s));
    let vendorLine = '';
    if (THREE_D.has(s)) {
      mkdirSync(join(dir, 'vendor'), { recursive: true });
      for (const f of ['three.module.js', 'three.core.js', 'LICENSE']) cpSync(join(vendor, f), join(dir, 'vendor', f));
      vendorLine = '\n- `vendor/three.module.js`: three.js r187 (MIT), if you want real 3D (import it as an ES module from this local\n  file). CSS 3D transforms also work. Your choice.';
    }
    writeFileSync(join(roundDir, s + '.prompt.txt'), prompt.replace('{{DIR}}', dir).replace('{{VENDOR}}', vendorLine));
  }
  writeFileSync(metaFile, JSON.stringify(meta, null, 2));
  console.log(JSON.stringify(meta, null, 2));
}

async function run() {
  const meta = JSON.parse(readFileSync(metaFile, 'utf8'));
  const queue = pick(meta).filter((s) => args.force || !existsSync(join(roundDir, s + '.stats.json')));
  const jobs = Number(args.jobs || 6);
  console.log(`running ${queue.length}: ${queue.join(', ')} (${jobs} at a time)`);
  const one = (s) => new Promise((done) => {
    const dir = join(roundDir, s);
    const prompt = readFileSync(join(roundDir, s + '.prompt.txt'), 'utf8');
    const started = new Date();
    const log = createWriteStream(join(roundDir, s + '.jsonl'));
    const p = spawn('agy', ['-p', prompt, '--model', meta.maker.model, '--output-format', 'stream-json'], { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] });
    p.stdout.pipe(log);
    const err = createWriteStream(join(roundDir, s + '.err')); p.stderr.pipe(err);
    p.on('close', (code) => {
      const finished = new Date();
      const stats = summarize(s, readFileSync(join(roundDir, s + '.jsonl'), 'utf8'), meta, prompt, started, finished, code);
      writeFileSync(join(roundDir, s + '.stats.json'), JSON.stringify(stats, null, 2));
      console.log(`${s}: ${stats.status}, ${stats.minutes} min, ${stats.tokens.total} tokens, ${stats.toolCalls} tools, video ${stats.video ? 'yes' : 'NO'}`);
      done();
    });
  });
  const running = new Set();
  for (const s of queue) {
    while (running.size >= jobs) await Promise.race(running);
    const pr = one(s).then(() => running.delete(pr)); running.add(pr);
    await new Promise((r) => setTimeout(r, 2000));
  }
  await Promise.all(running);
}

function summarize(s, jsonl, meta, prompt, started, finished, code) {
  const ev = jsonl.split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  const result = ev.find((e) => e.event === 'result')?.result || {};
  const tools = {}; const commands = { check: 0, snapshot: 0, review: 0, still: 0, render: 0 };
  const steps = { input: 0, output: 0, thinking: 0, cacheRead: 0 };
  for (const e of ev) {
    const u = e.step_update; if (!u || u.state !== 'DONE') continue;
    if (u.usage) { steps.input += u.usage.input_tokens || 0; steps.output += u.usage.output_tokens || 0; steps.thinking += u.usage.thinking_tokens || 0; steps.cacheRead += u.usage.cache_read_tokens || 0; }
    if (u.step_type !== 'tool') continue;
    tools[u.tool_name] = (tools[u.tool_name] || 0) + 1;
    const line = u.tool_info?.parameters?.CommandLine || '';
    for (const c of Object.keys(commands)) if (new RegExp(`(^|[;&|\\s])\\./gm\\s+${c}\\b`).test(line)) commands[c]++;
  }
  const u = result.usage || {};
  const video = join(roundDir, s, 'out', 'video.mp4');
  let videoInfo = null;
  if (existsSync(video)) try {
    const p = JSON.parse(sh('ffprobe', ['-v', 'quiet', '-print_format', 'json', '-show_format', '-show_streams', video]));
    const v = p.streams.find((x) => x.codec_type === 'video');
    videoInfo = { seconds: +(+p.format.duration).toFixed(2), width: v.width, height: v.height, fps: v.r_frame_rate, bytes: +p.format.size };
  } catch {}
  const html = join(roundDir, s, 'video.html');
  const lines = existsSync(html) ? readFileSync(html, 'utf8').split('\n').filter((l) => l.trim()).length : 0;
  return {
    style: s, round: meta.round, date: started.toISOString().slice(0, 10),
    engine: meta.engine, maker: meta.maker, machine: meta.machine,
    prompt, brief: readFileSync(join(roundDir, s, 'brief.md'), 'utf8'),
    started: started.toISOString(), finished: finished.toISOString(),
    minutes: +((finished - started) / 60000).toFixed(1), agentSeconds: result.duration_seconds ?? null,
    status: result.status || `exit ${code}`, turns: result.num_turns ?? null,
    tokens: { input: u.input_tokens ?? steps.input, output: u.output_tokens ?? steps.output, thinking: u.thinking_tokens ?? steps.thinking, cacheRead: u.cache_read_tokens ?? steps.cacheRead, total: u.total_tokens ?? null, perStepSum: steps },
    toolCalls: Object.values(tools).reduce((a, b) => a + b, 0), tools, gmCommands: commands,
    codeLines: lines, video: videoInfo, conversationId: result.conversation_id || ev[0]?.conversation_id || null,
  };
}

function render() {
  const meta = JSON.parse(readFileSync(metaFile, 'utf8'));
  const cli = join(roundDir, 'engine', 'src', 'cli.js');
  for (const s of pick(meta)) {
    const dir = join(roundDir, s); const statsFile = join(roundDir, s + '.stats.json');
    if (!existsSync(join(dir, 'video.html')) || !existsSync(statsFile)) { console.log(`${s}: skipped`); continue; }
    const out = join(dir, 'out', 'bench.mp4');
    // a cold render: no parts left from the agent's renders or an earlier timing (they would be reused)
    rmSync(join(dir, 'out', '.gm-parts'), { recursive: true, force: true });
    try { execFileSync('node', [cli, 'clean'], { stdio: 'ignore', cwd: dir }); } catch {}
    const t0 = Date.now();
    try { execFileSync('node', [cli, 'render', join(dir, 'video.html'), '-o', out], { stdio: 'ignore', cwd: dir }); } catch { console.log(`${s}: render failed`); continue; }
    const secs = +((Date.now() - t0) / 1000).toFixed(1);
    const stats = JSON.parse(readFileSync(statsFile, 'utf8'));
    stats.renderSeconds = secs; stats.renderNote = `node src/cli.js render, default settings, cold (parts cache cleared), one at a time, ${meta.machine}`;
    writeFileSync(statsFile, JSON.stringify(stats, null, 2));
    console.log(`${s}: ${secs}s`);
  }
}

function table() {
  const meta = JSON.parse(readFileSync(metaFile, 'utf8'));
  const rows = pick(meta).map((s) => join(roundDir, s + '.stats.json')).filter(existsSync).map((f) => JSON.parse(readFileSync(f, 'utf8')));
  const k = (n) => n == null ? '–' : n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : Math.round(n / 1000) + 'k';
  const L = [`# Style showcase ${round} (${meta.date})`, '',
    `Engine: givemotion ${meta.engine.version} (commit ${meta.engine.commit}). Maker: ${meta.maker.cli} ${meta.maker.cliVersion}, model ${meta.maker.model}, effort ${meta.maker.effort}. Machine: ${meta.machine}.`, '',
    '| style | date | status | minutes | input tok | output tok | thinking tok | cache read | tool calls | check / snapshot / render | code lines | video | render s |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|---|'];
  for (const r of rows) L.push(`| ${r.style} | ${r.date} | ${r.status} | ${r.minutes} | ${k(r.tokens.input)} | ${k(r.tokens.output)} | ${k(r.tokens.thinking)} | ${k(r.tokens.cacheRead)} | ${r.toolCalls} | ${r.gmCommands.check} / ${r.gmCommands.snapshot} / ${r.gmCommands.render} | ${r.codeLines} | ${r.video ? `${r.video.seconds}s ${r.video.width}x${r.video.height}` : 'none'} | ${r.renderSeconds ?? '–'} |`);
  writeFileSync(join(roundDir, 'results.md'), L.join('\n') + '\n');
  console.log(L.join('\n'));
}

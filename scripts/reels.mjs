// مولد صور الريلز 9:16 من مسار مجاني بالكامل:
// Pollinations (مجاني، صورة كل 45 ثانية لكل شبكة) → تكبير محلي لـ 1072×1920 بـ ImageMagick.
// مابيلمسش التطبيق ولا worker.js. المدخلات: reels/prompts.json. المخرجات: reels/out/.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(root, 'reels', 'out');
const W = 1072, H = 1920;
const SPACING_MS = Number(process.env.REELS_SPACING_MS || 45000); // الحد المجاني: صورة/45ث لكل شبكة
const MAX_TRIES = Number(process.env.REELS_MAX_TRIES || 3);
fs.mkdirSync(OUT, { recursive: true });

let prompts = JSON.parse(fs.readFileSync(path.join(root, 'reels', 'prompts.json'), 'utf8'));
const only = (process.env.REELS_ONLY || '').split(',').map(s => s.trim()).filter(Boolean);
if (only.length) prompts = prompts.filter(p => only.includes(String(p.id)));
const manifest = [];
const t0 = Date.now();
const sleep = ms => new Promise(r => setTimeout(r, ms));

function seedOf(id) { let h = 2166136261; for (const ch of String(id)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) } return Math.abs(h) % 1e6 }
function magick(args) {
  for (const bin of ['convert', 'magick']) {
    try { execFileSync(bin, args, { stdio: 'pipe' }); return bin } catch (e) { if (bin === 'magick') throw e }
  }
}
function retryAfterSec(body, headers) {
  const m = /Retry after (\d+)\s*s/i.exec(body || '');
  if (m) return Number(m[1]);
  const h = headers.get('retry-after');
  return h ? Number(h) : 45;
}

async function fetchImage(url) {
  for (let attempt = 1; attempt <= MAX_TRIES; attempt++) {
    const r = await fetch(url, { headers: { 'user-agent': 'rambo-reels/1.0' } });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    const body = await r.text();
    if (r.status === 402 && attempt < MAX_TRIES) {
      const wait = retryAfterSec(body, r.headers) + 3;
      console.log(`  rate-limited, waiting ${wait}s (try ${attempt}/${MAX_TRIES})`);
      await sleep(wait * 1000);
      continue;
    }
    throw new Error('HTTP ' + r.status + ' ' + body.slice(0, 160));
  }
}

for (let i = 0; i < prompts.length; i++) {
  const item = prompts[i];
  const id = String(item.id || `img-${Date.now()}`);
  const raw = path.join(OUT, `${id}-raw.jpg`);
  const final = path.join(OUT, `${id}-${W}x${H}.jpg`);
  const url = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(item.prompt) +
    `?width=${W}&height=${H}&nologo=true&seed=${seedOf(id)}`;
  const started = Date.now();
  try {
    const buf = await fetchImage(url);
    fs.writeFileSync(raw, buf);
    // علامة pollinations.ai مازالت تُطبع أسفل يمين الصورة رغم nologo=true → نقص الشريط السفلي 6% قبل التكبير
    const cropped = path.join(OUT, `${id}-nologo.jpg`);
    magick([raw, '-gravity', 'north', '-crop', '100%x94%+0+0', '+repage', cropped]);
    magick([cropped, '-resize', `${W}x${H}^`, '-gravity', 'center', '-extent', `${W}x${H}`, '-filter', 'Lanczos', '-quality', '92', final]);
    const dims = execFileSync('identify', ['-format', '%wx%h', final], { encoding: 'utf8' }).trim();
    const rawDims = execFileSync('identify', ['-format', '%wx%h', raw], { encoding: 'utf8' }).trim();
    manifest.push({ id, ok: true, raw_dims: rawDims, final_dims: dims, raw_bytes: buf.length, final_bytes: fs.statSync(final).size, final: path.relative(root, final), ms: Date.now() - started, prompt: item.prompt });
    console.log(`OK   ${id}: ${rawDims} -> ${dims} in ${((Date.now() - started) / 1000).toFixed(1)}s`);
  } catch (e) {
    manifest.push({ id, ok: false, error: String(e && e.message || e), ms: Date.now() - started, prompt: item.prompt });
    console.log(`FAIL ${id}: ${e && e.message}`);
  }
  if (i < prompts.length - 1) await sleep(SPACING_MS);
}

const mpath = path.join(OUT, 'manifest.json');
let prev = [];
try { prev = JSON.parse(fs.readFileSync(mpath, 'utf8')).items || [] } catch {}
const byId = new Map(prev.map(x => [x.id, x]));
for (const m of manifest) byId.set(m.id, m);
const merged = [...byId.values()].sort((a, b) => String(a.id).localeCompare(String(b.id)));
fs.writeFileSync(mpath, JSON.stringify({ at: new Date().toISOString(), target: `${W}x${H}`, spacing_ms: SPACING_MS, items: merged }, null, 2));
const ok = manifest.filter(m => m.ok).length;
console.log(`done: ${ok}/${manifest.length} in ${((Date.now() - t0) / 1000).toFixed(0)}s`);

// مولد صور الريلز 9:16 من مسار مجاني بالكامل:
// Pollinations (مجاني: صورة كل 45 ثانية لكل شبكة) → قص الشريط السفلي (العلامة المائية)
// → تكبير/قص لـ 1072×1920. مابيلمسش التطبيق ولا worker.js.
// المدخلات: reels/prompts.json. المخرجات: reels/out/ + manifest.json
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(root, 'reels', 'out');
const W = 1072, H = 1920;
const CROP_BOTTOM = 0.06; // الشريط اللي فيه pollinations.ai (nologo=true مابيشيلهوش)
const SPACING_MS = Number(process.env.REELS_SPACING_MS || 45000);
const MAX_TRIES = Number(process.env.REELS_MAX_TRIES || 3);
fs.mkdirSync(OUT, { recursive: true });

let prompts = JSON.parse(fs.readFileSync(path.join(root, 'reels', 'prompts.json'), 'utf8'));
const only = (process.env.REELS_ONLY || '').split(',').map(s => s.trim()).filter(Boolean);
if (only.length) prompts = prompts.filter(p => only.includes(String(p.id)));

const manifest = [];
const t0 = Date.now();
const sleep = ms => new Promise(r => setTimeout(r, ms));

function seedOf(id) { let h = 2166136261; for (const ch of String(id)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) } return Math.abs(h) % 1e6 }

// أبعاد JPEG من الهيدر مباشرة (بدون أي أداة خارجية)
function jpegDims(buf) {
  if (buf[0] !== 0xFF || buf[1] !== 0xD8) return null;
  let i = 2;
  while (i < buf.length - 9) {
    if (buf[i] !== 0xFF) { i++; continue }
    const m = buf[i + 1];
    if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) {
      return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}

function have(bin, args) { try { execFileSync(bin, args, { stdio: 'pipe' }); return true } catch { return false } }
const hasMagick = () => have('convert', ['-version']) ? 'convert' : (have('magick', ['-version']) ? 'magick' : null);
const hasFfmpeg = () => have('ffmpeg', ['-version']);

// قص الشريط السفلي ثم تكبير/قص لـ WxH مع الحفاظ على النسبة
function upscale(raw, final) {
  const cropH = Math.round(100 * (1 - CROP_BOTTOM));
  const im = hasMagick();
  if (im) {
    const mid = final.replace(/-[0-9]+x[0-9]+\.jpg$/, '-nologo.jpg');
    execFileSync(im, [raw, '-gravity', 'north', '-crop', `100%x${cropH}%+0+0`, '+repage', mid], { stdio: 'pipe' });
    execFileSync(im, [mid, '-resize', `${W}x${H}^`, '-gravity', 'center', '-extent', `${W}x${H}`, '-filter', 'Lanczos', '-quality', '92', final], { stdio: 'pipe' });
    return 'imagemagick';
  }
  if (hasFfmpeg()) {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw,
      '-vf', `crop=iw:ih*${1 - CROP_BOTTOM}:0:0,scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H}`,
      '-q:v', '2', final], { stdio: 'pipe' });
    return 'ffmpeg';
  }
  throw new Error('مفيش أداة تكبير (ImageMagick أو ffmpeg) على الجهاز');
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

console.log(`upscaler: ${hasMagick() || (hasFfmpeg() ? 'ffmpeg' : 'NONE')}`);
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
    const rd = jpegDims(buf);
    const tool = upscale(raw, final);
    const fd = jpegDims(fs.readFileSync(final));
    manifest.push({
      id, ok: true, source: 'pollinations', upscaler: tool,
      raw_dims: rd ? `${rd.w}x${rd.h}` : null, final_dims: fd ? `${fd.w}x${fd.h}` : null,
      dims_ok: !!fd && fd.w === W && fd.h === H,
      final_bytes: fs.statSync(final).size, final: path.relative(root, final),
      ms: Date.now() - started, prompt: item.prompt
    });
    console.log(`OK   ${id}: ${rd ? rd.w + 'x' + rd.h : '?'} -> ${fd ? fd.w + 'x' + fd.h : '?'} via ${tool} in ${((Date.now() - started) / 1000).toFixed(1)}s`);
  } catch (e) {
    manifest.push({ id, ok: false, error: String((e && e.message) || e), ms: Date.now() - started, prompt: item.prompt });
    console.log(`FAIL ${id}: ${(e && e.message) || e}`);
  }
  if (i < prompts.length - 1) await sleep(SPACING_MS);
}

const mpath = path.join(OUT, 'manifest.json');
let prev = [];
try { prev = JSON.parse(fs.readFileSync(mpath, 'utf8')).items || [] } catch {}
const byId = new Map(prev.map(x => [x.id, x]));
for (const m of manifest) byId.set(m.id, m);
const merged = [...byId.values()].sort((a, b) => String(a.id).localeCompare(String(b.id)));
const ok = manifest.filter(m => m.ok && m.dims_ok).length;
fs.writeFileSync(mpath, JSON.stringify({ at: new Date().toISOString(), target: `${W}x${H}`, spacing_ms: SPACING_MS, last_run: { ok, total: manifest.length, ms: Date.now() - t0 }, items: merged }, null, 2));
console.log(`done: ${ok}/${manifest.length} بالقياس الصحيح في ${((Date.now() - t0) / 1000).toFixed(0)}s`);
if (!manifest.length) console.log('مفيش prompts مطابقة');

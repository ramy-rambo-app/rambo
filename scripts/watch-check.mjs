// فحص المتابعة: لازم يرفض النسخة القديمة (اللي بتسيب الملف زي ما هو لما مفيش جديد)
// ويقبل الجديدة (بتكتب checkedAt كل تشغيل). فحص كود + تشغيل فعلي على شبكة وهمية.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const repo = process.argv[2] || '.';
let bad = 0;
const say = (ok, name) => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + name); };

// ١) فحص كود
const watch = fs.readFileSync(path.join(repo, 'scripts/watch.mjs'), 'utf8');
const app = fs.readFileSync(path.join(repo, 'app.js'), 'utf8');
say(/checkedAt: new Date\(now\)\.toISOString\(\)/.test(watch), 'watch.mjs بيكتب checkedAt في مسار «مفيش جديد»');
say(/updatedAt: new Date\(now\)\.toISOString\(\),\s*\n\s*checkedAt:/.test(watch), 'watch.mjs بيكتب checkedAt في مسار «فيه جديد» كمان');
say(/آخر فحص/.test(app), 'التطبيق بيعرض «آخر فحص»');

// ٢) تشغيل فعلي: شبكة وهمية بترجع RSS فاضي → مفيش جديد → لازم الملف يتكتب بـcheckedAt
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'watchchk-'));
fs.mkdirSync(path.join(tmp, 'scripts'), { recursive: true });
fs.mkdirSync(path.join(tmp, 'data'), { recursive: true });
fs.copyFileSync(path.join(repo, 'scripts/watch.mjs'), path.join(tmp, 'scripts/watch.mjs'));
const src = path.join(repo, 'data/watch-beit-elwatan.json');
if (fs.existsSync(src)) fs.copyFileSync(src, path.join(tmp, 'data/watch-beit-elwatan.json'));
const before = fs.existsSync(src) ? JSON.parse(fs.readFileSync(src, 'utf8')) : { items: [], updatedAt: null };
fs.writeFileSync(path.join(tmp, 'stub.mjs'), `
globalThis.fetch = async () => new Response('<?xml version="1.0"?><rss><channel></channel></rss>', { status: 200, headers: { 'content-type': 'application/xml' } });
await import('./scripts/watch.mjs');
`);
let ran = true;
try { execFileSync(process.execPath, ['stub.mjs'], { cwd: tmp, timeout: 120000, stdio: 'pipe' }); }
catch (e) { ran = false; console.log('  (التشغيل رمى: ' + String(e.message).slice(0, 120) + ')'); }
const outPath = path.join(tmp, 'data/watch-beit-elwatan.json');
let after = null;
try { after = JSON.parse(fs.readFileSync(outPath, 'utf8')); } catch {}
say(ran && !!after && !!after.checkedAt, 'تشغيل بدون جديد بيكتب checkedAt في الملف');
say(!!after && JSON.stringify(after.items || []) === JSON.stringify(before.items || []), 'الأخبار القديمة ما اتلمستش');
fs.rmSync(tmp, { recursive: true, force: true });
console.log(bad ? `\n${bad} فحص فشل` : '\nكل الفحوصات نجحت');
process.exit(bad ? 1 : 0);

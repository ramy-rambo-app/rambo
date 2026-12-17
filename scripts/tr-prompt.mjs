// بيستخرج برومبت الترجمة الحقيقي من app.js عشان اختبار الانحدار يستخدم نفس اللي بيشتغل فعلاً
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const src = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

const baseM = src.match(/const BASE\s*=\s*`([\s\S]*?)`;/);
if (!baseM) throw new Error('BASE not found in app.js');
const BASE = baseM[1];

const trM = src.match(/tr:\{n:"ترجمة",p:([\s\S]+?)\},\s*\n/);
if (!trM) throw new Error('tr mode not found in app.js');
const expr = trM[1];
let trPrompt;
try {
  const BASE_TR = BASE.split('\n').filter((l) => l.indexOf('قاعدة الأرقام القانونية') < 0).join('\n');
  trPrompt = new Function('BASE', 'BASE_TR', 'return (' + expr + ');')(BASE, BASE_TR);
} catch (e) {
  throw new Error('could not evaluate the tr prompt: ' + e.message);
}
// نفس الإضافات اللي sysPrompt بيحطها في وضع الترجمة
// sysPrompt بيضيف قاعدة أخيرة في وضع الترجمة — لازم تدخل في الاختبار
const tailM = src.match(/if\(mode==="tr"\)return _b\+"([\s\S]*?)";/);
const tail = tailM ? tailM[1].replace(/\\n/g, '\n') : '';
if (!tail) throw new Error('tr tail rule not found in sysPrompt');
const full = trPrompt + tail;
const out = { base: BASE, tr: full, sysTailPresent: /قاعدة أخيرة إلزامية/.test(full) };
process.stdout.write(JSON.stringify(out));

/* مسح شامل للكورpus: كل بند × ٥ صيغ سؤال — بيكشف البنود اللي صيغتها الشائعة بتفلت للموديل.
   الاستخدام: node scripts/corpus-sweep.mjs [--json] */
import {readFileSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const app = readFileSync(join(root, 'app.js'), 'utf8');
const corpus = JSON.parse(readFileSync(join(root, 'data/legal-corpus.json'), 'utf8'));

const grab = (name) => {
  const start = app.indexOf('function ' + name + '(');
  if (start < 0) throw new Error(name + ' مش موجود في app.js');
  let depth = 0;
  for (let j = app.indexOf('{', start); j < app.length; j++) {
    if (app[j] === '{') depth++;
    else if (app[j] === '}') { depth--; if (!depth) return app.slice(start, j + 1); }
  }
  throw new Error(name + ': قوس مش مقفول');
};
const box = {LC: corpus, console, RegExp, String, JSON};
box.self = box;
vm.createContext(box);
vm.runInContext(grab('lcNorm') + '\n' + grab('lcLookup'), box);
const look = (q) => box.lcLookup(q);

export const PHRASINGS = (k) => {
  /* نفس قاعدة التطبيع في lcNorm: «لل» بتتوحّد مع «ل» قبل الألف بس (لأجور/للأجور) */
  const lam = /لل(?=ا)/.test(k) ? k.replace(/لل(?=ا)/g, 'ل') : null;
  return [
    {name: 'الكلمة زي ما هي', q: k},
    {name: 'سؤال مباشر', q: 'ايه ' + k + '؟'},
    {name: 'سؤال + دلوقتي', q: 'ايه ' + k + ' دلوقتي؟'},
    {name: 'سؤال + في مصر كام', q: k + ' في مصر كام؟'},
    {name: 'صيغة لـ/لل', q: lam ? 'ايه ' + lam + '؟' : 'عايز أعرف ' + k + ' من فضلك'},
  ];
};

/* البنود اللي فيها رقم أو تاريخ: دي اللي الرقم القديم فيها بيقرا كأنه حجة */
export const isNumeric = (e) => /[0-9٠-٩]/.test(e.answer || '') || /[0-9٠-٩]{4}/.test(e.source || '');

const rows = [];
for (const e of corpus.entries) {
  if (!isNumeric(e)) {
    const got = look(e.keys[0]);
    rows.push({id: e.id, phrasing: 'الكلمة زي ما هي', q: e.keys[0], ok: !!got && got.id === e.id, got: got ? got.id : null});
    continue;
  }
  /* بند فيه رقم أو تاريخ: كل كلمة مفتاحية × ٥ صيغ — الرقم الغلط هنا بيقرا كأنه حجة */
  for (const k of e.keys) {
    for (const p of PHRASINGS(k)) {
      const got = look(p.q);
      rows.push({id: e.id, phrasing: p.name, q: p.q, ok: !!got && got.id === e.id, got: got ? got.id : null});
    }
  }
}

const fails = rows.filter(r => !r.ok);
if (process.argv.includes('--json')) {
  console.log(JSON.stringify({total: rows.length, fails: fails.length, rows}, null, 1));
} else {
  const byId = new Map();
  for (const r of rows) {
    if (!byId.has(r.id)) byId.set(r.id, []);
    byId.get(r.id).push(r);
  }
  for (const [id, list] of byId) {
    const bad = list.filter(r => !r.ok);
    console.log((bad.length ? 'FAIL ' : 'PASS ') + id + '  (' + (list.length - bad.length) + '/' + list.length + ')');
    for (const b of bad) console.log('      ✗ ' + b.phrasing + ' — «' + b.q + '» → ' + (b.got || 'فاضي (الموديل يرد)'));
  }
  console.log('\n' + rows.length + ' صيغة على ' + corpus.entries.length + ' بند · فشل ' + fails.length);
}
process.exit(fails.length ? 1 : 0);

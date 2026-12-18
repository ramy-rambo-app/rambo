// اختبار انحدار لترجمة النصوص القانونية. بيفشل (exit 1) لو أي جملة اتقلبت أو رقم ضاع.
// بيستخدم برومبت الترجمة الحقيقي من app.js، وبيتخطى نفسه لو حصة كلاودفلير خلصت (مش فشل).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const WORKER = process.env.RAMBO_WORKER || 'https://rambo-ai2.ramy-1986-2030.workers.dev';

const promptJson = execFileSync(process.execPath, [path.join(root, 'scripts', 'tr-prompt.mjs')], { encoding: 'utf8' });
const { tr: TR_PROMPT } = JSON.parse(promptJson);

const CASES = [
  { name: 'نفي الحد الأدنى', dir: 'ar2en', text: 'لا يقل عن ٦٢٣ مخالفة في كل محافظة.', must: [/no fewer than\s*623|not less than\s*623|at least\s*623/i], mustNot: [/^fewer than\s*623/i] },
  { name: 'لا يجوز', dir: 'ar2en', text: 'لا يجوز للوزير إصدار القرار إلا بعد موافقة اللجنة.', must: [/may not|shall not|cannot|must not|is not allowed|prohibited/i, /unless|except|after the approval|approval of the committee/i] },
  { name: 'باستثناء', dir: 'ar2en', text: 'تُطبق الأحكام على كل المنشآت باستثناء الحالات الطارئة.', must: [/except|with the exception|excluding/i] },
  { name: 'دون', dir: 'ar2en', text: 'يُحظر التشغيل دون الحصول على ترخيص مسبق.', must: [/without/i, /licen[cs]|permit|authoriz/i] },
  { name: 'مادة وقانون', dir: 'ar2en', text: 'مادة ١٨٧ من القانون رقم ٨ لسنة ٢٠٢٣.', must: [/Article\s*187/, /Law No\.?\s*8\s*of\s*2023/i] },
  { name: 'أرقام ووحدة', dir: 'ar2en', text: 'يُسلّم التقرير خلال ٣٠ يوماً من تاريخ النشر.', must: [/30\s*days/i] },
  { name: 'تاريخ هجري وميلادي', dir: 'ar2en', text: 'صدر في ١٥ رمضان ١٤٤٧ هـ الموافق ٣ مارس ٢٠٢٦.', must: [/1447/, /2026/] },
  { name: 'نفي الحد الأدنى (عكسي)', dir: 'en2ar', text: 'The review shall cover no fewer than 623 violations in each governorate.', must: [/لا يقل عن\s*623|على الأقل\s*623|لا أقل من\s*623/] },
  // «يجب ألا يزيد» صيغة صحيحة لنفي الحد الأعلى زي «لا يتجاوز»، فمينفعش تفشل الاختبار (حصلت ١٨ ديسمبر وطلّعت إنذار كاذب)
  { name: 'حد أعلى', dir: 'en2ar', text: 'The number of workers shall not exceed 1,037 in each establishment.', must: [/(لا|ألا)\s*(يجوز\s*أن\s*|يمكن\s*أن\s*)?(ي|ت)(زيد|تجاوز)|بحد أقصى/] },
  { name: 'اسم قانون ومادة (عكسي)', dir: 'en2ar', text: 'Article 12 of Law No. 187 of 2023 shall apply.', must: [/المادة\s*12/, /187/, /2023/] },
];

// نفس المعالجة اللي التطبيق بيعملها بعد الترجمة (fixLatinNum في app.js)
function fixLatinNum(x) {
  return String(x || '').replace(/\b(Article|Section|Paragraph|Clause|Law|No\.|Resolution|Recommendation|Ordinance|Decree)(\d)/g, '$1 $2').replace(/\b(of|in|year|No)(\d)/g, '$1 $2');
}
// الأرقام العربية والهندية بتتوحد قبل المقارنة
function normDigits(x) { return String(x || '').replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0)); }
const MIXED = /[\u0600-\u06FF][A-Za-z]|[A-Za-z][\u0600-\u06FF]/;
const LZ = /\b(Article|Section|Paragraph|Clause|Law|No\.|Resolution|Recommendation)(\d)/;

async function translate(text) {
  const body = JSON.stringify({ messages: [{ role: 'system', content: TR_PROMPT }, { role: 'user', content: text }], model: 'fast', temperature: 0.3 });
  const r = await fetch(WORKER + '/chat', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://ramy-rambo-app.github.io' }, body });
  if (r.status === 429) return { quota: true };
  if (!r.ok) throw new Error('worker HTTP ' + r.status);
  const raw = await r.text();
  let out = '';
  for (const line of raw.split('\n')) {
    const t = line.trim();
    if (!t.startsWith('data:')) continue;
    const p = t.slice(5).trim();
    if (p === '[DONE]') continue;
    try { const j = JSON.parse(p); if (j && j.t) out += j.t; } catch (e) {}
  }
  return { text: out.trim() };
}

// فرامل الحصة: لو النهاردة عدّينا ٢٥٪ من الحصة المجانية، الاختبار يتحول يدوي لآخر اليوم (يتخطى، مش يفشل)
// ملاحظة: عدّاد /stats بيتأخر شوية (KV)، فالنسبة ممكن تكون أقل من الحقيقي بفرق بسيط
try {
  const st = await (await fetch(WORKER + '/stats', { headers: { origin: 'https://ramy-rambo-app.github.io' } })).json();
  const ch = (st.chars && st.chars.chat) || {};
  // نفس حساب كلاودفلير: ٢٦٦٦٨ نيورون لكل مليون توكن داخل، ٢٠٤٨٠٥ لكل مليون خارج، والتوكن ≈ ٤ حروف
  const neurons = ((ch.in || 0) / 4) / 1e6 * 26668 + ((ch.out || 0) / 4) / 1e6 * 204805;
  const pct = neurons / 10000 * 100;
  const MAXPCT = Number(process.env.RAMBO_REGRESS_MAX_PCT || 25);
  if (pct >= MAXPCT) {
    console.log('SKIP: daily neurons = ' + Math.round(neurons) + ' (' + pct.toFixed(1) + '% of 10000) >= ' + MAXPCT + '% — regression is manual for the rest of today');
    process.exit(0);
  }
  console.log('quota gate: ' + Math.round(neurons) + ' neurons today (' + pct.toFixed(1) + '%)');
} catch (e) {
  console.log('quota gate: could not read /stats (' + (e && e.message) + ')');
}

let failed = 0, skipped = false;
const report = [];
for (const c of CASES) {
  let out = '', problems = [];
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await translate(c.text);
    if (res.quota) { skipped = true; break; }
    out = normDigits(fixLatinNum(res.text || ''));
    problems = [];
    for (const re of (c.must || [])) if (!re.test(out)) problems.push('missing ' + re);
    for (const re of (c.mustNot || [])) if (re.test(out)) problems.push('must not match ' + re);
    if (MIXED.test(out)) problems.push('mixed script inside a word');
    if (LZ.test(out)) problems.push('legal word glued to a number');
    if (!out) problems.push('empty answer');
    if (!problems.length) break;
  }
  if (skipped) break;
  if (problems.length) failed++;
  report.push({ case: c.name, dir: c.dir, ok: !problems.length, problems, out: out.slice(0, 240) });
}

fs.writeFileSync(path.join(root, 'scripts', 'tr-regress-last.json'), JSON.stringify({ at: new Date().toISOString(), skipped, failed, total: CASES.length, report }, null, 2));

if (skipped) { console.log('SKIP: free quota exhausted, regression not run (not a failure)'); process.exit(0); }
for (const r of report) console.log((r.ok ? 'PASS ' : 'FAIL ') + r.case + (r.ok ? '' : ' :: ' + r.problems.join(' | ')));
console.log(failed ? ('REGRESSION FAILED: ' + failed + '/' + CASES.length) : ('all ' + CASES.length + ' translation cases passed'));
process.exit(failed ? 1 : 0);

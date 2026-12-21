// يقيس خطة أسبوع من نص صفحة التطبيق (read-page --format text --json).
// الاستخدام: node scripts/plan-score.mjs /tmp/page.json
import fs from 'node:fs';

const raw = JSON.parse(fs.readFileSync(process.argv[2] || '/tmp/page.json', 'utf8'));
const text = raw.content || raw.text || '';
const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

// توحيد الأرقام العربية والهندية والفاصلة الألفية — الفخ اللي وقعنا فيه ٢١ ديسمبر
const norm = s => String(s)
  .replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660))
  .replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06F0))
  .replace(/[٬,]/g, '');

let starts = lines.map((l, i) => (/خطة أسبوع بميزانية/.test(l) ? i : -1)).filter(i => i >= 0);
// --last: آخر خطة بس (الأنضف للتحقق — بيشيل أي تداخل مع خطط أقدم في نفس الصفحة)
if (process.argv.includes('--last') && starts.length > 1) starts = [starts[starts.length - 1]];
if (!starts.length) { console.log('مفيش خطة في النص'); process.exit(0); }

const toks = s => new Set(
  s.replace(/^اليوم\s*\S+\s*:?/, '').split(/[^\u0621-\u064Aa-zA-Z0-9]+/).filter(w => w.length > 2)
);
const NAMED = /مطعم|متحف|سوق|نادي|شاطئ|شاطي|حديقة|حديقه|سينما|كافيه|قهوة|قهوه|كورنيش|خان|مول|جامع|مسجد|كنيسة|شارع|مكتبة|ملعب|بيت|معرض|مسرح/;
const VAGUE = /مكان(\s+(جديد|ممتع|هادي|جميل|مختلف))?(\s|$)/;

starts.forEach((start, k) => {
  const end = k + 1 < starts.length ? starts[k + 1] : lines.length;
  const seg = lines.slice(start, end).map(norm);
  // سطور الأيام بترتيبها ١..٧ — بنوقف عند أول رقم متكرر (بيقطع أي تداخل مع خطة تانية)
  const dayLines = [];
  const seenNum = new Set();
  // الأيام ممكن تيجي سطر لكل يوم أو كلها في باراجراف واحد — بنقسّم على «اليوم N» نفسها
  const joinedSeg = seg.join('\n');
  const cut = joinedSeg.split(/موزعة على الأيام/)[0];
  const chunks = cut.split(/(?=اليوم\s*\d)/);
  for (const c of chunks) {
    const mm = c.match(/اليوم\s*(\d+)/);
    if (!mm) continue;
    const n = mm[1];
    if (seenNum.has(n)) continue;
    if (/جنيه/.test(c.slice(0, 120)) && !/ساع/.test(c.slice(0, 120))) continue;
    seenNum.add(n); dayLines.push(c.trim());
    if (dayLines.length >= 7) break;
  }
  const budgets = [];
  const re = /اليوم \d+:\s*(\d+)\s*جنيه/g;
  const joined = seg.join('\n');
  let m; while ((m = re.exec(joined))) budgets.push(Number(m[1]));
  const total = (joined.match(/المجموع:\s*(\d+)\s*جنيه/) || [])[1];
  const sets = dayLines.map(toks);
  let maxJ = 0;
  for (let i = 0; i < sets.length; i++) for (let j = i + 1; j < sets.length; j++) {
    const a = sets[i], b = sets[j];
    if (!a.size || !b.size) continue;
    let inter = 0; a.forEach(w => { if (b.has(w)) inter++ });
    const uni = a.size + b.size - inter;
    if (uni) maxJ = Math.max(maxJ, inter / uni);
  }
  const named = dayLines.filter(l => NAMED.test(l) && !VAGUE.test(l.replace(NAMED, ''))).length;
  const vague = dayLines.filter(l => VAGUE.test(l)).length;
  const sum = budgets.reduce((a, b) => a + b, 0);
  const ok = dayLines.length === 7 && named >= 6 && vague === 0 && maxJ < 0.5 && sum === 3000;
  console.log(`خطة ${k + 1}: أيام ${dayLines.length} · مسمّاة ${named} · مبهم ${vague} · أقصى تشابه ${maxJ.toFixed(2)} · ` +
    `أرقام [${budgets.join(', ')}] مجموع ${sum}${total ? ' (المكتوب ' + total + ')' : ''} · ${ok ? 'PASS' : 'FAIL'}`);
  if (!ok) {
    if (dayLines.length !== 7) console.log('   ✗ عدد الأيام مش ٧');
    if (named < 6) console.log('   ✗ أقل من ٦ أماكن مسمّاة');
    if (vague) console.log('   ✗ فيه «مكان» مبهم');
    if (maxJ >= 0.5) console.log('   ✗ تشابه الأيام ≥ ٠.٥');
    if (sum !== 3000) console.log('   ✗ المجموع مش ٣٠٠٠');
  }
});

// فحوصات لقواعد كانت في البرومبت بس (d139 · d140) — جاهزة ومتجرّبة، مش موصولة في app.js.
// الحالة: مش مطبّقة. السبب: ٢١ ديسمبر اتوقف التعديل بعد استهلاك سقف الاختبار.
// خطوات التوصيل في scripts/qa-checkers.md.
//
// فحص اختراع السبب في صياغة الرسالة + فحص الضمير في المهام — اختبار وحدة قبل ما يتحولوا patch
const STOP = new Set(['في','من','على','عن','إلى','الى','هو','هي','اللي','التي','الذي','إن','ان','مع','ده','دي','كده','بس','مش','لو','أو','او','و']);
const words = s => String(s||'').split(/[^\u0621-\u064Aa-zA-Z0-9]+/).filter(w => w.length > 2 && !STOP.has(w));

// (١) جمل السبب اللي مالهاش أي كلمة من طلب المستخدم
export function inventedReasons(request, draft) {
  const reqWords = new Set(words(request));
  const out = [];
  for (const sent of String(draft||'').split(/[.!؟\n]+/)) {
    const s = sent.trim();
    if (!s) continue;
    if (!/(عشان|علشان|لأن|لان|بسبب|وهما|لأنهم|حتى لا|مش هيقدر|مش هينفع)/.test(s)) continue;
    const sw = words(s);
    if (!sw.length) continue;
    const hit = sw.filter(w => reqWords.has(w)).length;
    if (hit === 0) out.push(s);
  }
  return out;
}

// (٢) ضمير متكلم جوه سطر مهمة بصيغة الغائب + كلمات مشتقة غلط
const FIRST = /(^|\s)(أنا|انا|هتابع|هجهّز|هجهز|هرد|هبعت|هعمل|هكلم|هسأل|حأ|هروح|هجيب|هشوف)(\s|$|،)/;
const DERIVED = { 'الصرف': 'المصروف', 'الاستلام': 'المستلم', 'الدفع': 'المدفوع' };
export function pronounIssues(tasks) {
  const out = [];
  for (const line of String(tasks||'').split('\n')) {
    const l = line.trim();
    if (!l || !/^[-•]/.test(l)) continue;
    if (FIRST.test(l)) out.push({ line: l, why: 'ضمير متكلم في سطر مهمة' });
    for (const bad in DERIVED) {
      // حدود الكلمة العربية مش \b (ده ASCII) — بنستخدم حروف عربية حول الكلمة
      const re = new RegExp('(^|[^\\u0621-\\u064A])' + bad + '([^\\u0621-\\u064A]|$)');
      if (re.test(l)) out.push({ line: l, why: 'كلمة مشتقة غلط: ' + bad + ' → ' + DERIVED[bad] });
    }
  }
  return out;
}

// ---- اختبارات على حالات حقيقية من السجل ----
const req = 'ابعت لصاحب الشقة إننا محتاجين نأجل المعاينة لأسبوع بسبب السفر';
const good = 'مساء الخير، محتاجين نأجل معاينة الشقة أسبوع بسبب السفر. شكرًا.';
const bad = 'مساء الخير، محتاجين نأجل معاينة الشقة أسبوع. وهما مش هيقدر يتحجز قبل كده.';
console.log('سبب مخترع — نسخة نضيفة:', JSON.stringify(inventedReasons(req, good)));
console.log('سبب مخترع — نسخة d127:', JSON.stringify(inventedReasons(req, bad)));

const tasksBad = `- منى عبد الرحمن: هتابع المورد وأرد عليكم
- أحمد سمير: يجهّز تقرير المبلغ الصرف
- سارة: تتواصل مع المورد`;
const tasksGood = `- منى عبد الرحمن: تتابع المورد وترد على الحاضرين
- أحمد سمير: يجهّز تقرير المبلغ المصروف
- سارة: تتواصل مع المورد`;
console.log('ضمير — نسخة d115/d118:', JSON.stringify(pronounIssues(tasksBad)));
console.log('ضمير — نسخة سليمة:', JSON.stringify(pronounIssues(tasksGood)));

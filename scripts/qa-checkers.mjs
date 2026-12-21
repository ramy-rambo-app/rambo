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

// ===== فحوصات تقرير الاجتماع (d141) — جاهزة ومتجرّبة، مش موصولة =====
// تنضيف آثار استخراج PDF العربي: «اإلدارة» بدل «الإدارة»، نقط مفرّقة، تطويل.
const AR_FIX = s => String(s || '')
  .replace(/اإل/g, 'الإ').replace(/األ/g, 'الأ').replace(/اآل/g, 'الآ')
  .replace(/[\u0640]/g, '').replace(/\./g, ' ').replace(/\s+/g, ' ').trim();

// أسماء الحاضرين من نص المحضر (بعد عنوان «أعضاء المجلس» أو «الحاضرين»)
export function attendeeNames(source) {
  const lines = String(source || '').split('\n');
  const i = lines.findIndex(l => /أعضاء المجلس|اعضاء المجلس|الحاضرين|الحاضرون/.test(l));
  if (i < 0) return [];
  const out = [];
  for (let k = i + 1; k < Math.min(lines.length, i + 30); k++) {
    const l = lines[k].trim();
    if (/^(األجندة|الأجندة|الموضوع|الموازنة|الجدول)/.test(l)) break;
    const m = l.match(/^\.?\s*\d+\s*\.?\s*(.+)$/);
    if (!m) continue;
    const name = AR_FIX(m[1])
      .replace(/^(د|أ|م|سمو الأميرة|سمو الاميرة)\s+/, '')
      .replace(/\s+/g, ' ').trim();
    // استبعاد السطور اللي شكلها تاريخ/رقم (زي «/03/2024الموافق 1445-09-08ه»)
    const arabic = (name.match(/[\u0621-\u064A]/g) || []).length;
    if (name.length >= 5 && arabic >= 8 && !/^[\d\s\/\-:.]+/.test(name)) out.push(name);
  }
  return out;
}

// أسماء ناقصة من التقرير: الاسم بيتحسب موجود لو أغلب كلماته (٦٠٪) ظاهرة
export function missingAttendees(source, report) {
  const rep = AR_FIX(report);
  return attendeeNames(source).filter(n => {
    const core = n.split(' ').filter(w => w.length > 2);
    if (!core.length) return false;
    const hit = core.filter(w => rep.includes(w)).length;
    return hit < Math.ceil(core.length * 0.6);
  });
}

// سطور توقيع/اعتماد ظهرت جوه قسم المهام
export function signaturesInTasks(tasks) {
  return String(tasks || '').split('\n').map(l => l.trim())
    .filter(l => /^[-•]/.test(l) && /(إعداد|اعداد|مراجعة|اعتماد|موافقة)/.test(l));
}

// نقطة متحسمة اتكررت في النقاط المفتوحة
export function repeatedInOpen(decisions, open) {
  const toks = s => new Set(String(s || '').replace(/^[-•\d.\s]+/, '').split(/[^\u0621-\u064Aa-zA-Z0-9]+/).filter(w => w.length > 2));
  const out = [];
  const dLines = String(decisions || '').split('\n').map(l => l.trim()).filter(l => /^[-•]/.test(l));
  const oLines = String(open || '').split('\n').map(l => l.trim()).filter(l => /^[-•]/.test(l));
  for (const d of dLines) {
    const a = toks(d);
    if (!a.size) continue;
    for (const o of oLines) {
      const b = toks(o);
      if (!b.size) continue;
      let inter = 0; a.forEach(w => { if (b.has(w)) inter++ });
      const uni = a.size + b.size - inter;
      if (uni && inter / uni >= 0.6) out.push({ decision: d, open: o, sim: +(inter / uni).toFixed(2) });
    }
  }
  return out;
}

// ---- اختبارات على الحالتين الحقيقيتين ----
if (process.argv[1] && process.argv[1].endsWith('qa-checkers.mjs')) {
  const fs = await import('node:fs');
  const src = fs.readFileSync(new URL('./meet-real-rofaida.md', import.meta.url), 'utf8');
  const names = attendeeNames(src);
  console.log('أسماء الحاضرين المستخرجة من المحضر الحقيقي:', names.length, names.slice(0, 3));
  // تقرير 5.66 (بدون قايمة الحاضرين)
  const rep566 = 'ملخص تنفيذي\nالمواضيع: الموازنة\nالقرارات:\n- اعتماد الموازنة التقديرية\nالمهام:\n- مش مذكور: تجهيز الخطة';
  console.log('تقرير 5.66 → ناقص:', missingAttendees(src, rep566).length);
  // تقرير 5.67 (فيه القايمة)
  const rep567 = 'الحاضرون:\n' + names.map(n => '- ' + n).join('\n') + '\nالقرارات:\n- اعتماد الموازنة';
  console.log('تقرير 5.67 → ناقص:', missingAttendees(src, rep567).length);
  console.log('توقيعات جوه المهام:', signaturesInTasks('- إعداد: ندى الحارثي\n- اعتماد: ماجد العصيمي\n- منى: تتابع المورد'));
  console.log('نقطة متكررة:', repeatedInOpen('- تأجيل تركيب الموقع الثاني لحد ما إذن الحي يوصل', '- النقاط المفتوحة:\n- تأجيل تركيب الموقع الثاني لحد ما يوصل إذن الحي'));
}

// ===== فحوصات التلخيص والشرح (بقية d141) — جاهزة ومتجرّبة، مش موصولة =====
// (١) أرقام في الملخص مش موجودة في النص الأصلي — أخطر نوع إضافة
export function inventedNumbers(source, summary) {
  const num = s => (String(s || '').match(/\d+(?:[.,]\d+)?/g) || []);
  const norm = s => String(s || '')
    .replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06F0));
  const srcNums = new Set(num(norm(source)).map(x => x.replace(/[.,]/g, '')));
  const out = [];
  for (const n of num(norm(summary))) {
    const key = n.replace(/[.,]/g, '');
    if (key.length < 2) continue;            // رقم واحد منزلي مش كيان
    if (!srcNums.has(key)) out.push(n);
  }
  return out;
}

// (٢) الشرح: عدد أسئلة التدريب ووجود «الجواب:» بعد كل سؤال
export function studyIssues(text) {
  const t = String(text || '');
  const start = t.search(/أسئلة التدريب/);
  const body = start >= 0 ? t.slice(start) : '';
  const questions = body.split('\n').map(l => l.trim()).filter(l => /^(\d+[.)\-]|[-•])\s*.+\?|؟\s*$/.test(l) || /^\d+[.)]/.test(l));
  const answers = (body.match(/الجواب\s*:/g) || []).length;
  const out = [];
  if (!body) out.push('مفيش قسم «أسئلة التدريب»');
  if (questions.length !== 3) out.push('عدد الأسئلة ' + questions.length + ' مش ٣');
  if (answers !== 3) out.push('عدد سطور «الجواب:» ' + answers + ' مش ٣');
  return out;
}

// ---- اختبارات ----
if (process.argv[1] && process.argv[1].endsWith('qa-checkers.mjs')) {
  const fs2 = await import('node:fs');
  const meet = fs2.readFileSync(new URL('./meet-fixture.md', import.meta.url), 'utf8');
  const goodSummary = 'الميزانية المعتمدة للتوريد ١٫٨ مليون جنيه، صرفوا منها ١٫٢ مليون، وفاضل ٦٠٠ ألف. تأخر وصول ٢٤٥ لوح شمسي.';
  const badSummary = goodSummary + ' وخسارة إضافية ٧٥ ألف جنيه بسبب التأخير.';
  console.log('ملخص بأرقام من النص → أرقام مخترعة:', inventedNumbers(meet, goodSummary));
  console.log('ملخص فيه رقم مش في النص → أرقام مخترعة:', inventedNumbers(meet, badSummary));

  const studyGood = `أسئلة التدريب:
1) يعني إيه الاحتباس الحراري؟
الجواب: ارتفاع حرارة الأرض بسبب الغازات.
2) إيه أهم غاز مسبب؟
الجواب: ثاني أكسيد الكربون.
3) إزاي نقلل الانبعاثات؟
الجواب: طاقة متجددة وترشيد.`;
  const studyBad = `أسئلة التدريب:
1) يعني إيه الاحتباس الحراري؟
2) إيه أهم غاز مسبب؟`;
  console.log('شرح سليم → مشاكل:', studyIssues(studyGood));
  console.log('شرح ناقص (سؤالين بدون أجوبة) → مشاكل:', studyIssues(studyBad));
}

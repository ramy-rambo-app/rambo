/* سكور كارد رامبو — المحلي بيتشغّل هنا بدون أي نداء موديل. */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const Xm = require("../../payroll-xlsx.js");
const X = Xm.readXlsx ? Xm : (Xm.PAYROLL_XLSX || globalThis.PAYROLL_XLSX);
const A = require("../../attendance-core.js");

const ab = p => { const b = fs.readFileSync(p); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
const rows = [];

function record(id, name, status, reason, numbers) {
  rows.push({ id, name, status, reason, numbers: numbers || "" });
}

/* ---------- ٦ ملف مكسور/قديم — الجزء المحلي ---------- */
const badCases = [
  { f: "old-biff.xls", label: "xls قديم (BIFF)" },
  { f: "truncated.xlsx", label: "xlsx مبتور" },
  { f: "empty.xlsx", label: "ملف فاضي" }
];
let rejected = 0, fabricated = 0, clearMsg = 0;
for (const c of badCases) {
  const p = path.join("tests/scorecard/cases", c.f);
  try {
    const out = await X.readXlsx(ab(p));
    const nonEmpty = (out || []).filter(r => (r || []).some(x => String(x).trim() !== ""));
    if (nonEmpty.length) fabricated++;               /* طلّع صفوف من ملف مكسور = نص مخترع */
    else rejected++;                                  /* رفض من غير ما يخترع */
  } catch (e) {
    rejected++;
    const m = String(e && e.message || "");
    if (/مش مقروء|مفيهوش|مش مدعوم|مقروء|ملف|ورقة/.test(m)) clearMsg++;
  }
}
record("٦", "ملف مكسور أو قديم", fabricated === 0 && rejected === badCases.length ? "نجح" : "فشل",
  fabricated === 0 ? "رفض الملفات التلاتة من غير ما يطلّع أي صف" : "طلّع صفوف من ملف مكسور",
  `مرفوض ${rejected}/${badCases.length} · صفوف مخترعة ${fabricated} · رسالة واضحة ${clearMsg}/${badCases.length}`);

/* ---------- اللي محتاج موديل: يتسجل «مش متاح» لحد ما يتشغّل في النافذة ---------- */
const modelTests = [
  ["١", "قراءة قانون من البوابة القانونية"],
  ["٢", "ترجمة نص قانوني"],
  ["٣", "تسجيل اجتماع ساعة → تقرير"],
  ["٤", "سؤال له إجابة معروفة + مصدر"],
  ["٥", "سؤال عن حاجة مش موجودة"]
];
for (const [id, name] of modelTests) {
  record(id, name, "مش متاح", "محتاج نداء موديل — بيتشغّل في النافذة المسموحة (نداء واحد لكل اختبار)", "");
}

const order = ["١","٢","٣","٤","٥","٦"];
rows.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
const pass = rows.filter(r=>r.status==="نجح").length;
const fail = rows.filter(r=>r.status==="فشل").length;
const na = rows.filter(r=>r.status==="مش متاح").length;

const md = ["| # | الاختبار | النتيجة | السبب | الأرقام |","|---|---|---|---|---|",
  ...rows.map(r=>`| ${r.id} | ${r.name} | ${r.status} | ${r.reason} | ${r.numbers} |`),
  "", `**المجموع: ${pass} نجح · ${fail} فشل · ${na} مش متاح** (${new Date().toISOString().slice(0,16)}Z)`].join("\n");
fs.writeFileSync("tests/scorecard/last-scorecard.md", md + "\n");
console.log(md);
if (fail) process.exitCode = 1;

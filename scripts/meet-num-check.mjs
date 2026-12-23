// فحص قسمي «الأرقام» و«المهام» في تقرير الاجتماع (d148).
// لازم يرفض النسخة القديمة (اللي بتعرض رقم مش في التفريغ) ويقبل الجديدة.
import fs from "node:fs";

const path = process.argv[2] || "app.js";
const src = fs.readFileSync(path, "utf8");
let bad = 0;
const say = (ok, name) => { if (!ok) bad++; console.log((ok ? "PASS " : "FAIL ") + name); };

const START = "// ==== فحص الأرقام والمهام في تقرير الاجتماع (d148) ====";
const END = "// ==== نهاية فحص d148 ====";
const i = src.indexOf(START), j = src.indexOf(END);
if (i < 0 || j < 0) { console.log("FAIL الكود مش موجود في الملف (نسخة قديمة)"); process.exit(1); }
const block = src.slice(i + START.length, j);

let F = null;
try { F = new Function(block + "\nreturn {meetNumLines,meetTaskGate,meetArNums,meetTaskSection};")(); }
catch (e) { console.log("FAIL الكود مش بيتنفّذ: " + String(e.message).slice(0, 120)); process.exit(1); }

// ١) التفريغ بيكتب الأرقام بالكلام: ١٩٨٩ مش في النص لازم يتشال، ١٩٩٨ يفضل
const tr = "في عام الف وتسعمائة وثمانية وتسعين نشر سلسلة من السديات، وانتقل الي فرنسا، وهو من مواليد 17 ديسمبر 1952، وفي عام الف وتسعمائة وواحد وثمانين نشر اول اعماله";
const nums = "الرقم ١٩٨٩ — بيخص سنة نشر سلسلة السديات\nالرقم ١٩٩٨ — بيخص سنة النشر\nالرقم ١٩٨١ — بيخص سنة أول أعماله\nالرقم ٢٠٠٥ — حاجة مش في النص";
const out1 = F.meetNumLines(nums, tr);
say(!/١٩٨٩/.test(out1) && !/1989/.test(out1), "الرقم المخترع ١٩٨٩ بيتشال");
say(/١٩٩٨/.test(out1), "الرقم ١٩٩٨ المكتوب بالكلام في التفريغ بيفضل");
say(/١٩٨١/.test(out1), "الرقم ١٩٨١ بيفضل");
say(!/٢٠٠٥/.test(out1), "الرقم ٢٠٠٥ اللي مش في النص بيتشال");

// ٢) التفريغ فيه أرقام رقمية
say(/1998/.test(F.meetNumLines("الرقم 1998 — سنة النشر", "نشر في 1998 سلسلة")), "مطابقة الأرقام الرقمية شغالة");

// ٣) قسم المهام: سيرة ذاتية من غير أي تكليف = القسم فاضي
say(F.meetTaskGate("- إيدي ستارينك: نشر أول أعماله الموسيقية", tr) === "", "سيرة ذاتية: قسم المهام بيفضل فاضي");
// ٤) اجتماع فيه تكليف صريح = المهام تفضل
const meetTr = "منى مسؤولة عن المورد، وهتتابعه الأسبوع الجاي، ولازم تسلم التقرير يوم ٢٠ ديسمبر";
say(F.meetTaskGate("- منى: تتابع المورد", meetTr) !== "", "اجتماع فيه تكليف: المهام بتفضل");

// ٤ب) قسم المهام الفاضي بحكم القاعدة مش «ناقص»: مفيش تنبيه ومفيش زرار «حاول تاني»
const g1 = F.meetTaskSection("- إيدي ستارينك: نشر أول أعماله", tr);
say(g1.text === "مفيش مهام مذكورة في النص" && g1.missing === false, "سيرة ذاتية: قسم فاضي من غير تنبيه «مش جاهز»");
const g2 = F.meetTaskSection("", tr);
say(g2.text === "" && g2.missing === true, "رد فاضي من الموديل: القسم ناقص فعلًا (تنبيه + حاول تاني)");
const g3 = F.meetTaskSection("- منى: تتابع المورد", meetTr);
say(/منى/.test(g3.text) && g3.missing === false, "اجتماع فيه تكليف: المهام بتفضل ومش ناقصة");

// ٥) التوصيل جوه التقرير نفسه
const inReport = src.slice(src.indexOf("async function meetingReport"));
say(/meetTaskSection\(act,text\)/.test(inReport), "meetingReport بيمرّر المهام على بوابة القسم");
say(/meetNumLines\(nums,text\)/.test(inReport), "meetingReport بيمرّر الأرقام على الفلتر");
say(/actSec\.missing/.test(inReport), "التنبيه «مش جاهز» مربوط بحالة النقص الحقيقية");

console.log(bad ? `\n${bad} فحص فشل` : "\nكل الفحوصات نجحت");
process.exit(bad ? 1 : 0);

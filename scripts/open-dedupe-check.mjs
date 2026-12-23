// فحص منع تكرار القرار في النقاط المفتوحة (d141). لازم يرفض النسخة اللي من غير فحص ويقبل اللي فيها.
import fs from "node:fs";
const path = process.argv[2] || "app.js";
const src = fs.readFileSync(path, "utf8");
let bad = 0;
const say = (ok, n) => { if (!ok) bad++; console.log((ok ? "PASS " : "FAIL ") + n); };

const S = "// ==== منع تكرار القرار في النقاط المفتوحة (d141) ====";
const E = "// ==== نهاية d141 ====";
const i = src.indexOf(S), j = src.indexOf(E);
if (i < 0 || j < 0) { console.log("FAIL الفحص مش موجود في الكود (نسخة قديمة)"); process.exit(1); }
let F;
try { F = new Function(src.slice(i + S.length, j) + "\nreturn {dedupeOpenPoints,openSim};")(); }
catch (e) { console.log("FAIL الكود مش بيتنفّذ: " + e.message.slice(0, 100)); process.exit(1); }

// الحالة الحقيقية من محضر رويدة: القرار اتكرر في النقاط المفتوحة بصياغة قريبة
const rep = [
  "ملخص تنفيذي",
  "- اجتماع مجلس الإدارة ناقش تركيب الموقع الثاني.",
  "القرارات",
  "- تأجيل تركيب الموقع الثاني لحد ما إذن الحي يوصل",
  "المهام",
  "- ماجد العصيمي: يتابع إذن الحي",
  "النقاط المفتوحة",
  "- تأجيل تركيب الموقع الثاني لحد ما يوصل إذن الحي",
  "- موعد الاجتماع الجاي لسه مش محدد",
].join("\n");
const out = F.dedupeOpenPoints(rep);
say(!/تأجيل تركيب الموقع الثاني/.test(out.split("النقاط المفتوحة")[1] || ""), "القرار المتكرر اتشال من النقاط المفتوحة");
say(/موعد الاجتماع الجاي/.test(out), "النقطة المفتوحة الحقيقية فضلت");
say(/القرارات\n- تأجيل تركيب الموقع الثاني/.test(out), "القرار نفسه فضل في قسم القرارات");

// تقرير مافيهوش تكرار: مايتغيرش
const clean = rep.replace("- تأجيل تركيب الموقع الثاني لحد ما يوصل إذن الحي\n- موعد", "- موعد");
say(F.dedupeOpenPoints(clean) === clean, "تقرير سليم مايتغيرش");

// قسم النقاط كله متكرر: يفضل سطر واضح
const allDup = [
  "القرارات",
  "- اعتماد الميزانية",
  "النقاط المفتوحة",
  "- اعتماد الميزانية",
].join("\n");
say(/مفيش نقاط مفتوحة/.test(F.dedupeOpenPoints(allDup)), "لو كله متكرر بيكتب «مفيش نقاط مفتوحة»");

// التوصيل
const callSite = /if\(mode==="meet"&&!ctl\.signal\.aborted\)\{try\{outF=dedupeOpenPoints\(outF\)\}/.test(src);
say(callSite, "الفحص موصول في مسار وضع الاجتماع");
console.log(bad ? `\n${bad} فحص فشل` : "\nكل الفحوصات نجحت");
process.exit(bad ? 1 : 0);

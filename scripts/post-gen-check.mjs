// فحص قواعد ما بعد التوليد (d141): سبب مخترع في الرسالة · رقم مش في النص في الملخص · شكل الشرح.
import fs from "node:fs";
const path = process.argv[2] || "app.js";
const src = fs.readFileSync(path, "utf8");
let bad = 0;
const say = (ok, n) => { if (!ok) bad++; console.log((ok ? "PASS " : "FAIL ") + n); };

const S = "// ==== فحوصات ما بعد التوليد (d141) ====";
const E = "// ==== نهاية post ====";
const i = src.indexOf(S), j = src.indexOf(E);
if (i < 0 || j < 0) { console.log("FAIL الفحوصات مش موجودة في الكود (نسخة قديمة)"); process.exit(1); }
let F;
try { F = new Function(src.slice(i + S.length, j) + "\nreturn {postMsgFilter,postSumBadNums,postStudyShape};")(); }
catch (e) { console.log("FAIL الكود مش بيتنفّذ: " + e.message.slice(0, 100)); process.exit(1); }

// ١) سبب مخترع: الطلب مافيهوش «الزحمة» → الجملة المسببة تتشال
const req = "ابعت رسالة لمحمد قوله إني هتأخر نص ساعة";
const ans1 = "أهلاً محمد، هتأخر نص ساعة. آسف على التأخير عشان الزحمة.";
const out1 = F.postMsgFilter(ans1, req);
say(!/الزحمة/.test(out1), "سبب مش في الطلب (الزحمة) اتشال");
say(/هتأخر نص ساعة/.test(out1), "الجزء اللي في الطلب فضل");

// ٢) نفس السبب مذكور في الطلب → يفضل
const req2 = "ابعت لمحمد إني هتأخر نص ساعة عشان الزحمة";
say(/الزحمة/.test(F.postMsgFilter(ans1, req2)), "سبب مذكور في الطلب بيفضل");

// ٣) رقم مش في النص الأصلي
const src3 = "الميزانية ١٢٠ ألف، منها ٤٥ ألف رواتب و٥٥ ألف إيجار.";
const bad3 = F.postSumBadNums("الباقي ٣٠ ألف جنيه.", src3);
say(bad3.includes("30"), "رقم مش في النص (٣٠) اتمسك");
const bad4 = F.postSumBadNums("الرواتب ٤٥ ألف والإيجار ٥٥ ألف.", src3);
say(bad4.length === 0, "أرقام موجودة في النص مابتتمسكش");

// ٤) شكل الشرح
const studyOk = "شرح مبسط.\n\nأسئلة التدريب:\n1) سؤال أ\nالجواب: أ\n2) سؤال ب\nالجواب: ب\n3) سؤال ج\nالجواب: ج";
const studyBad = "شرح مبسط.\n\nأسئلة التدريب:\n1) سؤال أ\nالجواب: أ\n2) سؤال ب\nالجواب: ب";
say(F.postStudyShape(studyOk).ok === true, "شرح بـ٣ أسئلة و٣ أجوبة = سليم");
say(F.postStudyShape(studyBad).ok === false, "شرح بـ٢ أسئلة = ناقص");
say(F.postStudyShape("شرح من غير قسم أسئلة").ok === false, "شرح من غير قسم أسئلة = ناقص");

// ٥) التوصيل
say(/postMsgFilter\(outF,uq\)/.test(src), "فلتر الرسالة موصول");
say(/postSumBadNums\(outF,uq\)/.test(src), "فحص أرقام الملخص موصول");
say(/postStudyShape\(outF\)/.test(src), "فحص شكل الشرح موصول");

console.log(bad ? `\n${bad} فحص فشل` : "\nكل الفحوصات نجحت");
process.exit(bad ? 1 : 0);

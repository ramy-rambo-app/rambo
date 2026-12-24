// فحص سطور التوقيعات وقايمة الحاضرين على نص مكتوب حقيقي (محضر رويدة) — من غير تسجيل صوتي.
import fs from "node:fs";
const path = process.argv[2] || "app.js";
const src = fs.readFileSync(path, "utf8");
let bad = 0;
const say = (ok, n) => { if (!ok) bad++; console.log((ok ? "PASS " : "FAIL ") + n); };

const S = "// ==== فحوصات نص الاجتماع على نص مكتوب (d141) ====", E = "// ==== نهاية نص الاجتماع ====";
const i = src.indexOf(S), j = src.indexOf(E);
if (i < 0 || j < 0) { console.log("FAIL الكود مش موجود (نسخة قديمة)"); process.exit(1); }
const start = src.indexOf("\n", i) + 1;
let F;
try { F = new Function(src.slice(start, j) + "\nreturn {meetDropSigLines,meetAttendees,meetSigLine};")(); }
catch (e) { console.log("FAIL مش بيتنفّذ: " + e.message.slice(0, 120)); process.exit(1); }

// النص الحقيقي من محضر رويدة (نفس الملف المستخدم في حالة الانحدار)
const md = fs.readFileSync("scripts/meet-real-rofaida.md", "utf8");
const m = md.match(/```\n([\s\S]*?)```/);
const realText = m ? m[1] : "";
say(realText.length > 500, "نص المحضر الحقيقي مقروء (" + realText.length + " حرف)");

const names = F.meetAttendees(realText);
console.log("الأسماء المستخرجة (" + names.length + "): " + names.join(" · "));
say(names.length === 9, "قايمة الحاضرين: ٩ أسماء");
for (const n of ["موضي بنت خالد", "فاطمة آل همالن", "وسام كردي", "ندى الحارثي", "ماجد العصيمي"]) {
  say(names.some(x => x.includes(n.split(" ")[0]) && x.includes(n.split(" ").slice(-1)[0])), "اسم موجود: " + n);
}

// سطور التوقيعات مش مهام
const tasks = "- إعداد: ندى الحارثي\n- اعتماد: ماجد العصيمي\n- ماجد العصيمي: يتابع إذن الحي";
const out = F.meetDropSigLines(tasks);
say(!/إعداد:/.test(out) && !/اعتماد:/.test(out), "سطور التوقيعات اتشالت");
say(/يتابع إذن الحي/.test(out), "المهمة الحقيقية فضلت");
say(F.meetSigLine("  - مراجعة: أحمد العنزي") === true, "سطر مراجعة بيتمسك كتوقيع");

console.log(bad ? `\n${bad} فحص فشل` : "\nكل الفحوصات نجحت");
process.exit(bad ? 1 : 0);

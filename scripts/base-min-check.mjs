// فحص نسخة BASE المختصرة: كل قواعد الخطر لازم تفضل، والوضعين بس هما اللي بيستخدموها.
import fs from "node:fs";
const path = process.argv[2] || "app.js";
const src = fs.readFileSync(path, "utf8");
let bad = 0;
const say = (ok, n) => { if (!ok) bad++; console.log((ok ? "PASS " : "FAIL ") + n); };

const grab = (name) => {
  const m = src.match(new RegExp("const " + name + "\\s*=\\s*`([\\s\\S]*?)`;"));
  return m ? m[1] : "";
};
const BASE = grab("BASE"), MIN = grab("BASE_MIN");
say(!!BASE, "BASE موجود");
say(!!MIN, "BASE_MIN موجود");
if (!MIN) { console.log("\nالنسخة المختصرة مش موجودة"); process.exit(1); }

const rules = [
  ["الأرقام القانونية", /قاعدة الأرقام القانونية/],
  ["قاعدة المصادر", /قائمة "المصادر"|قائمة «المصادر»|بتاعة المصادر|المصادر من نتايج البحث/],
  ["سؤال التفصيلة الناقصة", /لو الطلب ناقص تفصيلة أساسية/],
  ["ممنوع الحجز والدفع", /مابيحجزش ومابيدفعش|مفيش أي وسيلة حجز أو دفع/],
  ["منع الإضافة", /منع الإضافة/],
  ["اللغة والإملاء", /إملاء سليم/],
  ["ضمير المخاطب", /«إنت»|قول «إنت»/],
  ["ممنوع ادّعاء عدم المعرفة", /ممنوع تمامًا تبدأ أي رد/],
];
for (const [name, re] of rules) say(re.test(MIN), "القاعدة موجودة في المختصر: " + name);

say(/chat:\{n:"شات",p:BASE_MIN\}/.test(src) && /anim:\{n:"صورة متحركة",p:BASE_MIN\}/.test(src), "الشات والصورة المتحركة بيستخدموا المختصر");
const others = ["meet", "rev", "plan", "study", "msg", "sum"];
say(others.every(m => new RegExp(m + ":\\{n:\"[^\"]+\",p:BASE").test(src)), "باقي الأوضاع لسه على BASE الكامل");

const tok = s => Math.round(s.length / 3.2); // تقدير محافظ: ~٣.٢ حرف/توكن للعربي
console.log("\nالطول: BASE " + BASE.length + " حرف (≈" + tok(BASE) + " توكن) · BASE_MIN " + MIN.length + " حرف (≈" + tok(MIN) + " توكن)");
console.log("التوفير لكل نداء: " + (BASE.length - MIN.length) + " حرف (≈" + (tok(BASE) - tok(MIN)) + " توكن، " + Math.round(100 * (BASE.length - MIN.length) / BASE.length) + "%)");
console.log(bad ? `\n${bad} فحص فشل` : "\nكل الفحوصات نجحت");
process.exit(bad ? 1 : 0);

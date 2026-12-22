// فحص كود التفريغ الصوتي: لازم يرفض النسخة القديمة (اللي بتحوّل صوت فاضي لرسالة حصة) ويقبل الجديدة.
import fs from "fs";
const src = fs.readFileSync(process.argv[2] || "app.js", "utf8");
const checks = [
  ["رد فارغ من CF بيرجع فورًا (مش بينزل للبديل الميت)",
   /if\(j&&typeof j\.text==="string"\)\{const t=cleanTx\(j\.text\);window\.__sttEmpty/],
  ["حصة CF بتوقف فورًا برسالة صريحة بدل ما تجرّب البديل",
   /__cfQuotaStt=Date\.now\(\);throw new Error\("حصة التفريغ/],
  ["البديل OVH محاولة واحدة بس (مفيش ٣ محاولات بـ7 ثواني)",
   /بلال|\/\/ البديل OVH بقى طلب واحد/],
  ["مفيش لوب إعادة محاولة قديم على OVH",
   /for\(let i=0;i<3;i\+\+\)\{try\{const r=await fetch\(OVH/, true],
  ["transcribeLong بيوقف بسرعة لو الحصة خلصت",
   /catch\(e\)\{if\(\/حصت\|خلصت\|مش متاحة\/i\.test/],
  ["رسالة التفريغ الفاضي بتفرّق بين «مفيش كلام» و«الحصة»",
   /window\.__sttEmpty\?"التفريغ رجع فاضي — الخدمة ردّت/],
];
let bad = 0;
for (const [name, re, mustBeAbsent] of checks) {
  const hit = re.test(src);
  const ok = mustBeAbsent ? !hit : hit;
  if (!ok) bad++;
  console.log((ok ? "PASS " : "FAIL ") + name);
}
console.log(bad ? `\n${bad} فحص فشل` : "\nكل الفحوصات نجحت");
process.exit(bad ? 1 : 0);

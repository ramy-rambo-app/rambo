// فحص d191: حالة الحصة في /stats — قراءة بس، صفر نداء موديل.
// القاعدة: السؤال «الحصة خلصت الساعة كام؟» لازم يتجاوب برقم مقيس، مش بتخمين.
// الفحص بيقرا worker.js نفسه (مش نص مخزّن) عشان ما يعدّيش على منطق قديم.
import fs from "node:fs";
const w = fs.readFileSync("worker.js", "utf8");
let bad = 0;
const say = (ok, n) => { if (!ok) bad++; console.log((ok ? "PASS " : "FAIL ") + n); };

// ١) الدالة موجودة وبتكتب في KV بس (ممنوع أي نداء موديل جواها)
const m = w.match(/async function markQuota\(env, route\) \{[\s\S]*?\n\}/);
say(!!m, "markQuota موجودة");
if (m) {
  say(/PUSH\.put\("quota:last"/.test(m[0]), "بتسجّل في KV بمفتاح quota:last");
  say(!/AI\.run|fetch\(/.test(m[0]), "مفيش أي نداء موديل أو شبكة جوه markQuota");
}

// ٢) كل مسار بيرجع 429 حصة لازم يعلّم الأول (chat و stt)
for (const route of ["chat", "stt"]) {
  const re = new RegExp('if \\(aiQuota\\(e\\)\\) \\{ await markQuota\\(env, "' + route + '"\\);');
  say(re.test(w), `مسار ${route}: بيعلّم الحصة قبل ما يرجّع 429`);
}
const bare = (w.match(/if \(aiQuota\(e\)\) return json/g) || []).length;
say(bare === 0, "مفيش مسار بيرجّع 429 من غير تعليم (المتبقي: " + bare + ")");

// ٣) /stats بيقرا الحالة وبيقول هل خلصت النهاردة
say(/PUSH\.get\("quota:last"/.test(w), "/stats بيقرا quota:last");
say(/hit_today: qd === d/.test(w), "/stats بيرجّع hit_today محسوب على يوم القاهرة");
say(/out\.quota = \{ hit_today: false/.test(w), "لو مفيش تسجيل بيرجّع hit_today:false صريحة");

// ٤) مفيش نداء موديل في /stats (الحالة تتقرا من غير حصة)
const statsBlock = w.slice(w.indexOf('if (url.pathname === "/stats"'), w.indexOf('if (req.method !== "POST")'));
say(statsBlock.length > 0, "بلوك /stats موجود");
say(!/AI\.run/.test(statsBlock), "/stats فيه صفر نداء موديل");

console.log(bad ? `\n${bad} فحص فشل` : "\nكل الفحوصات نجحت");
process.exit(bad ? 1 : 0);

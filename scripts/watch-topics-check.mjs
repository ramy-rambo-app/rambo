// فحص توافق مواضيع المتابعة بين السكربت (اللي بيجيب) والتطبيق (اللي بيقرا).
// أي موضوع في واحد ومش في التاني = خبر بيتجاب ومحدش بيقراه، أو موضوع التطبيق مستني ملف مش موجود.
import fs from "node:fs";
const w = fs.readFileSync("scripts/watch.mjs", "utf8");
const a = fs.readFileSync("app.js", "utf8");
let bad = 0;
const say = (ok, n) => { if (!ok) bad++; console.log((ok ? "PASS " : "FAIL ") + n); };

const scriptIds = [...w.matchAll(/id:\s*'([a-z0-9-]+)'/g)].map(m => m[1]);
const appIds = [...a.matchAll(/id:"([a-z0-9-]+)",label:/g)].map(m => m[1]);
console.log("مواضيع السكربت: " + (scriptIds.join(", ") || "مفيش"));
console.log("مواضيع التطبيق: " + (appIds.join(", ") || "مفيش"));

say(scriptIds.length > 0 && appIds.length > 0, "المواضيع موجودة في الاتنين");
for (const id of scriptIds) say(appIds.includes(id), "التطبيق بيقرا الموضوع: " + id);
for (const id of appIds) say(scriptIds.includes(id), "السكربت بيجيب الموضوع: " + id);

// كل موضوع لازم عنده وصف و٣ استعلامات على الأقل، وإلا هيرجع صفر أخبار ويبان كأنه عطل
const blocks = [...w.matchAll(/id:\s*'([a-z0-9-]+)'[\s\S]*?queries:\s*\[([\s\S]*?)\]/g)];
for (const [, id, qs] of blocks) {
  const n = (qs.match(/'/g) || []).length / 2;
  say(n >= 3, `الموضوع ${id} عنده ${n} استعلام (المطلوب ٣ على الأقل)`);
}
console.log(bad ? `\n${bad} فحص فشل` : "\nكل الفحوصات نجحت");
process.exit(bad ? 1 : 0);

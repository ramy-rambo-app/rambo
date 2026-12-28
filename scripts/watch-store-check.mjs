// فحص مخزن الأخبار (d150): رامبو بيقرا من الملف، بيوري آخر تحديث، ولو الملف فاضي بيقول «مفيش أخبار» بدل الشبكة.
import fs from "node:fs";
const path = process.argv[2] || "app.js";
const src = fs.readFileSync(path, "utf8");
let bad = 0;
const say = (ok, n) => { if (!ok) bad++; console.log((ok ? "PASS " : "FAIL ") + n); };

const S = "// ==== مخزن الأخبار", E = "// ==== نهاية d150 ====";
const i = src.indexOf(S), j = src.indexOf(E);
if (i < 0 || j < 0) { console.log("FAIL الكود مش موجود (نسخة قديمة)"); process.exit(1); }

// دوال مساعدة من التطبيق نفسه
const helpers = src.slice(src.indexOf("function watchDate("), i);
const start = src.indexOf("\n", i) + 1;
const block = helpers + src.slice(start, j);
let F;
try { F = new Function(block + "\nreturn {watchDigestOf,watchFreshOf};")(); }
catch (e) { console.log("FAIL مش بيتنفّذ: " + e.message.slice(0, 120)); process.exit(1); }

const w = { id: "beit-elwatan", label: "بيت الوطن بالقاهرة الجديدة" };
const now = new Date().toISOString();

// ١) ملف فيه أخبار + وقت فحص حديث
const full = { topic: "beit-elwatan", checkedAt: now, totalCount: 1, items: [{ t: "خبر عن بيت الوطن", src: "بوابة الوفد", u: "https://www.alwafd.news/1", date: "2026-12-20" }] };
const d1 = F.watchDigestOf(full, w);
say(/آخر فحص:/.test(d1.digest) && /\d{1,2}:\d{2}/.test(d1.digest), "الملف فيه أخبار → بيعرض «آخر فحص» بالساعة (d176)");
say(/خبر عن بيت الوطن/.test(d1.digest), "الخبر نفسه ظاهر");
say(d1.empty === false && d1.res.length === 1, "بيرجّع نتيجة (مش null) فيها الخبر");

// ٢) ملف فاضي (مفيش أخبار) — لازم يقول مفيش أخبار وميورجّعش null
const empty = { topic: "beit-elwatan", checkedAt: now, totalCount: 0, items: [] };
const d2 = F.watchDigestOf(empty, w);
say(d2.empty === true && /مفيش أخبار/.test(d2.digest), "الملف فاضي → «مفيش أخبار»");
say(/آخر فحص:/.test(d2.digest), "الملف فاضي برضه بيعرض آخر فحص");

// ٣) فحص قديم (٥٠ ساعة) → «الأخبار متأخرة» (العتبة ٣ ساعات من d176)
const old = new Date(Date.now() - 50 * 3600 * 1000).toISOString();
const d3 = F.watchDigestOf({ ...full, checkedAt: old }, w);
say(d3.stale === true && /الأخبار متأخرة/.test(d3.digest), "فحص قديم → «الأخبار متأخرة»");
const d4 = F.watchDigestOf({ ...full, checkedAt: new Date(Date.now() - 3600 * 1000).toISOString() }, w);
say(d4.stale === false && !/الأخبار متأخرة/.test(d4.digest), "فحص من ساعة → مش متأخر (العتبة ٣ ساعات)");

// ٤) التوصيل: watchFirst بيرجّع النتيجة حتى لو مفيش أخبار (مافيش fallback للشبكة)
const fnBody = src.slice(src.indexOf("async function watchFirst(q){"), src.indexOf("// ---------- send"));
say(/watchDigestOf\(j,w\)/.test(fnBody), "watchFirst بيستخدم watchDigestOf");
say(!/if\(!items\.length\)continue/.test(fnBody), "مفيش شرط «لو مفيش أخبار كمّل للشبكة»");

// ٥) d152: في محادثة فيها تسجيل، سؤال أخبار من مواضيع المتابعة بيتجاوب من المخزن قبل الرفض
const privBranch = src.slice(src.indexOf('cur().priv){'), src.indexOf('else if(mode==="web"&&uq&&!opts.noWeb&&!cur().priv)'));
say(/isNews\(uq\)\) _wf=await watchFirst\(uq\)/.test(privBranch), "d152: بيروح للمخزن الأول في محادثة التسجيل");
say(/_wf\.fromWatch&&_wf\.digest/.test(privBranch), "d152: بيجاوب من المخزن من غير موديل");
say(/const pv="المحادثة دي فيها تسجيل صوتي خاص/.test(privBranch), "d152: الرفض لسه موجود لما مفيش مخزن");

console.log(bad ? `\n${bad} فحص فشل` : "\nكل الفحوصات نجحت");
process.exit(bad ? 1 : 0);

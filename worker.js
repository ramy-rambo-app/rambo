const VER = "4.21";
const ALLOW = ["https://ramy-rambo-app.github.io", "http://localhost", "null"];
const TEXT_MODELS = {
  fast: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  strong: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  think: "@cf/openai/gpt-oss-120b",
  qwen: "@cf/qwen/qwen3-30b-a3b-fp8"
};
/* مفتاح التطبيق: مسارات Workers AI بتاعة رامبو بقت محتاجة هيدر x-rambo-key.
   المفتاح بيتبعت من app.js، فمكانه العلني معروف — الفايدة إن أي ماسح/بوت بيلاقي 401 بدل ما يحرق الحصة. */
function keyOK(req, env) {
  const need = String((env && env.RAMBO_KEY) || "");
  if (!need) return true; /* السر لسه مش متظبط: اسمح — وبعد ما يتظبط كل حاجة بتتقفل */
  const got = String(req.headers.get("x-rambo-key") || "");
  return got === need;
}
/* d174: حد ١٠ طلبات/دقيقة لكل IP على مسارات Workers AI.
   KV لوحده مش كفاية: كلاود فلير بتسمح بكتابة واحدة في الثانية لنفس المفتاح، فالرشقات بتعدّي.
   فبنعدّ في ذاكرة الـisolate الأول (فوري وبيقطع الرشقة)، والـKV طبقة تانية عبر الـisolates. */
const RL_MEM = new Map();
async function rateOK(env, req, route) {
  const ip = req.headers.get("cf-connecting-ip") || "x";
  const win = Math.floor(Date.now() / 60000);
  const mk = route + "|" + ip + "|" + win;
  const m = RL_MEM.get(mk) || 0;
  if (m >= 10) return { n: m, src: "mem" };
  if (RL_MEM.size > 2000) RL_MEM.clear();
  RL_MEM.set(mk, m + 1);
  try {
    if (env && env.PUSH) {
      const key = "rl:" + route + ":" + ip + ":" + win;
      const n = Number(await env.PUSH.get(key)) || 0;
      if (n >= 10) return { n: n, src: "kv" };
      await env.PUSH.put(key, String(n + 1), { expirationTtl: 120 });
    }
  } catch (e) {}
  return true;
}
function cors(req, extra) {
  const o = req.headers.get("Origin") || "";
  const ok = ALLOW.some(a => o === a || o.startsWith(a + ":"));
  return Object.assign({
    "Access-Control-Allow-Origin": ok ? o : "https://ramy-rambo-app.github.io",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "content-type, x-rambo-key",
    "Vary": "Origin"
  }, extra || {});
}
function json(req, obj, status) {
  return new Response(JSON.stringify(obj), { status: status || 200, headers: cors(req, { "content-type": "application/json" }) });
}
function b64ToBytes(b64) { const bin = atob(b64); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
/* ---------- إشعارات Web Push ----------
   مجاني بالكامل: مفاتيح VAPID بتتولد على السيرفر أول مرة وتتخزن في KV،
   والتشفير (RFC 8291 / aes128gcm) بيتعمل هنا بـWebCrypto من غير أي مكتبة. */
const B64U = {
  enc(buf) {
    const b = new Uint8Array(buf);
    let s = "";
    for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  },
  dec(str) {
    const p = String(str).replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(p + "=".repeat((4 - (p.length % 4)) % 4));
    const u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return u;
  }
};
async function sha256hex(s) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d)).map(b => b.toString(16).padStart(2, "0")).join("");
}
async function hkdfBits(ikm, salt, info, len) {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, k, len * 8);
  return new Uint8Array(bits);
}
async function vapidKeys(env) {
  const cur = await env.PUSH.get("vapid", "json");
  if (cur && cur.d && cur.x && cur.y && cur.pub) return cur;
  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const jwk = await crypto.subtle.exportKey("jwk", kp.privateKey);
  const raw = await crypto.subtle.exportKey("raw", kp.publicKey);
  const rec = { d: jwk.d, x: jwk.x, y: jwk.y, pub: B64U.enc(raw), sub: "mailto:ramy.1986.2030@gmail.com" };
  await env.PUSH.put("vapid", JSON.stringify(rec));
  return rec;
}
async function vapidAuth(keys, endpoint) {
  const header = B64U.enc(new TextEncoder().encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const aud = new URL(endpoint).origin;
  const payload = B64U.enc(new TextEncoder().encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 43200, sub: keys.sub })));
  const priv = await crypto.subtle.importKey("jwk", { kty: "EC", crv: "P-256", d: keys.d, x: keys.x, y: keys.y, ext: true }, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, priv, new TextEncoder().encode(header + "." + payload));
  return "vapid t=" + header + "." + payload + "." + B64U.enc(sig) + ", k=" + keys.pub;
}
async function encryptPush(sub, payloadObj) {
  const uaPub = B64U.dec(sub.keys.p256dh);
  const auth = B64U.dec(sub.keys.auth);
  const eph = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", eph.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, eph.privateKey, 256));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const info1 = new Uint8Array([...new TextEncoder().encode("WebPush: info\u0000"), ...uaPub, ...asPub]);
  const prk = await hkdfBits(shared, auth, info1, 32);
  const cek = await hkdfBits(prk, salt, new TextEncoder().encode("Content-Encoding: aes128gcm\u0000"), 16);
  const nonce = await hkdfBits(prk, salt, new TextEncoder().encode("Content-Encoding: nonce\u0000"), 12);
  const pt = new Uint8Array([...new TextEncoder().encode(JSON.stringify(payloadObj)), 2]);
  const ck = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce, tagLength: 128 }, ck, pt));
  const rs = new Uint8Array(4);
  new DataView(rs.buffer).setUint32(0, 4096);
  const out = new Uint8Array(16 + 4 + 1 + asPub.length + ct.length);
  out.set(salt, 0); out.set(rs, 16); out[20] = asPub.length; out.set(asPub, 21); out.set(ct, 21 + asPub.length);
  return out;
}
async function pushSend(env, sub, payload) {
  const keys = await vapidKeys(env);
  const body = await encryptPush(sub, payload);
  const res = await fetch(sub.endpoint, {
    method: "POST",
    headers: {
      "content-type": "application/octet-stream",
      "content-encoding": "aes128gcm",
      "ttl": "600",
      "authorization": await vapidAuth(keys, sub.endpoint)
    },
    body
  });
  return res.status;
}


/* ---------- عدّاد استهلاك ----------
   بيعرفنا كل مسار اتنده كام مرة وإمتى، عشان نعرف مين بياكل حصة كلاودفلير.
   كتابة واحدة على KV لكل نداء، ومفتاح واحد في اليوم، وبينتهي بعد ١٤ يوم. */
const COUNT_ROUTES = ["chat", "vision", "stt", "laws", "search", "image", "fetch", "push"];
function statRoute(pathname) {
  const p = String(pathname || "");
  if (p.indexOf("/push/") === 0) return "push";
  const k = p.replace(/^\//, "").split("/")[0];
  return COUNT_ROUTES.indexOf(k) >= 0 ? k : "";
}
async function bump(env, route, add) {
  try {
    if (!env.PUSH || !route) return;
    const now = new Date(Date.now() + 2 * 3600 * 1000); // القاهرة UTC+2
    const day = now.toISOString().slice(0, 10);
    const hour = String(now.getUTCHours());
    const key = "stat:" + day + ":" + route;
    let cur = null;
    try { cur = await env.PUSH.get(key, "json"); } catch (e) { cur = null; }
    if (!cur || typeof cur !== "object") cur = { n: 0, cin: 0, cout: 0, hours: {} };
    cur.n = (Number(cur.n) || 0) + 1;
    if (add) { cur.cin = (Number(cur.cin) || 0) + (Number(add.in) || 0); cur.cout = (Number(cur.cout) || 0) + (Number(add.out) || 0); }
    cur.hours[hour] = (Number(cur.hours[hour]) || 0) + 1;
    const raw = JSON.stringify(cur);
    if (raw.length > 6000) return;
    await env.PUSH.put(key, raw, { expirationTtl: 1209600 });
  } catch (e) {}
}

function aiQuota(e) { const m = String((e && e.message) || e || ""); return /neuron|allocation|quota|4006|capacity/i.test(m); }
/* d191: آخر مرة الحصة المجانية خلصت — بنسجلها في KV وقت الحدوث، و/stats بيقراها من غير أي نداء موديل.
   الفايدة: السؤال «الحصة خلصت الساعة كام؟» بيتجاوب برقم مقيس، مش بتخمين. */
async function markQuota(env, route) {
  try { if (env && env.PUSH) await env.PUSH.put("quota:last", JSON.stringify({ at: new Date().toISOString(), route: String(route || "") })); } catch (e) {}
}


/* ---------- RSS: قراءة feeds من السيرفر مباشرة (مش عبر Jina) ---------- */

// تواريخ الـfeeds المصرية مكتوبة بالعربي: «الإثنين، 21 ديسمبر 2026 04:00 ص»
export function arDateToIso(s) {
  const t = String(s || "").replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660)).replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06F0));
  const months = { "يناير": 1, "فبراير": 2, "مارس": 3, "ابريل": 4, "أبريل": 4, "مايو": 5, "يونيو": 6, "يونيه": 6, "يوليو": 7, "يوليه": 7, "اغسطس": 8, "أغسطس": 8, "سبتمبر": 9, "اكتوبر": 10, "أكتوبر": 10, "نوفمبر": 11, "ديسمبر": 12 };
  const m = t.match(/(\d{1,2})\s+([\u0621-\u064A]{3,10})\s+(\d{4})/);
  if (!m) return "";
  const day = Number(m[1]), mon = months[m[2]], yr = Number(m[3]);
  if (!mon || day < 1 || day > 31) return "";
  return yr + "-" + String(mon).padStart(2, "0") + "-" + String(day).padStart(2, "0");
}

export function parseFeedXml(xml, srcName) {
  const out = [];
  const text = String(xml || "");
  const blocks = text.split(/<item[\s>]/i).slice(1);
  const pick = (b, tag) => {
    const m = b.match(new RegExp("<" + tag + "[^>]*>([\\s\\S]*?)<\\/" + tag + ">", "i"));
    if (!m) return "";
    let v = m[1];
    const cd = v.match(/<!\[CDATA\[([\s\S]*?)\]\]>/);
    if (cd) v = cd[1];
    return String(v).replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ").trim();
  };
  for (const b of blocks) {
    const t = pick(b, "title");
    const u = pick(b, "link");
    const d = pick(b, "pubDate");
    const s2 = pick(b, "source") || srcName || "";
    if (!t || !/^https?:\/\//i.test(u)) continue;
    let date = "";
    try { const dt = new Date(d); if (!isNaN(dt)) date = dt.toISOString().slice(0, 10); } catch (e) {}
    if (!date) date = arDateToIso(d);
    out.push({ t: t.slice(0, 220), u: u, date: date, src: String(s2 || srcName || "").slice(0, 40) });
    if (out.length >= 40) break;
  }
  return out;
}

async function fetchFeed(url, ms) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms || 6000);
  const started = Date.now();
  try {
    const r = await fetch(url, {
      redirect: "follow", signal: c.signal,
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; RamboFeed/1.0; +https://ramy-rambo-app.github.io/rambo/)",
        "accept": "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.5"
      }
    });
    const body = r.ok ? (await r.text()).slice(0, 300000) : "";
    return { status: r.status, ok: r.ok, body: body, ms: Date.now() - started, final: r.url };
  } catch (e) {
    return { status: 0, ok: false, body: "", ms: Date.now() - started, err: String((e && e.message) || e).slice(0, 80) };
  } finally { clearTimeout(t); }
}

/* d180: مجدول جيت‌هَب بيوقّع مواعيد الـwatch (اتقاس ٣ مرات: ٢٣٣ · ٤٠٩ · ١٨٣+ دقيقة فاضية).
   كلاود فلير cron بيشتغل في ميعاده، فبيدفع الـworkflow يدوي (workflow_dispatch) — نفس اللوجيك اللي في الريبو،
   مش نسخة تانية منه. محتاج سر GH_TOKEN (صلاحية Actions: write على المستودع) — من غيره بيرجع {ok:false} ومش بيكسر حاجة. */
async function dispatchWatch(env) {
  const tok = String((env && env.GH_TOKEN) || "");
  if (!tok) return { ok: false, err: "no_gh_token" };
  try {
    const r = await fetch("https://api.github.com/repos/ramy-rambo-app/rambo/actions/workflows/watch.yml/dispatches", {
      method: "POST",
      headers: { authorization: "Bearer " + tok, accept: "application/vnd.github+json", "content-type": "application/json", "user-agent": "rambo-cron" },
      body: JSON.stringify({ ref: "main" })
    });
    return { ok: r.status === 204, status: r.status };
  } catch (e) { return { ok: false, err: String((e && e.message) || e).slice(0, 80) }; }
}


/* ==== d185: النبضة جوه الـWorker نفسه — صفر اعتماد على GitHub Actions ====
   السبب: جدولة GitHub `schedule` مش موثوقة (توثيقهم نفسه بيقول التشغيلات ممكن تترمي)،
   والرقم قبل التغيير كان ٣٩ تشغيل من ٩٦ متوقع في ٤٨ ساعة = ٤١٪، وبعدها ٠ من ٨.
   دلوقتي الفحص بيحصل هنا كل نص ساعة (موضوع واحد كل دورة بالتناوب)، والنتيجة في KV،
   والواجهة بتقرا من `/watch/health` و`/watch/topic`. */
const W_TOPICS = [
  { id: "beit-elwatan", label: "بيت الوطن بالقاهرة الجديدة", match: /بيت\s*(?:ال)?وطن/, place: true,
    themes: [/مرافق/, /تسليم/, /تخصيص/, /اعتماد/, /اشتراط/, /اسعار|أسعار/, /كهرباء/, /مياه/, /صرف/, /طرق/, /تقنين/],
    queries: ['"بيت الوطن" التجمع الرابع', '"بيت الوطن" مرافق', 'بيت الوطن القاهرة الجديدة تخصيص'] },
  { id: "parliament-eg", label: "مجلس النواب المصري",
    match: /مجلس\s*النواب|مشروع\s*قانون|جلسه\s*النواب/,
    drop: /مجلس\s*النواب\s*(ال)?(لبناني|العراقي|الكويتي|السعودي)/,
    themes: [/قانون/, /لجنه/, /جلسه/, /موازنه|ميزانيه/, /اسكان|عقار/, /تعليم|صحه/],
    entity: /لجنه|لجان|نائب|نواب|وزاره|وزير|قانون|اقتراح|استجواب|قرار جمهوري|مشروع قانون/,
    queries: ['"مجلس النواب" مصر', '"مجلس النواب" مشروع قانون', '"مجلس النواب" لجنة'] },
  { id: "gold-dollar-eg", label: "أسعار الذهب والدولار في مصر",
    match: /ذهب|دهب|دولار|عيار/,
    drop: /السعودي|السعوديه|الاماراتي|الامارات|الاماراتيه|الكويتي|الكويت|قطر|الاردن|الاردني|البحرين|عمان|العراق|المغرب|تونس|الجزائر/,
    themes: [/ذهب|دهب/, /دولار/, /جنيه|تعويم/, /عيار/, /بورصه/],
    queries: ['سعر الذهب اليوم في مصر', 'سعر الدولار اليوم مقابل الجنيه المصري', 'اسعار الذهب عيار 21 اليوم'] },
  { id: "realestate-eg", label: "العقارات والإيجارات في مصر",
    match: /عقار|عقارات|شقق|ايجار|الاسكان|تمليك|متر\s*مربع/,
    drop: /السعودي|الاماراتي|الكويتي|دبي|الرياض/,
    places: /بيت\s*(?:ال)?وطن|التجمع|مدينه?\s*نصر|الغربيه|العاصمه\s*الاداريه|العين\s*السخنه/,
    /* d188: لو مفيش مكان بالاسم، الخبر سوق مصري عام (أسعار/إيجار في مصر) — يتفضل بأولوية أقل
       بدل ما يترمي. شرط Main: لو الفلتر طلّع صفر، يتوسّع مش يتشال. */
    general: /في\s*مصر|المصري|سوق\s*العقارات|سوق\s*الاسكان/,
    themes: [/ايجار/, /اسعار|أسعار/, /الاسكان/, /شقق/, /اراضي/, /قانون/],
    queries: ['اسعار العقارات في مصر اليوم', 'ايجار الشقق في مصر', 'الاسكان مصر وحدات'] }
];
const W_DAYS = 21;
const W_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";
function wNorm(s) {
  return String(s || "").toLowerCase().replace(/[إأآا]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/[ًٌٍَُِّْـ]/g, "").replace(/[^\w\u0600-\u06FF]+/g, " ").trim();
}
function wKey(s) { return wNorm(s).slice(0, 60); }
/* فلتر المكان: خبر «بيت الوطن» من غير مكان محدد بيترمي (d186) */
function wPlace(title, summary) {
  const text = wNorm(String(title || "") + " " + String(summary || ""));
  if (!/بيت\s*(?:ال)?وطن/.test(text) || /التجمع\s*(?:الثالث|التالت|3|٣)(?=\s|$)/.test(text)) return 0;
  const elsewhere = /حدائق\s*العاصمه?|العاشر\s*من\s*رمضان|مدينه?\s*بدر/;
  if (elsewhere.test(wNorm(title)) || (elsewhere.test(text) && !/القاهره\s*الجديده|التجمع\s*الرابع/.test(text))) return 0;
  if (/(?:حرف|قسم|منطقه|قطاع)\s*g(?=\s|$)/i.test(text)) return 4;
  if (/الحي\s*(?:الثالث|التالت|3|٣)(?=\s|$)/.test(text)) return 3;
  if (/التجمع\s*(?:الرابع|4|٤)(?=\s|$)/.test(text)) return 2;
  return /القاهره\s*الجديده/.test(text) ? 1 : 0;
}
function wTheme(topic, text) {
  const n = wNorm(text);
  const hit = (topic.themes || []).find((re) => re.test(n));
  return hit ? hit.source : null;
}
function wStrip(s) {
  return String(s || "").replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
}
function wItems(xml) {
  const out = [];
  for (const m of String(xml).matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const b = m[1];
    const t = wStrip((b.match(/<title>([\s\S]*?)<\/title>/) || [])[1]);
    let u = wStrip((b.match(/<link>([\s\S]*?)<\/link>/) || [])[1]);
    const p = wStrip((b.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1]);
    const src = wStrip((b.match(/<source[^>]*>([\s\S]*?)<\/source>/) || [])[1]);
    const d = wStrip((b.match(/<description>([\s\S]*?)<\/description>/) || [])[1]).slice(0, 300);
    const ts = p ? Date.parse(p) : NaN;
    if (!t || !u) continue;
    out.push({ t, u, src, s: d, ts: Number.isFinite(ts) ? ts : null });
  }
  return out;
}
async function wFeed(q) {
  const url = "https://news.google.com/rss/search?q=" + encodeURIComponent(q) + "&hl=ar&gl=EG&ceid=EG:ar";
  const r = await fetch(url, { headers: { "user-agent": W_UA } });
  if (!r.ok) return [];
  return wItems(await r.text());
}
/* المصدر لازم يجاوب فعلًا — لينك مش متأكد منه مش بيتعرض للمستخدم */
async function wResolve(u) {
  try {
    const r = await fetch(u, { redirect: "follow", headers: { "user-agent": W_UA, "accept-language": "ar,en;q=0.8" }, signal: AbortSignal.timeout(12000) });
    if (!r.ok) return null;
    const b = await r.text();
    if (b.length < 500) return null;
    return r.url || u;
  } catch (e) { return null; }
}
async function wTopic(env, topic, now) {
  let prev = null;
  try { if (env.PUSH) prev = await env.PUSH.get("watch:topic:" + topic.id, "json"); } catch (e) {}
  if (!prev) {
    try {
      const r = await fetch("https://ramy-rambo-app.github.io/rambo/data/watch-" + topic.id + ".json", { cache: "no-store" });
      if (r.ok) prev = await r.json();
    } catch (e) {}
  }
  const items = (prev && Array.isArray(prev.items)) ? prev.items.slice() : [];
  const seen = new Set(items.map(x => x.k));
  let scanned = 0, filteredOut = 0, kept = 0, added = 0, grouped = 0;
  for (const q of topic.queries) {
    let found = [];
    try { found = await wFeed(q); } catch (e) { continue; }
    for (const it of found) {
      const hay = wNorm(it.t + " " + (it.s || ""));
      if (topic.match && !topic.match.test(hay)) continue;
      if (topic.drop && topic.drop.test(wNorm(it.t))) continue;
      if (it.ts && now - it.ts > W_DAYS * 86400000) continue;
      const k = wKey(it.t);
      if (!k || seen.has(k)) continue;
      scanned++;
      /* فلتر المكان */
      let pri = 2;
      if (topic.place) { pri = wPlace(it.t, it.s); if (!pri) { filteredOut++; continue; } }
      /* فلتر الأماكن بالاسم (العقارات) — ومكانش؟ يبقى سوق مصري عام بأولوية أقل */
      if (topic.places) {
        const h2 = wNorm(it.t + " " + (it.s || ""));
        if (topic.places.test(h2)) pri = 2;
        else if (topic.general && topic.general.test(h2)) pri = 1;
        else { filteredOut++; continue; }
      }
      /* فلتر الجهات (البرلمان): لازم يكون فيه لجنة أو نائب أو وزارة أو قانون أو اقتراح أو استجواب */
      if (topic.entity && !topic.entity.test(wNorm(it.t + " " + (it.s || "")))) { filteredOut++; continue; }
      /* فلتر الثيمات */
      const th = wTheme(topic, it.t + " " + (it.s || ""));
      if (topic.themes && !th) { filteredOut++; continue; }
      /* نفس الخبر من موقع تاني = بند واحد بمصدر بديل، مش سطر جديد */
      const date = it.ts ? new Date(it.ts).toISOString().slice(0, 10) : "";
      const gk = date + "|" + th;
      const same = items.find(x => x.date === date && (x.themeKey || "") === gk);
      if (same) {
        const dup = (same.also || []).some(z => z.u === it.u) || same.u === it.u;
        if (!dup && (same.also || []).length < 4) {
          let h = ""; try { h = new URL(it.u).hostname.replace(/^www\./, ""); } catch (e) {}
          (same.also = same.also || []).push({ src: h || it.src, u: it.u });
          grouped++;
        }
        continue;
      }
      seen.add(k);
      const fin = await wResolve(it.u);
      if (!fin) { filteredOut++; continue; }
      let host = "";
      try { host = new URL(fin).hostname.replace(/^www\./, ""); } catch (e) {}
      items.push({ k, t: it.t.slice(0, 220), u: fin, src: host || it.src, date, firstSeen: new Date(now).toISOString(), priority: pri, themeKey: gk });
      kept++; added++;
    }
  }
  items.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")) || (b.priority || 0) - (a.priority || 0));
  const out = {
    topic: topic.id, label: topic.label,
    updatedAt: added ? new Date(now).toISOString() : ((prev && prev.updatedAt) || null),
    checkedAt: new Date(now).toISOString(),
    newCount: added, totalCount: items.length, items: items.slice(0, 60), source: "worker",
    stats: { scanned, filteredOut, kept, grouped }
  };
  try { if (env.PUSH) await env.PUSH.put("watch:topic:" + topic.id, JSON.stringify(out)); } catch (e) {}
  return out;
}
async function wRun(env) {
  const now = Date.now();
  const slot = Math.floor(now / (30 * 60000));
  const topic = W_TOPICS[slot % W_TOPICS.length];
  let res = { id: topic.id, added: 0, total: 0, err: null };
  try {
    const t = await wTopic(env, topic, now);
    res = { id: topic.id, added: t.newCount, total: t.totalCount, err: null };
  } catch (e) { res.err = String((e && e.message) || e).slice(0, 120); }
  const topics = [];
  for (const t of W_TOPICS) {
    let v = null;
    try { if (env.PUSH) v = await env.PUSH.get("watch:topic:" + t.id, "json"); } catch (e) {}
    topics.push({ id: t.id, total: v ? v.totalCount : null, new: v ? v.newCount : null });
  }
  const health = { checkedAt: new Date(now).toISOString(), topics, source: "worker", last: res };
  try { if (env.PUSH) await env.PUSH.put("watch:health", JSON.stringify(health)); } catch (e) {}
  return health;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
    const o = req.headers.get("Origin") || "";
    if (o && !ALLOW.some(a => o === a || o.startsWith(a + ":"))) return json(req, { error: "forbidden" }, 403);
    if (url.pathname === "/" || url.pathname === "/ping") return json(req, { ok: true, name: "rambo-ai", v: VER });
    if (url.pathname === "/cronstate" && req.method === "GET") {
      let st = null, wh = null;
      try { if (env.PUSH) st = await env.PUSH.get("cron:watch:last", "json"); } catch (e) {}
      try { if (env.PUSH) wh = await env.PUSH.get("watch:health", "json"); } catch (e) {}
      return json(req, { has_token: !!String((env && env.GH_TOKEN) || ""), last: st, watch: wh });
    }
    if (url.pathname === "/watch/health" && req.method === "GET") {
      let h = null;
      try { if (env.PUSH) h = await env.PUSH.get("watch:health", "json"); } catch (e) {}
      if (!h) return json(req, { error: "no heartbeat yet" }, 404);
      return json(req, h);
    }
    if (url.pathname === "/watch/topic" && req.method === "GET") {
      const id = String(url.searchParams.get("id") || "");
      if (!/^[a-z0-9-]{3,30}$/.test(id)) return json(req, { error: "bad id" }, 400);
      let t = null;
      try { if (env.PUSH) t = await env.PUSH.get("watch:topic:" + id, "json"); } catch (e) {}
      if (!t) return json(req, { error: "not found" }, 404);
      return json(req, t);
    }
    if (url.pathname === "/stats" && req.method === "GET") {
      const d = String(url.searchParams.get("day") || new Date(Date.now() + 2 * 3600 * 1000).toISOString().slice(0, 10));
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return json(req, { error: "bad day" }, 400);
      const out = { date: d, routes: {}, hours: {} };
      try {
        if (env.PUSH) {
          const list = await env.PUSH.list({ prefix: "stat:" + d + ":", limit: 50 });
          for (const k of list.keys) {
            const route = k.name.split(":").pop();
            const v = await env.PUSH.get(k.name, "json");
            if (!v) continue;
            out.routes[route] = Number(v.n) || 0;
            if (v.cin || v.cout) { out.chars = out.chars || {}; out.chars[route] = { in: Number(v.cin) || 0, out: Number(v.cout) || 0 }; }
            const hs = v.hours || {};
            for (const h in hs) { out.hours[h] = out.hours[h] || {}; out.hours[h][route] = hs[h]; }
          }
        }
      } catch (e) { out.error = String(e && e.message || e).slice(0, 120); }
      /* d181: «مفيش عدّاد» بتوحي إن اليوم فاضي. الصح: التسجيل ممكن يكون لسه ما اتكتبش (KV بيتأخر). */
      if (!Object.keys(out.routes).length) { out.note = "العدّاد مش مسجل لليوم ده (ممكن يكون لسه ما اتكتبش — KV بيتأخر شوية)"; out.counter_state = "not_recorded"; }
      else out.counter_state = "ok";
      /* d191: حالة الحصة — قراءة بس، صفر نداء موديل. اليوم محسوب بتوقيت القاهرة زي باقي العدادات. */
      try {
        let q = null;
        if (env.PUSH) q = await env.PUSH.get("quota:last", "json");
        if (q && q.at) {
          const qd = new Date(Date.parse(q.at) + 2 * 3600 * 1000).toISOString().slice(0, 10);
          out.quota = { hit_today: qd === d, at: q.at, route: q.route || "", day: qd };
        } else out.quota = { hit_today: false, note: "مفيش حصة خلصت متسجلة" };
      } catch (e) { out.quota = { hit_today: null, error: "مقدرتش أقرا حالة الحصة" }; }
      return json(req, out);
    }
    if (req.method !== "POST") return json(req, { error: "post only" }, 405);
    let body; try { body = await req.json(); } catch (e) { return json(req, { error: "bad json" }, 400); }
    let __CIN = 0, __COUT = 0;
    try { const __r = statRoute(url.pathname); if (__r && __r !== "chat") await bump(env, __r, null); } catch (e) {}
    try {
      /* ---------- بحث من السيرفر (بديل مستقل عن Jina لما بيرفض) ---------- */
      if (url.pathname === "/search") {
        const q = String(body.q || "").trim().slice(0, 200);
        if (!q) return json(req, { error: "محتاج كلمة البحث" }, 400);
        const eng = String(body.engine || "ddg").slice(0, 8);
        const target = eng === "bing"
          ? "https://www.bing.com/search?q=" + encodeURIComponent(q) + "&setlang=ar"
          : "https://lite.duckduckgo.com/lite/?q=" + encodeURIComponent(q);
        const strip = (s) => String(s || "").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
        let r;
        try {
          r = await fetch(target, { redirect: "follow", headers: { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15", "accept": "text/html,application/xhtml+xml", "accept-language": "ar,en;q=0.8" } });
        } catch (e) { return json(req, { error: "مفتحتش", results: [] }, 502); }
        if (!r.ok) return json(req, { error: "http " + r.status, results: [] }, 502);
        const html = (await r.text()).slice(0, 400000);
        const results = [];
        const seen = {};
        const decodeBing = (u) => {
          try {
            const m = u.match(/[?&]u=a1([^&]+)/);
            if (m) { let b = m[1].replace(/-/g, "+").replace(/_/g, "/"); while (b.length % 4) b += "="; return atob(b); }
          } catch (e) {}
          return u;
        };
        const push = (t, u, s) => {
          u = String(u || "").trim().replace(/&amp;/g, "&");
          u = decodeBing(u);
          const x = u.match(/[?&]uddg=([^&]+)/);
          if (x) { try { u = decodeURIComponent(x[1]); } catch (e) {} }
          if (u.startsWith("//")) u = "https:" + u;
          if (!/^https?:\/\//i.test(u)) return;
          let host = "";
          try { host = new URL(u).hostname.toLowerCase(); } catch (e) { return; }
          if (/(^|\.)(duckduckgo|bing|yahoo|google|r\.jina\.ai)$/.test(host)) return;
          const title = strip(t);
          if (!title || title.length < 3) return;
          if (seen[u] || results.length >= 6) return;
          seen[u] = 1;
          results.push({ t: title.slice(0, 200), u: u, s: strip(s).slice(0, 300) });
        };
        const reD = /<a[^>]+href="(\/\/duckduckgo\.com\/l\/\?uddg=[^"]+)"[^>]*>([\s\S]*?)<\/a>([\s\S]{0,400}?)(?=<a[^>]+href="\/\/duckduckgo\.com\/l\/|<\/table>|$)/gi;
        let m;
        while ((m = reD.exec(html)) && results.length < 6) {
          const snip = (m[3].match(/class=['"]?result-snippet['"]?[^>]*>([\s\S]*?)<\/td>/i) || [])[1] || "";
          push(m[2], m[1], snip);
        }
        if (!results.length) {
          const reB = /<li class="b_algo"[\s\S]*?<h2>\s*<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?(?:<p[^>]*>([\s\S]*?)<\/p>)?/gi;
          while ((m = reB.exec(html)) && results.length < 6) push(m[2], m[1], m[3] || "");
        }
        return json(req, { engine: eng, results: results, bytes: html.length });
      }
      /* ---------- RSS: بديل لما محركات البحث بتتحظر ---------- */
      if (url.pathname === "/rss") {
        const q = String(body.q || "").trim().slice(0, 120);
        const topic = q.split(/[^\u0621-\u064AA-Za-z0-9]+/).filter(w => w.length >= 3).slice(0, 6);
        const feeds = [
          { n: "youm7-eco", u: "https://www.youm7.com/rss/SectionRss?SectionID=297" },
          { n: "youm7-urgent", u: "https://www.youm7.com/rss/SectionRss?SectionID=65" },
          { n: "almasryalyoum", u: "https://www.almasryalyoum.com/rss/rssfeeds" }
        ];
        if (q) feeds.push({ n: "gnews", u: "https://news.google.com/rss/search?q=" + encodeURIComponent(q) + "&hl=ar&gl=EG&ceid=EG:ar" });
        const fetched = await Promise.all(feeds.map(f => fetchFeed(f.u, 6000)));
        const sources = [];
        let items = [];
        feeds.forEach((f, i) => {
          const r = fetched[i];
          const parsed = r.ok ? parseFeedXml(r.body, f.n) : [];
          const isFeed = /<rss|<feed|<channel/i.test(r.body || "");
          sources.push({ n: f.n, ok: r.ok && isFeed, status: r.status, bytes: (r.body || "").length, items: parsed.length, ms: r.ms, err: r.err || "" });
          items = items.concat(parsed);
        });
        // فلترة على كلمات الموضوع لو الاستعلام موجود، ومفيش فلترة لما الاستعلام فاضي
        if (topic.length) {
          const norm = (x) => String(x || "").replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
          const want = topic.map(norm);
          items = items.filter(it => { const t2 = norm(it.t); return want.some(w => t2.indexOf(w) >= 0) });
        }
        const seen = {}; const uniq = [];
        for (const it of items) { if (seen[it.u]) continue; seen[it.u] = 1; uniq.push(it); if (uniq.length >= 15) break }
        return json(req, { q: q, items: uniq, sources: sources });
      }
      /* ---------- إشعارات ---------- */
      if (url.pathname.indexOf("/push/") === 0) {
        if (!env.PUSH) return json(req, { error: "push not configured" }, 503);
        if (url.pathname === "/push/key") {
          const k = await vapidKeys(env);
          return json(req, { publicKey: k.pub });
        }
        if (url.pathname === "/push/sub") {
          const s = body.subscription || body;
          if (!s || !s.endpoint || !s.keys || !s.keys.p256dh || !s.keys.auth) return json(req, { error: "bad subscription" }, 400);
          if (!/^https:\/\//.test(String(s.endpoint))) return json(req, { error: "bad endpoint" }, 400);
          const id = "sub:" + (await sha256hex(String(s.endpoint)));
          await env.PUSH.put(id, JSON.stringify({ endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth }, at: Date.now() }));
          const list = await env.PUSH.list({ prefix: "sub:" });
          return json(req, { ok: true, count: list.keys.length });
        }
        if (url.pathname === "/push/send") {
          const payload = {
            title: String(body.title || "رامبو").slice(0, 80),
            body: String(body.body || "عندك تنبيه جديد").slice(0, 300),
            url: String(body.url || "./cloud.html").slice(0, 300),
            tag: String(body.tag || "rambo").slice(0, 40)
          };
          const list = await env.PUSH.list({ prefix: "sub:" });
          let sent = 0, gone = 0;
          const errors = [];
          for (const k of list.keys.slice(0, 10)) {
            const rec = await env.PUSH.get(k.name, "json");
            if (!rec) continue;
            try {
              const st = await pushSend(env, rec, payload);
              if (st === 404 || st === 410) { await env.PUSH.delete(k.name); gone++; }
              else if (st >= 200 && st < 300) sent++;
              else errors.push(st);
            } catch (e) {
              errors.push(String((e && e.message) || e).slice(0, 60));
            }
          }
          return json(req, { ok: true, sent, gone, errors: errors.slice(0, 3), subs: list.keys.length });
        }
        return json(req, { error: "unknown push route" }, 404);
      }

      if (url.pathname === "/image" || url.pathname === "/chat" || url.pathname === "/vision" || url.pathname === "/stt") {
        if (!keyOK(req, env)) return json(req, { error: "unauthorized", hint: "x-rambo-key مطلوب" }, 401);
        { const __rl = await rateOK(env, req, url.pathname); if (__rl !== true) return json(req, { error: "rate_limited", hint: "١٠ طلبات في الدقيقة لكل IP — استنى شوية" }, 429); }
      }
      if (url.pathname === "/image") {
        let prompt = String(body.prompt || "").slice(0, 1500);
        if (/[\u0600-\u06FF]/.test(prompt)) {
          try {
            const tr = await env.AI.run(TEXT_MODELS.fast, {
              messages: [
                { role: "system", content: "Turn the user's Arabic image request into ONE concise English image-generation prompt. Keep every subject, clothing, setting, lighting and style detail. Output only the English prompt: no explanation, no quotes, no Arabic." },
                { role: "user", content: prompt }
              ], max_tokens: 220
            });
            const en = String(tr.response || "").trim().replace(/^["'\s]+|["'\s]+$/g, "");
            if (en && /[A-Za-z]{3}/.test(en)) prompt = en.slice(0, 900);
          } catch (e) {}
        }
        const r = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", { prompt, steps: 6 });
        const b64 = r.image;
        return new Response(b64ToBytes(b64), { headers: cors(req, { "content-type": "image/jpeg" }) });
      }
      if (url.pathname === "/chat") {
        const model = TEXT_MODELS[body.model] || TEXT_MODELS.fast;
        const messages = (body.messages || []).slice(-24);
        let __cin = 0;
        try { for (const m of messages) { const c = m && m.content; __cin += typeof c === "string" ? c.length : JSON.stringify(c || "").length; } } catch (e) {}
        let __cout = 0;
        const opts = { messages, stream: true, max_tokens: Math.min(body.max_tokens || 2048, 4096), temperature: body.temperature ?? 0.5 };
        let stream;
        try { stream = await env.AI.run(model, opts); }
        catch (e) {
          if (aiQuota(e)) { await markQuota(env, "chat"); return json(req, { error: "الحصة اليومية المجانية خلصت", code: "quota" }, 429); }
          return json(req, { error: "cf: " + String((e && e.message) || e).slice(0, 120) }, 502);
        }
        const dec = new TextDecoder(), enc = new TextEncoder();
        let buf = "";
        const ts = new TransformStream({
          transform(chunk, ctl) {
            buf += dec.decode(chunk, { stream: true });
            let i;
            while ((i = buf.indexOf("\n")) >= 0) {
              const ln = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
              if (!ln.startsWith("data:")) continue;
              const p = ln.slice(5).trim();
              if (p === "[DONE]") { ctl.enqueue(enc.encode("data: [DONE]\n\n")); continue; }
              let j; try { j = JSON.parse(p); } catch (e) { continue; }
              let t = j.response;
              if (t == null && j.choices && j.choices[0]) { const d = j.choices[0].delta || {}; t = d.content; }
              if (t != null && t !== "") { __cout += String(t).length; ctl.enqueue(enc.encode("data: " + JSON.stringify({ t: String(t) }) + "\n\n")); }
            }
          },
          async flush() {
            try { await bump(env, "chat", { in: __cin, out: __cout }); } catch (e) {}
          }
        });
        return new Response(stream.pipeThrough(ts), { headers: cors(req, { "content-type": "text/event-stream", "cache-control": "no-store" }) });
      }
      if (url.pathname === "/stt") {
        const audio = String(body.audio || "").replace(/^data:[^,]*,/, "");
        let r;
        try { r = await env.AI.run("@cf/openai/whisper-large-v3-turbo", (body.language === "auto" ? { audio } : { audio, language: body.language || "ar" })); }
        catch (e) {
          if (aiQuota(e)) { await markQuota(env, "stt"); return json(req, { error: "الحصة اليومية المجانية خلصت", code: "quota" }, 429); }
          return json(req, { error: "stt: " + String((e && e.message) || e).slice(0, 120) }, 502);
        }
        let t = String(r.text || "");
        for (const re of [/ترجمة\s*نانسي\s*قنقر/g, /نانسي\s*قنقر/g, /اشتركوا?\s*في\s*القناة/g, /اشترك\s*فى\s*القناة/g, /شكرا?ً?\s*للمشاهدة/g, /thank you for watching/gi, /thanks for watching/gi, /\bsubscribe\b/gi]) t = t.replace(re, " ");
        t = t.replace(/\s+/g, " ").trim();
        if (t.length < 3) t = "";
        return json(req, { text: t });
      }
      if (url.pathname === "/vision") {
        const msgs = body.messages || [];
        const lastm = msgs[msgs.length - 1] || {};
        let q = "", img = "";
        if (Array.isArray(lastm.content)) { for (const c of lastm.content) { if (c.type === "text") q += c.text + " "; if (c.type === "image_url") img = (c.image_url && c.image_url.url) || ""; } } else q = String(lastm.content || "");
        const VRULE = "قاعدة الصورة (إلزامية): اقرا اللي مكتوب في الصورة حرفيًا. لو الصورة مفيهاش نص، أو النص مش مقروء، قول ده صريح وما تألّفش أي كلام ولا رسالة ولا أسماء. ممنوع تحط نص بين علامات تنصيص إلا لو شايفه في الصورة. ولو مش متأكد من رقم أو اسم، قول إنه مش واضح.";
        const withRule = msgs.some(m => m && m.role === "system")
          ? msgs.map(m => (m && m.role === "system" && typeof m.content === "string") ? { role: "system", content: m.content + "\n\n" + VRULE } : m)
          : [{ role: "system", content: VRULE }].concat(msgs);
        const errs = [];
        const pick = r => r.response || r.description || (r.choices && r.choices[0] && r.choices[0].message && r.choices[0].message.content) || "";
        const run = async (model, m) => pick(await env.AI.run(model, { messages: m, max_tokens: 1024 }));
        const NUMS = s => (String(s || "").match(/[0-9٠-٩]+/g) || []).map(x => x.replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))));
        let text = "", used = "";
        for (const model of ["@cf/meta/llama-4-scout-17b-16e-instruct", "@cf/mistralai/mistral-small-3.1-24b-instruct"]) {
          try { const t = await run(model, withRule); if (t) { text = t; used = model; break; } }
          catch (e) { errs.push(model.split("/")[2] + ": " + String(e.message || e).slice(0, 100)); }
        }
        if (!text) {
          try {
            const bytes = b64ToBytes(img.replace(/^data:[^,]*,/, ""));
            text = pick(await env.AI.run("@cf/llava-hf/llava-1.5-7b-hf", { image: Array.from(bytes), prompt: q || "Describe this image in detail.", max_tokens: 800 }));
            if (text) used = "llava";
          } catch (e) { errs.push("llava: " + String(e.message || e).slice(0, 100)); }
        }
        if (!text) return json(req, { error: errs.join(" | ") }, 500);
        const big = s => Array.from(new Set(NUMS(s).filter(x => x.length >= 3)));
        const n1 = big(text);
        if (n1.length) {
          try {
            const other = used === "@cf/meta/llama-4-scout-17b-16e-instruct" ? "@cf/mistralai/mistral-small-3.1-24b-instruct" : "@cf/meta/llama-4-scout-17b-16e-instruct";
            const t2 = await run(other, withRule.concat([{ role: "user", content: "تأكيد الأرقام: اكتب كل رقم ظاهر في الصورة زي ما هو بالظبط، كل رقم في سطر، من غير أي شرح." }]));
            const n2 = big(t2);
            const missing = n1.filter(x => n2.indexOf(x) < 0);
            if (n2.length && missing.length) {
              const extra = n2.filter(x => n1.indexOf(x) < 0);
              text += "\n\n⚠️ قريت الورقة بموديلين وطلعوا أرقام مختلفة (" + missing.slice(0, 3).join(" / ") + " مقابل " + (extra.length ? extra.slice(0, 3).join(" / ") : "مش موجود") + "). الأرقام مش مضمونة — راجعها على الأصل.";
            }
          } catch (e) { /* second reading is best effort */ }
        }
        return json(req, { text, model: used });
      }
      if (url.pathname === "/laws") {
        // بحث في بوابة laweg.net: الموقع ASP.NET قديم فالبحث POST بخطوتين (نقرا VIEWSTATE ثم نرسل).
        // بنرجّع عنوان القانون + ملخص الناشر بس. مفيش تخزين ولا كاش.
        const q = String(body.q || body.query || "").trim().slice(0, 120);
        if (!q) return json(req, { error: "محتاج كلمة البحث" }, 400);
        const LIMIT = Math.min(Math.max(Number(body.limit) || 6, 1), 10);
        const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Rambo";
        const base = "https://laweg.net/Default.aspx?action=SearchLegs";
        const noRes = function (why, status) { return json(req, { error: "البوابة مش راجعة نتيجة", why: why, url: base }, status || 502); };
        let html1 = "";
        try {
          const r1 = await fetch(base, { headers: { "user-agent": UA, "accept-language": "ar", "accept": "text/html" } });
          if (!r1.ok) return noRes("http " + r1.status);
          html1 = await r1.text();
        } catch (e) { return noRes("fetch failed"); }
        const pick = function (n) { const m = html1.match(new RegExp('name="' + n + '"[^>]*value="([^"]*)"')); return m ? m[1] : ""; };
        const vs = pick("__VIEWSTATE"), vsg = pick("__VIEWSTATEGENERATOR");
        if (!vs) return noRes("no viewstate");
        const form = new URLSearchParams();
        form.set("__EVENTTARGET", ""); form.set("__EVENTARGUMENT", "");
        form.set("__VIEWSTATE", vs); form.set("__VIEWSTATEGENERATOR", vsg);
        form.set("ctl00$ContentPlaceHolder1$ctl00$txtSearchWords", q);
        form.set("ctl00$ContentPlaceHolder1$ctl00$txtSearchLegNo", "");
        form.set("ctl00$ContentPlaceHolder1$ctl00$ddlSearchLegYear", "0");
        form.set("ctl00$ContentPlaceHolder1$ctl00$ddlSearchLegType", "0");
        form.set("ctl00$ContentPlaceHolder1$ctl00$ddlSearchLegCate", "0");
        form.set("ctl00$ContentPlaceHolder1$ctl00$btnSearch", "بحث");
        let html2 = "";
        try {
          const r2 = await fetch(base, { method: "POST", headers: { "user-agent": UA, "accept-language": "ar", "content-type": "application/x-www-form-urlencoded; charset=UTF-8", "referer": base }, body: form.toString() });
          if (!r2.ok) return noRes("post http " + r2.status);
          html2 = await r2.text();
        } catch (e) { return noRes("post failed"); }
        const cntM = html2.match(/عدد نتائج البحث\s*:?\s*<b>\s*(\d+)/);
        const total = cntM ? Number(cntM[1]) : null;
        const clean = function (s) {
          return String(s).replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
            .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
            .replace(/\s+/g, " ").trim();
        };
        const results = [];
        const re = /<a class='link' href='(Default\.aspx\?action=ViewActivePages[^']*)'>([\s\S]*?)<\/a>[\s\S]*?<span>([\s\S]*?)<\/span>/g;
        let m;
        while ((m = re.exec(html2)) && results.length < LIMIT) {
          const title = clean(m[2]), summary = clean(m[3]);
          if (!title) continue;
          results.push({ title: title.slice(0, 200), summary: summary.slice(0, 600), url: "https://laweg.net/" + m[1].replace(/&amp;/g, "&").replace(/<[^>]*>/g, "") });
        }
        if (!results.length) {
          // الصفحة رجعت عادي بس مفيش نتايج: ده "مفيش نتايج" مش "البوابة واقعة"
          if (cntM) return json(req, { q: q, total: 0, count: 0, source: "laweg.net", results: [] });
          return noRes("no rows");
        }
        return json(req, { q: q, total: total, count: results.length, source: "laweg.net", results: results });
      }
      if (url.pathname === "/fetch") {
        const target = String(body.url || "").trim();
        if (!/^https?:\/\//i.test(target)) return json(req, { error: "محتاج رابط كامل يبدأ بـ http أو https" }, 400);
        let host = "";
        try { host = new URL(target).hostname.toLowerCase(); } catch (e) { return json(req, { error: "الرابط مش صحيح" }, 400); }
        if (/^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host) || /\.local$/.test(host))
          return json(req, { error: "الرابط ده داخلي ومش مسموح" }, 400);
        let r;
        try {
          r = await fetch(target, { redirect: "follow", headers: { "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Rambo", "accept": "text/html,application/xhtml+xml,text/plain;q=0.9" } });
        } catch (e) { return json(req, { error: "الصفحة مفتحتش من السيرفر. يمكن الموقع رافض أو مش موجود.", url: target }, 502); }
        if (!r.ok) return json(req, { error: "الصفحة رجّعت خطأ " + r.status, url: target }, 502);
        const ct = (r.headers.get("content-type") || "").toLowerCase();
        // PDF: ملف واحد بس، وبسقف حجم، وبنرجّعه base64 عشان التطبيق يستخرج النص على الجهاز
        if (/application\/pdf/.test(ct)) {
          const PDFMAX = 8000000;
          const lenHdr = Number(r.headers.get("content-length") || 0);
          if (lenHdr && lenHdr > PDFMAX) return json(req, { error: "الملف كبير (" + Math.round(lenHdr / 1048576) + " ميجا) — الحد ٨ ميجا", url: target }, 413);
          const buf = await r.arrayBuffer();
          if (buf.byteLength > PDFMAX) return json(req, { error: "الملف كبير — الحد ٨ ميجا", url: target }, 413);
          let b64 = "";
          const bytes = new Uint8Array(buf);
          const CH = 32768;
          for (let i = 0; i < bytes.length; i += CH) b64 += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
          b64 = btoa(b64);
          return json(req, { url: target, final_url: r.url, pdf: true, bytes: bytes.length, b64: b64 });
        }
        if (!/text\/html|text\/plain|application\/(json|xml|xhtml)/.test(ct))
          return json(req, { error: "الرابط ده مش صفحة نصية (" + ct.slice(0, 40) + ")", url: target }, 415);
        const MAX = 300000;
        let raw;
        try { raw = await r.text(); } catch (e) { return json(req, { error: "مقدرتش أقرا الصفحة" }, 502); }
        if (raw.length > MAX) { const cut = raw.lastIndexOf("<", MAX); raw = raw.slice(0, cut > 0 ? cut : MAX); }
        const marks = [raw.search(/<main[\s>]/i), raw.search(/<article[\s>]/i), raw.search(/role=["']main["']/i)].filter(x => x >= 0);
        if (marks.length) raw = raw.slice(Math.min.apply(null, marks));
        raw = raw.replace(/<(nav|header|footer|aside)[\s>][\s\S]*?<\/\1>/gi, " ");
        let t = raw.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
          .replace(/<(script|style)[\s\S]*$/i, " ").replace(/<!--[\s\S]*?-->/g, " ");
        t = t.replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|h[1-6]|li|tr)>/gi, "\n").replace(/<[^>]+>/g, " ")
          .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
          .replace(/[ \t\r\f\v]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim();
        t = t.replace(/\{[^{}\n]{0,400}\}/g, " ").replace(/\[\[[^\]\n]{0,80}\]\]/g, " ")
          .replace(/"[^"\n]{0,60}"\s*:/g, " ").replace(/[{}"]/g, " ");
        t = t.split("\n").filter(function (ln) {
          const junk = (ln.match(/[{}|<>\[\]]/g) || []).length;
          return !(ln.length > 20 && junk > ln.length * 0.12);
        }).join("\n").replace(/[ \t]+/g, " ").trim();
        const braces = (t.match(/\{/g) || []).length;
        if (t.length < 40 || braces > Math.max(20, t.length * 0.01))
          return json(req, { error: "الصفحة دي مفيهاش نص مقروء — غالبًا محتاجة تسجيل دخول أو بتتبني بالسكريبت.", url: target }, 422);
        return json(req, { url: target, final_url: r.url, chars: t.length, truncated: raw.length >= MAX, text: t.slice(0, 60000) });
      }
      return json(req, { error: "not found" }, 404);
    } catch (e) {
      return json(req, { error: String(e && e.message || e).slice(0, 300) }, 500);
    }
  },
  async scheduled(event, env) {
    /* d185: الفحص نفسه بيحصل هنا. مفيش نداء لـGitHub Actions خلاص. */
    const at = new Date().toISOString();
    let out = null, err = null;
    try { out = await wRun(env); } catch (e) { err = String((e && e.message) || e).slice(0, 140); }
    try {
      if (env.PUSH) await env.PUSH.put("cron:watch:last", JSON.stringify({
        at, cron: (event && event.cron) || "", ok: !err,
        checkedAt: out && out.checkedAt || null,
        topic: out && out.last ? out.last.id : null,
        stats: out && out.stats || null,
        added: out && out.last ? out.last.added : null,
        err: err || (out && out.last && out.last.err) || null
      }));
    } catch (e) {}
  }
};

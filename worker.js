const VER = "4.12";
const ALLOW = ["https://ramy-rambo-app.github.io", "http://localhost", "null"];
const TEXT_MODELS = {
  fast: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  strong: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  think: "@cf/openai/gpt-oss-120b",
  qwen: "@cf/qwen/qwen3-30b-a3b-fp8"
};
function cors(req, extra) {
  const o = req.headers.get("Origin") || "";
  const ok = ALLOW.some(a => o === a || o.startsWith(a + ":"));
  return Object.assign({
    "Access-Control-Allow-Origin": ok ? o : "https://ramy-rambo-app.github.io",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    "Vary": "Origin"
  }, extra || {});
}
function json(req, obj, status) {
  return new Response(JSON.stringify(obj), { status: status || 200, headers: cors(req, { "content-type": "application/json" }) });
}
function b64ToBytes(b64) { const bin = atob(b64); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
    const o = req.headers.get("Origin") || "";
    if (o && !ALLOW.some(a => o === a || o.startsWith(a + ":"))) return json(req, { error: "forbidden" }, 403);
    if (url.pathname === "/" || url.pathname === "/ping") return json(req, { ok: true, name: "rambo-ai", v: VER });
    if (req.method !== "POST") return json(req, { error: "post only" }, 405);
    let body; try { body = await req.json(); } catch (e) { return json(req, { error: "bad json" }, 400); }
    try {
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
        const opts = { messages, stream: true, max_tokens: Math.min(body.max_tokens || 2048, 4096), temperature: body.temperature ?? 0.5 };
        const stream = await env.AI.run(model, opts);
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
              if (t != null && t !== "") ctl.enqueue(enc.encode("data: " + JSON.stringify({ t: String(t) }) + "\n\n"));
            }
          }
        });
        return new Response(stream.pipeThrough(ts), { headers: cors(req, { "content-type": "text/event-stream", "cache-control": "no-store" }) });
      }
      if (url.pathname === "/stt") {
        const audio = String(body.audio || "").replace(/^data:[^,]*,/, "");
        const r = await env.AI.run("@cf/openai/whisper-large-v3-turbo", (body.language === "auto" ? { audio } : { audio, language: body.language || "ar" }));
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
  }
};

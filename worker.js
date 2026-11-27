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
    if (url.pathname === "/" || url.pathname === "/ping") return json(req, { ok: true, name: "rambo-ai" });
    if (req.method !== "POST") return json(req, { error: "post only" }, 405);
    let body; try { body = await req.json(); } catch (e) { return json(req, { error: "bad json" }, 400); }
    try {
      if (url.pathname === "/image") {
        const prompt = String(body.prompt || "").slice(0, 1500);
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
        return json(req, { text: r.text || "" });
      }
      if (url.pathname === "/vision") {
        const msgs = body.messages || [];
        const lastm = msgs[msgs.length - 1] || {};
        let q = "", img = "";
        if (Array.isArray(lastm.content)) { for (const c of lastm.content) { if (c.type === "text") q += c.text + " "; if (c.type === "image_url") img = (c.image_url && c.image_url.url) || ""; } } else q = String(lastm.content || "");
        const errs = [];
        try {
          const r = await env.AI.run("@cf/mistralai/mistral-small-3.1-24b-instruct", { messages: msgs, max_tokens: 1024 });
          const t = r.response || (r.choices && r.choices[0] && r.choices[0].message && r.choices[0].message.content) || "";
          if (t) return json(req, { text: t, model: "mistral" });
        } catch (e) { errs.push(String(e.message || e).slice(0, 120)); }
        try {
          const bytes = b64ToBytes(img.replace(/^data:[^,]*,/, ""));
          const r = await env.AI.run("@cf/llava-hf/llava-1.5-7b-hf", { image: Array.from(bytes), prompt: q || "Describe this image in detail.", max_tokens: 800 });
          const t = r.description || r.response || "";
          if (t) return json(req, { text: t, model: "llava" });
        } catch (e) { errs.push(String(e.message || e).slice(0, 120)); }
        return json(req, { error: errs.join(" | ") }, 500);
      }
      return json(req, { error: "not found" }, 404);
    } catch (e) {
      return json(req, { error: String(e && e.message || e).slice(0, 300) }, 500);
    }
  }
};

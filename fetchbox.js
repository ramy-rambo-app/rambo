/* Rambo — read a page by its link. Cloud page only; the Worker does the fetching. */
(() => {
"use strict";
const WORKER = "https://rambo-ai2.ramy-1986-2030.workers.dev/fetch";
const css = `
#fbBtn{position:fixed;bottom:76px;right:12px;z-index:9998;background:#0f1115;color:#fff;border:0;border-radius:22px;padding:10px 14px;font:600 14px var(--ui-font);box-shadow:0 2px 8px rgba(0,0,0,.3)}
#fbP{position:fixed;inset:auto 8px 130px 8px;z-index:9999;background:#fff;color:#111;border-radius:16px;padding:14px;font:14px/1.6 var(--ui-font);box-shadow:0 6px 24px rgba(0,0,0,.35);display:none;max-height:78vh;overflow:hidden;direction:rtl;text-align:right;display:none;flex-direction:column}
#fbP.on{display:flex}
#fbP h3{margin:0 0 8px;font-size:15px}
#fbRow{display:flex;gap:8px}
#fbUrl{flex:1;padding:10px;border:1px solid #ccc;border-radius:10px;font:14px var(--ui-font);direction:ltr;min-width:0}
#fbGo{padding:10px 14px;border:0;border-radius:10px;background:#0f1115;color:#fff;font:600 13px var(--ui-font);white-space:nowrap}
#fbGo[disabled]{opacity:.55}
#fbMsg{margin-top:8px;font-size:13px;color:#555;min-height:18px}
#fbMsg.er{color:#b3261e;font-weight:600}
#fbOut{margin-top:6px;overflow:auto;max-height:46vh;border:1px solid #eee;border-radius:10px;padding:0;display:none}
#fbOut.on{display:block}
#fbSrc{display:block;padding:8px 10px;background:#f3f7f4;border-bottom:1px solid #e3ece6;font:600 12px var(--ui-font);color:#0a5c26;direction:ltr;text-align:left;text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#fbTxt{padding:10px;white-space:pre-wrap;word-break:break-word;font-size:15px;line-height:1.75;color:#111;unicode-bidi:plaintext}
#fbClose{margin-top:8px;padding:10px;border:0;border-radius:10px;background:#eee;color:#111;font:600 13px var(--ui-font)}`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const btn = document.createElement("button"); btn.id = "fbBtn"; btn.textContent = "صفحة";
btn.onclick = () => { p.classList.toggle("on"); if (p.classList.contains("on")) setTimeout(() => inp.focus(), 50); };
const p = document.createElement("div"); p.id = "fbP";
p.innerHTML = '<h3>هات صفحة من لينك</h3><div id="fbRow"><input id="fbUrl" placeholder="https://..." inputmode="url" autocomplete="off"><button id="fbGo">هات</button></div>' +
  '<div id="fbMsg"></div><div id="fbOut"><a id="fbSrc" href="#" target="_blank" rel="noopener noreferrer"></a><div id="fbTxt"></div></div>' +
  '<button id="fbClose">إغلاق</button>';
document.body.appendChild(btn); document.body.appendChild(p);
const inp = p.querySelector("#fbUrl"), go = p.querySelector("#fbGo"), msg = p.querySelector("#fbMsg"),
  out = p.querySelector("#fbOut"), src = p.querySelector("#fbSrc"), txt = p.querySelector("#fbTxt");
p.querySelector("#fbClose").onclick = () => p.classList.remove("on");
const say = (t, er) => { msg.textContent = t; msg.className = er ? "er" : ""; };
async function run() {
  const u = (inp.value || "").trim();
  out.classList.remove("on"); txt.textContent = ""; src.removeAttribute("href");
  if (!/^https?:\/\//i.test(u)) { say("محتاج لينك كامل يبدأ بـ http أو https", true); return; }
  say("بيجيب الصفحة…");
  go.disabled = true;
  const t0 = Date.now();
  try {
    const r = await fetch(WORKER, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url: u }) });
    const j = await r.json().catch(() => ({ error: "الرد مش مفهوم. جرّب تاني." }));
    if (!r.ok || !j.text) { say(j.error || "مقدرتش أجيب الصفحة. جرّب تاني.", true); return; }
    const secs = Math.max(1, Math.round((Date.now() - t0) / 1000));
    const full = j.final_url || u;
    let label = full;
    try { label = new URL(full).hostname.replace(/^www\./, ""); } catch (e) {}
    src.href = full; src.textContent = label; src.title = full;
    txt.textContent = j.text;
    out.classList.add("on");
    say("خلصت في " + secs + " ثانية" + (j.truncated ? " — الصفحة طويلة، دي أول جزء منها" : ""));
  } catch (e) {
    say("النت قطع أو السيرفر مش رد. جرّب تاني.", true);
  } finally { go.disabled = false; }
}
go.onclick = run;
inp.addEventListener("keydown", (e) => { if (e.key === "Enter") run(); });
})();

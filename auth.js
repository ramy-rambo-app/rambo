/* Rambo — Google connection (cloud page only).
   OAuth 2.0 authorization code + PKCE, public client, no secret.
   Refresh token is kept encrypted in IndexedDB; access token stays in memory. */
(() => {
"use strict";
const CFG = {
  clientId: "PASTE_GOOGLE_CLIENT_ID_HERE.apps.googleusercontent.com",
  scopes: [
    "https://www.googleapis.com/auth/gmail.send",
    "https://www.googleapis.com/auth/calendar.events.owned"
  ],
  auth: "https://accounts.google.com/o/oauth2/v2/auth",
  token: "https://oauth2.googleapis.com/token",
  gmail: "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
  cal: "https://www.googleapis.com/calendar/v3/calendars/primary/events"
};
const redirectUri = () => location.origin + location.pathname;
const b64u = (b) => btoa(String.fromCharCode.apply(null, new Uint8Array(b)))
  .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64uStr = (s) => b64u(new TextEncoder().encode(s));
const rand = (n) => b64u(crypto.getRandomValues(new Uint8Array(n)));
const enc = new TextEncoder(), dec = new TextDecoder();
const idb = () => new Promise((ok, no) => {
  const r = indexedDB.open("rambo-auth", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("kv");
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const kvGet = async (k) => { const d = await idb(); return new Promise((ok, no) => {
  const q = d.transaction("kv").objectStore("kv").get(k);
  q.onsuccess = () => ok(q.result || null); q.onerror = () => no(q.error); }); };
const kvPut = async (k, v) => { const d = await idb(); return new Promise((ok, no) => {
  const t = d.transaction("kv", "readwrite"); t.objectStore("kv").put(v, k);
  t.oncomplete = ok; t.onerror = () => no(t.error); }); };
const kvDel = async (k) => { const d = await idb(); return new Promise((ok, no) => {
  const t = d.transaction("kv", "readwrite"); t.objectStore("kv").delete(k);
  t.oncomplete = ok; t.onerror = () => no(t.error); }); };

async function derive(pass, salt) {
  const base = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 250000, hash: "SHA-256" },
    base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
let KEY = null;            // unlocked key, memory only
let AT = null, ATEXP = 0;  // access token, memory only

async function seal(obj) {
  if (!KEY) throw new Error("مفيش قفل مفتوح");
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, KEY, enc.encode(JSON.stringify(obj)));
  return { v: 1, iv: b64u(iv), ct: b64u(ct) };
}
async function open(box) {
  if (!KEY) throw new Error("مفيش قفل مفتوح");
  const pt = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: Uint8Array.from(atob(box.iv.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)) },
    KEY, Uint8Array.from(atob(box.ct.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)));
  return JSON.parse(dec.decode(pt));
}
const hasVault = async () => !!(await kvGet("google"));

async function createVault(pass) {
  if ((pass || "").length < 6) throw new Error("كلمة السر لازم ٦ حروف على الأقل");
  const salt = crypto.getRandomValues(new Uint8Array(16));
  KEY = await derive(pass, salt);
  await kvPut("meta", { salt: b64u(salt), v: 1 });
  await kvPut("google", await seal({ refresh_token: null, email: null }));
  return true;
}
async function unlockVault(pass) {
  const meta = await kvGet("meta");
  if (!meta) throw new Error("مفيش خزنة");
  KEY = await derive(pass, Uint8Array.from(atob(meta.salt.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)));
  const box = await kvGet("google");
  if (box) {
    try { await open(box); }
    catch (e) { KEY = null; throw new Error("كلمة السر غلط. جرّب تاني — الخزنة زي ما هي."); }
  }
  return true;
}
async function putToken(refresh, email) {
  await kvPut("google", await seal({ refresh_token: refresh, email: email || null }));
}
async function getToken() {
  const box = await kvGet("google");
  if (!box) return null;
  const v = await open(box);
  return v && v.refresh_token ? v : null;
}

function clientId() {
  try { const s = localStorage.getItem("rambo.gcid"); if (s) return s.trim(); } catch (e) {}
  return CFG.clientId;
}
const isPlaceholder = () => !/\.apps\.googleusercontent\.com$/.test(clientId()) || clientId().indexOf("PASTE_") === 0;

function connect() {
  if (isPlaceholder()) throw new Error("لسه محتاج الـClient ID");
  const verifier = rand(32), state = rand(16);
  sessionStorage.setItem("rambo.pkce", JSON.stringify({ verifier, state, t: Date.now() }));
  const u = new URL(CFG.auth);
  u.searchParams.set("client_id", clientId());
  u.searchParams.set("redirect_uri", redirectUri());
  u.searchParams.set("response_type", "code");
  u.searchParams.set("scope", CFG.scopes.join(" "));
  crypto.subtle.digest("SHA-256", enc.encode(verifier)).then(d => {
    u.searchParams.set("code_challenge", b64u(d));
    u.searchParams.set("code_challenge_method", "S256");
    u.searchParams.set("state", state);
    u.searchParams.set("access_type", "offline");
    u.searchParams.set("prompt", "consent");
    location.href = u.toString();
  });
}

async function handleRedirect() {
  const p = new URLSearchParams(location.search);
  const code = p.get("code"), state = p.get("state"), err = p.get("error");
  if (!code && !err) return null;
  history.replaceState(null, "", location.origin + location.pathname);
  if (err) return { error: err };
  let saved = {};
  try { saved = JSON.parse(sessionStorage.getItem("rambo.pkce") || "{}"); } catch (e) {}
  sessionStorage.removeItem("rambo.pkce");
  if (!saved.state || saved.state !== state) return { error: "state_mismatch" };
  const body = new URLSearchParams({
    client_id: clientId(), code, code_verifier: saved.verifier,
    grant_type: "authorization_code", redirect_uri: redirectUri()
  });
  const r = await fetch(CFG.token, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
  const j = await r.json();
  if (!r.ok || !j.refresh_token) return { error: j.error_description || j.error || "no_refresh_token" };
  AT = j.access_token; ATEXP = Date.now() + (j.expires_in || 3500) * 1000 - 60000;
  if (KEY) await putToken(j.refresh_token, null);
  return { ok: true, stored: !!KEY };
}

async function accessToken() {
  if (AT && Date.now() < ATEXP) return AT;
  const t = await getToken();
  if (!t) throw new Error("جوجل مش موصول");
  const body = new URLSearchParams({
    client_id: clientId(), refresh_token: t.refresh_token, grant_type: "refresh_token"
  });
  const r = await fetch(CFG.token, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
  const j = await r.json();
  if (!r.ok) throw new Error("التجديد فشل: " + (j.error || r.status));
  AT = j.access_token; ATEXP = Date.now() + (j.expires_in || 3500) * 1000 - 60000;
  return AT;
}


/* The send gate. Every send shows the recipient and the whole text first, and there is
   no flag, setting or shortcut that skips it. */
function confirmSend(d) {
  return new Promise((ok) => {
    const w = document.createElement("div");
    w.style.cssText = "position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;direction:rtl";
    w.innerHTML = '<div style="background:#fff;color:#111;border-radius:16px 16px 0 0;padding:16px;width:100%;max-height:82vh;overflow:auto;font:14px/1.7 var(--ui-font)">' +
      '<div style="font-weight:700;margin-bottom:8px">الرسالة دي هتتبعت باسمك</div>' +
      '<div style="background:#f6f6f6;border-radius:10px;padding:10px;margin-bottom:8px">' +
      '<div><b>إلى:</b> <span id="csTo"></span></div><div><b>الموضوع:</b> <span id="csSub"></span></div></div>' +
      '<div id="csBody" style="white-space:pre-wrap;border:1px solid #ddd;border-radius:10px;padding:10px;margin-bottom:12px"></div>' +
      '<div style="display:flex;gap:8px">' +
      '<button id="csNo" style="flex:1;padding:12px;border:0;border-radius:10px;background:#eee;font:600 14px var(--ui-font)">إلغاء</button>' +
      '<button id="csYes" style="flex:1;padding:12px;border:0;border-radius:10px;background:#0a7d32;color:#fff;font:600 14px var(--ui-font)">ابعت</button></div></div>';
    document.body.appendChild(w);
    const q = (x) => w.querySelector(x);
    q("#csTo").textContent = d.to || "";
    q("#csSub").textContent = d.subject || "";
    q("#csBody").textContent = d.body || "";
    const done = (v) => { w.remove(); ok(v); };
    q("#csNo").onclick = () => done(false);
    q("#csYes").onclick = () => done(true);
  });
}


/* One line after a send: who, what subject, what time. No body kept. */
function sentReceipt(to, subject) {
  try {
    const a = JSON.parse(localStorage.getItem("rambo.sent") || "[]");
    a.unshift({ to: to, subject: subject || "", at: Date.now() });
    localStorage.setItem("rambo.sent", JSON.stringify(a.slice(0, 50)));
  } catch (e) {}
  const t = document.createElement("div");
  const hh = new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
  t.textContent = "اتبعت ✓ إلى " + to + " — " + (subject || "(بدون موضوع)") + " — " + hh;
  t.style.cssText = "position:fixed;left:8px;right:8px;bottom:8px;z-index:10001;background:#0a7d32;color:#fff;border-radius:12px;padding:10px 12px;font:600 13px var(--ui-font);direction:rtl;text-align:right;box-shadow:0 4px 14px rgba(0,0,0,.35)";
  document.body.appendChild(t);
  setTimeout(() => { try { t.remove(); } catch (e) {} }, 9000);
}

async function sendMail({ to, subject, body }) {
  if (!to || !body) throw new Error("محتاج المستلم ونص الرسالة");
  if (!(await confirmSend({ to, subject, body }))) throw new Error("ماتبعتش");
  const at = await accessToken();
  const subj = "=?UTF-8?B?" + btoa(unescape(encodeURIComponent(subject || ""))) + "?=";
  const raw = ["To: " + to, "Subject: " + subj, "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"', "Content-Transfer-Encoding: base64", "",
    btoa(unescape(encodeURIComponent(body || "")))].join("\r\n");
  const r = await fetch(CFG.gmail, {
    method: "POST", headers: { Authorization: "Bearer " + at, "Content-Type": "application/json" },
    body: JSON.stringify({ raw: b64uStr(raw) })
  });
  const j = await r.json();
  if (!r.ok) throw new Error("الإرسال فشل: " + ((j.error && j.error.message) || r.status));
  sentReceipt(to, subject);
  return j.id || j.threadId || "ok";
}

async function createEvent({ summary, description, startISO, endISO, tz }) {
  const at = await accessToken();
  const r = await fetch(CFG.cal, {
    method: "POST", headers: { Authorization: "Bearer " + at, "Content-Type": "application/json" },
    body: JSON.stringify({
      summary, description: description || "",
      start: { dateTime: startISO, timeZone: tz || "Africa/Cairo" },
      end: { dateTime: endISO, timeZone: tz || "Africa/Cairo" }
    })
  });
  const j = await r.json();
  if (!r.ok) throw new Error("الموعد ماعملش: " + ((j.error && j.error.message) || r.status));
  return j.htmlLink || j.id || "ok";
}

async function disconnect() {
  const t = await getToken().catch(() => null);
  if (t && t.refresh_token) {
    try { await fetch("https://oauth2.googleapis.com/revoke?token=" + encodeURIComponent(t.refresh_token), { method: "POST" }); } catch (e) {}
  }
  await kvDel("google"); AT = null; ATEXP = 0;
}
window.RamboAuth = { CFG, redirectUri, clientId, isPlaceholder, connect, handleRedirect, accessToken,
  sendMail, createEvent, disconnect, hasVault, createVault, unlockVault, getToken,
  locked: () => !KEY };
})();

/* ---- small UI: one button on the cloud page, Arabic, no new dependencies ---- */
(() => {
"use strict";
const A = window.RamboAuth;
if (!A) return;
const css = `#raBtn{position:fixed;bottom:76px;left:12px;z-index:9998;background:#0a7d32;color:#fff;border:0;border-radius:22px;padding:10px 14px;font:600 14px var(--ui-font);box-shadow:0 2px 8px rgba(0,0,0,.3)}
#raP{position:fixed;inset:auto 8px 130px 8px;z-index:9999;background:#fff;color:#111;border-radius:16px;padding:14px;font:14px/1.6 var(--ui-font);box-shadow:0 6px 24px rgba(0,0,0,.35);display:none;max-height:70vh;overflow:auto;direction:rtl;text-align:right}
#raP h3{margin:0 0 8px;font-size:15px}#raP code{background:#f0f0f0;padding:2px 4px;border-radius:4px;font-size:11px;direction:ltr;display:block;word-break:break-all;margin:4px 0}
#raP input{width:100%;padding:8px;border:1px solid #ccc;border-radius:8px;margin:4px 0;font:14px var(--ui-font);direction:ltr}
#raP button{margin:6px 4px 0 0;padding:8px 12px;border:0;border-radius:10px;background:#0a7d32;color:#fff;font:600 13px var(--ui-font)}
#raP button.g{background:#eee;color:#111}#raP .warn{background:#fff4e5;border:1px solid #f0c48a;border-radius:8px;padding:8px;margin:8px 0;font-size:13px}
#raP .ok{color:#0a7d32;font-weight:600}#raP .er{color:#b3261e;font-weight:600}`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const btn = document.createElement("button"); btn.id = "raBtn"; btn.textContent = "جوجل";
const p = document.createElement("div"); p.id = "raP";
document.body.appendChild(btn); document.body.appendChild(p);
const esc = (t) => String(t).replace(/[<>&]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c]));
const msg = (t, cls) => { const d = p.querySelector("#raMsg"); if (d) { d.className = cls || ""; d.textContent = t; } };
async function render() {
  const vault = await A.hasVault();
  const locked = A.locked();
  let tok = null;
  if (vault && !locked) tok = await A.getToken().catch(() => null);
  let h = "<h3>ربط جوجل</h3>";
  if (A.isPlaceholder()) {
    h += `<div class="warn">لسه محتاج الـClient ID من مشروع جوجل بتاعك. حط الرابط ده في خانة Redirect URI بالحرف:</div><code>${esc(A.redirectUri())}</code><input id="raCid" placeholder="...apps.googleusercontent.com"><button id="raSaveCid">حفظ</button>`;
  } else if (!vault) {
    h += `<div class="warn">كلمة السر دي بتقفل توكن جوجل على جهازك. <b>مفيش طريقة نرجّعها لو نسيتها</b> — ولو ضاعت، هتحتاج توصل جوجل من الأول.</div>
      <input id="raPass" type="password" placeholder="كلمة سر جديدة (٦ حروف على الأقل)"><button id="raCreate">اعمل الخزنة</button>`;
  } else if (locked) {
    h += `<div>الخزنة مقفولة. اكتب كلمة السر.</div><input id="raPass" type="password" placeholder="كلمة السر"><button id="raUnlock">افتح</button>`;
  } else if (!tok) {
    h += `<div>الخزنة مفتوحة. لسه جوجل مش موصول.</div><button id="raConnect">اربط جوجل</button>`;
  } else {
    h += `<div class="ok">جوجل موصول${tok.email ? " — " + esc(tok.email) : ""}</div><button id="raOff" class="g">افصل</button>`;
  }
  h += `<div id="raMsg"></div>`;
  p.innerHTML = h;
  const on = (id, fn) => { const e = p.querySelector("#" + id); if (e) e.onclick = async () => { try { await fn(); await render(); } catch (err) { msg(err.message || String(err), "er"); } }; };
  on("raSaveCid", async () => { localStorage.setItem("rambo.gcid", p.querySelector("#raCid").value.trim()); msg("اتحفظ", "ok"); });
  on("raCreate", async () => { await A.createVault(p.querySelector("#raPass").value); msg("الخزنة اتعملت", "ok"); });
  on("raUnlock", async () => { await A.unlockVault(p.querySelector("#raPass").value); msg("اتفتحت", "ok"); });
  on("raConnect", () => A.connect());
  on("raOff", async () => { await A.disconnect(); msg("اتفصل", "ok"); });
}
btn.onclick = async () => { p.style.display = p.style.display === "block" ? "none" : "block"; if (p.style.display === "block") await render(); };
A.handleRedirect().then(r => { if (r && r.ok) { if (r.stored) { p.style.display = "block"; render(); } else { p.style.display = "block"; render(); msg("جوجل اتوصل، بس الخزنة مقفولة — اعمل كلمة سر عشان يتحفظ", "warn"); } } else if (r && r.error) { p.style.display = "block"; render().then(() => msg("الربط مكمّلش: " + r.error, "er")); } }).catch(() => {});
})();

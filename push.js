"use strict";
/* تفعيل الإشعارات على الجهاز: service worker + اشتراك Web Push.
   الاشتراك بيتسجل على سيرفر رامبو (الـWorker)، والمفاتيح بتتولد هناك وتتخزن في KV. */
(function () {
  const CF = "https://rambo-ai2.ramy-1986-2030.workers.dev";
  const st = () => document.getElementById("pushState");
  const btn = () => document.getElementById("bPush");
  const tbtn = () => document.getElementById("bPushTest");
  const set = (t) => { const e = st(); if (e) e.textContent = t; };
  const b64u = (s) => {
    const p = String(s).replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(p + "=".repeat((4 - (p.length % 4)) % 4));
    const u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return u;
  };
  const isiOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const standalone = () => (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;

  async function currentSub() {
    if (!("serviceWorker" in navigator)) return null;
    const r = await navigator.serviceWorker.getRegistration("./");
    if (!r) return null;
    try { return await r.pushManager.getSubscription(); } catch (e) { return null; }
  }

  async function enable() {
    if (!window.isSecureContext) return set("الإشعارات محتاجة اتصال آمن (https).");
    if (!("serviceWorker" in navigator) || !("PushManager" in window))
      return set("المتصفح ده مش بيدعم الإشعارات. على الآيفون: ضيف رامبو على الشاشة الرئيسية وافتحه من الأيقونة، وبعدها فعّل من هنا.");
    if (isiOS && !standalone())
      return set("على الآيفون: ضيف رامبو على الشاشة الرئيسية الأول (زر المشاركة ← إضافة إلى الشاشة الرئيسية)، وبعدها افتحه من الأيقونة وفعّل الإشعارات من هنا.");
    set("بجهّز الإشعارات...");
    try {
      await navigator.serviceWorker.register("./sw.js", { scope: "./" });
      await navigator.serviceWorker.ready;
      const perm = await Notification.requestPermission();
      if (perm !== "granted") return set("مفيش إذن إشعارات. من إعدادات التليفون: الإشعارات ← رامبو ← اسمح.");
      const kr = await fetch(CF + "/push/key", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
      if (!kr.ok) return set("سيرفر الإشعارات مش جاهز دلوقتي. جرّب كمان شوية.");
      const kj = await kr.json();
      if (!kj || !kj.publicKey) return set("سيرفر الإشعارات رجّع رد غريب. جرّب تاني.");
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(kj.publicKey) });
      const r2 = await fetch(CF + "/push/sub", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ subscription: sub.toJSON() }) });
      if (!r2.ok) return set("الإذن اتاخد بس التسجيل على السيرفر فشل. جرّب تاني.");
      if (tbtn()) tbtn().hidden = false;
      set("الإشعارات مفعّلة على الجهاز ده. جرّبها بالزرار اللي تحت.");
    } catch (e) {
      set("حصل خطأ وأنا بفعّل الإشعارات: " + (e && e.message ? e.message : "مش معروف"));
    }
  }

  async function test() {
    set("ببعت إشعار تجريبي...");
    try {
      const r = await fetch(CF + "/push/send", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: "رامبو", body: "إشعار تجريبي: لو الرسالة دي وصلت على تليفونك يبقى الإشعارات شغالة.", url: "./cloud.html", tag: "rambo-test" })
      });
      const j = await r.json().catch(() => ({}));
      if (j && j.sent) set("اتبعت لـ " + j.sent + " جهاز. لو مظهرتش، راجع إذن الإشعارات في إعدادات التليفون.");
      else if (j && j.subs) set("مفيش أجهزة مسجلة تقبل الإرسال. اضغط «فعّل الإشعارات» تاني.");
      else set("السيرفر مردش صح: " + ((j && j.error) || "جرّب تاني"));
    } catch (e) {
      set("الإرسال فشل: " + (e && e.message ? e.message : "مش معروف"));
    }
  }

  function wire() {
    if (!btn()) return;
    btn().onclick = () => { enable(); };
    if (tbtn()) tbtn().onclick = () => { test(); };
    currentSub().then((s) => {
      if (s) { if (tbtn()) tbtn().hidden = false; set("الإشعارات مفعّلة على الجهاز ده."); }
    }).catch(() => {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
})();

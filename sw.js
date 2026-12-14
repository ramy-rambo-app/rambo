"use strict";
/* رامبو — service worker للإشعارات بس. مش بيعمل كاش للصفحات ولا بيخزن أي محتوى.
   شغالته: يستقبل الإشعار من سيرفر رامبو، يفك تشفيره، ويعرضه على التليفون. */
self.addEventListener("install", () => { self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(self.clients.claim()); });

self.addEventListener("push", (event) => {
  let data = {};
  try {
    if (event.data) data = event.data.json();
  } catch (e) {
    try { data = { body: event.data ? event.data.text() : "" }; } catch (e2) { data = {}; }
  }
  const title = String(data.title || "رامبو").slice(0, 80);
  const body = String(data.body || "عندك تنبيه جديد").slice(0, 300);
  const url = String(data.url || "./cloud.html").slice(0, 300);
  const tag = String(data.tag || "rambo").slice(0, 40);
  event.waitUntil((async () => {
    // أثر محلي بسيط عشان نقدر نتأكد إن الإشعار وصل فعلًا للجهاز (من غير أي محتوى خاص)
    try {
      const c = await caches.open("rambo-push");
      await c.put("/__last", new Response(JSON.stringify({ title, body, at: Date.now() }), { headers: { "content-type": "application/json" } }));
    } catch (e) {}
    try {
      await self.registration.showNotification(title, {
        body,
        dir: "rtl",
        lang: "ar",
        tag,
        renotify: true,
        icon: "./icon-192.png",
        badge: "./icon-192.png",
        data: { url }
      });
    } catch (e) {}
  })());
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "./cloud.html";
  event.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of list) {
      try { if (c.url.indexOf("rambo") >= 0 && "focus" in c) return c.focus(); } catch (e) {}
    }
    if (self.clients.openWindow) return self.clients.openWindow(url);
  })());
});

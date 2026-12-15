/* حارس النسخة: بيقارن نسخة الصفحة بالنسخة اللي على السيرفر، ولو فيه أحدث بيحدّث الصفحة مرة واحدة.
   ليه ملف منفصل؟ لأن سياسة الأمان (CSP) في الصفحة بتمنع السكربتات المضمّنة (inline). */
(function () {
  try {
    function metaVer() {
      var m = document.querySelector('meta[name="rambo-ver"]');
      return m ? String(m.content || "").trim() : "";
    }
    function textVer() {
      var m = (document.body && document.body.innerText || "").match(/نسخة\s+([0-9.]+)/);
      return m ? m[1] : "";
    }
    function syncFooter() {
      try {
        var m = document.querySelector('meta[name="rambo-ver"]');
        if (!m) return;
        var v = String(m.content || "").trim();
        if (!v) return;
        var walk = document.querySelectorAll("div,span,p,small,footer");
        for (var i = 0; i < walk.length; i++) {
          var t = walk[i].textContent || "";
          if (t.indexOf("نسخة ") === 0 && t.length < 60) { walk[i].textContent = "نسخة " + v + " — " + (t.split("—")[1] || "").trim(); }
        }
      } catch (e) {}
    }
    function run(tries) {
      var cur = metaVer() || textVer();
      if (!cur && tries > 0) { setTimeout(function () { run(tries - 1); }, 600); return; }
      fetch("ver.txt?t=" + Date.now(), { cache: "no-store" })
        .then(function (r) { return r.text(); })
        .then(function (txt) {
          var v = (txt || "").trim();
          if (!/^[0-9.]+$/.test(v)) return;
          if (!cur || v === cur) return;
          var key = "rambo.ver.try." + v;
          var tried = false;
          try { tried = !!sessionStorage.getItem(key); } catch (e) {}
          if (tried) {
            try {
              var b = document.createElement("div");
              b.style.cssText = "position:fixed;bottom:8px;left:8px;right:8px;z-index:9999;background:#123;color:#fff;padding:10px 12px;border-radius:10px;font:14px system-ui;direction:rtl";
              b.textContent = "فيه نسخة أحدث (" + v + ") — اقفل الصفحة وافتحها تاني عشان تاخدها.";
              document.body.appendChild(b);
            } catch (e) {}
            return;
          }
          try { sessionStorage.setItem(key, "1"); } catch (e) {}
          // مسار جديد لكل نسخة: GitHub Pages بيكاش الـHTML بالمسار، فالـquery لوحدها مش كفاية
          location.replace("cloud-" + v + ".html");
        })
        .catch(function () {});
    }
    setTimeout(function () { syncFooter(); run(6); }, 400);
  } catch (e) {}
})();

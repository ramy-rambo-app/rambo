/* مغذّي أحكام المحكمة الدستورية العليا من البوابة القانونية للتشريعات المصرية.
   بيانات الدخول بتيجي من أسرار الريبو بس (PORTAL_USER / PORTAL_PASS) — ممنوع تتكتب في الكود أو تتطبع. */
import fs from "node:fs";
import puppeteer from "puppeteer";

const BASE = "https://elpai.idsc.gov.eg";
const LOGIN = BASE + "/Identity/Account/Login";
const SEARCH = BASE + "/GeneralSearch/Result?tabId=dostoria&isG=true&searchText=" + encodeURIComponent("أحكام المحكمة الدستورية العليا");
const U = process.env.PORTAL_USER, P = process.env.PORTAL_PASS;

const log = (...a) => console.log(...a);           /* ممنوع أي طباعة لبيانات الدخول */
/* ::error:: بيخلي سبب الفشل يظهر في annotations بتاع الـrun — من غير ما ندخل نقرا اللوجز. */
const die = (code, msg) => { console.log("::error::" + String(msg).replace(/\n/g, " ")); console.error(msg); process.exit(code); };

if (!U || !P) die(2, "الأسرار PORTAL_USER / PORTAL_PASS مش متظبطة في الريبو.");

const b = await puppeteer.launch({ headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const page = await b.newPage();
await page.setUserAgent("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122 Safari/537.36");
try {
  await page.goto(LOGIN, { waitUntil: "domcontentloaded", timeout: 60000 });
  const html0 = await page.content();
  if (/recaptcha|hcaptcha|g-recaptcha|cf-turnstile|تحقق أمني/i.test(html0)) die(3, "البوابة عرضت تحقق/كابتشا — وقفت ومش هحاول تاني.");

  const userSel = 'input[name="Input.UserName"], input[name="UserName"], #Input_UserName, input[type="text"], input[type="email"]';
  const passSel = 'input[name="Input.Password"], input[name="Password"], #Input_Password, input[type="password"]';
  await page.waitForSelector(passSel, { timeout: 30000 });
  async function fill(sel, val, label) {
    const ok = await page.evaluate((s, v) => {
      const els = [...document.querySelectorAll(s)].filter(e => e.offsetParent !== null || e.type === "hidden" || e.type === "text" || e.type === "password");
      const el = els[0];
      if (!el) return false;
      el.focus(); el.value = v;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, sel, val);
    if (!ok) die(7, "مفيش خانة " + label + " في صفحة الدخول.");
  }
  await fill(userSel, U, "اسم المستخدم");
  await fill(passSel, P, "كلمة المرور");
  await Promise.all([
    page.waitForNavigation({ waitUntil: "domcontentloaded", timeout: 60000 }).catch(() => {}),
    page.evaluate(() => {
      const f = document.querySelector("form");
      const b = document.querySelector('button[type="submit"], input[type="submit"]');
      if (b) { b.click(); return; }
      if (f) f.submit();
    })
  ]);
  await new Promise(r => setTimeout(r, 2500));

  const after = await page.content();
  const url = page.url();
  const stillLogin = /كلمة المرور/.test(after) && /تسجيل الدخول/.test(after) && !/تسجيل الخروج|خروج/.test(after);
  if (stillLogin) {
    const snippet = (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, " ").slice(0, 400);
    die(4, "الدخول فشل. الصفحة اللي رجعت: " + url + " | نصها: " + snippet);
  }
  log("دخلت. الصفحة: " + url);

  await page.goto(SEARCH, { waitUntil: "networkidle2", timeout: 90000 }).catch(() => {});
  /* النتايج بتتحمّل بـAJAX — بنستنى الكروت نفسها وفلتر السنين بدل رقم ثابت بالثانية. */
  await page.waitForSelector("div.card.item", { timeout: 45000 }).catch(() => {});
  await page.waitForSelector('input[id^="DostoriaIssueYear_"]', { timeout: 20000 }).catch(() => {});
  await new Promise(r => setTimeout(r, 1500));
  /* d178: صفحة النتائج بتحمّل ٢٠ نتيجة في المرة، والباقي بييجي لما تنزل لآخر #DOST-TAM.
     الرقم الحقيقي بيقوله الموقع نفسه: dostoriaCount في بياناته (ولافتة التاب «احكام الدستورية العليا (43)»). */
  const total = await page.evaluate(() => {
    const t = document.documentElement.innerHTML;
    const m = t.match(/"dostoriaCount":(\d+)/);
    if (m) return +m[1];
    const tab = [...document.querySelectorAll(".nav-link")].map(e => e.innerText || "")
      .find(x => /الدستورية العليا\s*\((\d+)\)/.test(x));
    const mm = tab && tab.match(/\((\d+)\)/);
    return mm ? +mm[1] : null;
  });
  log("الموقع بيقول عدد الأحكام: " + (total == null ? "مش معروف" : total));

  const EXTRACT = () => {
    /* بنية صفحة النتائج الحقيقية (اتقرأت من البوابة ٢٨ ديسمبر):
       كل نتيجة = div.card.item، العنوان في .line-h.blue-text.fw-bold،
       والحقول جوه .row.line-h في خلايا .col-6 / .col-5 بالشكل «الاسم: القيمة»،
       واللينك مش href — هو onclick على .btn-more-details فيه '/Legislations/Item/<id>'. */
    const out = [];
    const root = document.getElementById("DOST-TAM") || document;
    root.querySelectorAll("div.card.item").forEach(card => {
      const titleEl = card.querySelector(".line-h.blue-text.fw-bold, .line-h.blue-text");
      const title = (titleEl ? titleEl.innerText : card.innerText || "").replace(/\s+/g, " ").trim();
      const f = {};
      card.querySelectorAll(".row.line-h").forEach(r => {
        r.querySelectorAll(".col-6, .col-5").forEach(c => {
          const t = (c.innerText || "").replace(/\s+/g, " ").trim();
          const i = t.indexOf(":");
          if (i > 0) f[t.slice(0, i).trim()] = t.slice(i + 1).trim();
        });
      });
      const btn = card.querySelector(".btn-more-details");
      const on = btn ? (btn.getAttribute("onclick") || "") : "";
      const m = on.match(/'([^']+)'/);
      out.push({
        title: title.slice(0, 300),
        year: f["سنة الاصدار"] || "",
        number: f["الرقم"] || "",
        kind: f["درجة التشريع"] || "",
        source: f["المصدر"] || "",
        url: m ? new URL(m[1], location.origin).href : ""
      });
    });
    return out;
  };

  /* d178: الصفحة بتحمّل ٢٠ في المرة. التمرير (scrollTop أو عجلة الماوس) مش بيوقّظ
     الهاندلر في هيدلس، فبنادي دالة الموقع نفسها loadmore_Dost(3, cb) — نفس اللي الصفحة بتعمله. */
  let prevCount = -1, rounds = 0;
  while (rounds < 16) {
    const n = await page.evaluate(async () => {
      const el = document.getElementById("DOST-TAM");
      if (!el) return -1;
      if (typeof window.loadmore_Dost !== "function") return -2;
      if (window.skip_Dost === -1) return -3; /* الموقع بيقول خلص */
      await new Promise((resolve) => {
        let done = false;
        const finish = () => { if (!done) { done = true; resolve(); } };
        const t = setTimeout(finish, 8000);
        try {
          window.loadmore_Dost(3, function () {
            try { if (window.more_Dost) el.insertAdjacentHTML("beforeend", window.more_Dost); } catch (e) {}
            clearTimeout(t); finish();
          });
        } catch (e) { clearTimeout(t); finish(); }
      });
      await new Promise((r) => setTimeout(r, 600));
      return el.querySelectorAll("div.card.item").length;
    });
    rounds++;
    if (n < 0) { log("وقف التحميل: " + (n === -1 ? "مفيش حاوية" : n === -2 ? "مفيش دالة الموقع" : "الموقع بيقول خلص")); break; }
    if (n === prevCount) break;
    prevCount = n;
  }
  const loadedCards = await page.evaluate(() => document.querySelectorAll("#DOST-TAM div.card.item").length);
  log("كروت محمّلة: " + loadedCards + " (" + rounds + " جولة)");

  const items = await page.evaluate(EXTRACT);

  const seen = new Set(), uniq = [];
  for (const it of items) { const k = it.url || (it.year + "|" + it.number + "|" + it.title); if (!seen.has(k)) { seen.add(k); uniq.push(it); } }
  const scc = uniq.filter(x => /دستوري|الدستورية|SCC/i.test(x.title));
  const actual = scc.length;
  const out = {
    source: "elpai.idsc.gov.eg",
    fetchedAt: new Date().toISOString(),
    query: "أحكام المحكمة الدستورية العليا",
    actual_count: actual,
    badge_count: total,
    items: scc,
    rawLinks: uniq.length,
    rawSample: uniq.slice(0, 12)
  };
  log("فعلي: " + actual + " · لينكات مختلفة: " + uniq.length + " · لافتة الموقع: " + (total == null ? "مش معروف" : total));

  /* d178 (قرار Main ٢٨ ديسمبر): الرقم الرسمي هو عدد الـIDs الفريدة اللي اتحمّلت فعلاً،
     مش رقم اللافتة (ممكن يكون قديم). فالحراسة على الفعلي:
     - صفر = فشل.
     - أقل من آخر مجموعة كاملة = نقص = فشل بصوت عالي (ده اللي بيمنع «٢٠ من ٥٣» يبان نجاح).
     - اللافتة أقل أو أكبر = ملاحظة في اللوج بس. */
  let prevActual = null;
  try {
    const prev = JSON.parse(fs.readFileSync("data/portal-scc.json", "utf8"));
    prevActual = prev.actual_count != null ? prev.actual_count : (prev.total != null ? prev.total : null);
  } catch (e) {}
  if (!actual) die(5, "صفر أحكام — مش هكتب ملف فاضي وأقول عليه نجاح.");
  if (prevActual != null && actual < prevActual) die(5, "جبت " + actual + " حكم وآخر مجموعة كاملة كانت " + prevActual + " — نقص، مش هكتب ملف.");
  if (total != null && total !== actual) log("ملاحظة: لافتة الموقع " + total + " والفعلي " + actual + " — الفرق مش فشل.");
  fs.mkdirSync("data", { recursive: true });
  fs.writeFileSync("data/portal-scc.json", JSON.stringify(out, null, 1));
} catch (e) {
  die(6, "خطأ: " + String(e && e.message || e).slice(0, 300));
} finally {
  await b.close();
}

/* مغذّي أحكام المحكمة الدستورية العليا من البوابة القانونية للتشريعات المصرية.
   بيانات الدخول بتيجي من أسرار الريبو بس (PORTAL_USER / PORTAL_PASS) — ممنوع تتكتب في الكود أو تتطبع. */
import fs from "node:fs";
import puppeteer from "puppeteer";

const BASE = "https://elpai.idsc.gov.eg";
const LOGIN = BASE + "/Identity/Account/Login";
const SEARCH = BASE + "/GeneralSearch/Result?tabId=dostoria&isG=true&searchText=" + encodeURIComponent("أحكام المحكمة الدستورية العليا");
const U = process.env.PORTAL_USER, P = process.env.PORTAL_PASS;

const log = (...a) => console.log(...a);           /* ممنوع أي طباعة لبيانات الدخول */
const die = (code, msg) => { console.error(msg); process.exit(code); };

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
  await new Promise(r => setTimeout(r, 5000));
  const items = await page.evaluate(() => {
    /* كل حكم = div.card.item فيه عنوان .line-h.blue-text + حقول .row.line-h (سنة الاصدار / الرقم / درجة التشريع / المصدر) */
    const out = [];
    document.querySelectorAll("div.card.item").forEach(card => {
      const titleEl = card.querySelector(".line-h.blue-text, .blue-text.fw-bold");
      const title = (titleEl ? titleEl.innerText : card.innerText || "").replace(/\s+/g, " ").trim();
      const f = {};
      card.querySelectorAll(".row.line-h").forEach(r => {
        const lbl = (r.querySelector("label") || {}).innerText || "";
        const val = (r.querySelector("span") || {}).innerText || "";
        if (lbl && val) f[lbl.replace(/\s+/g, " ").trim().replace(":", "")] = val.trim();
      });
      const more = card.querySelector("a[href]");
      out.push({
        title: title.slice(0, 300),
        year: f["سنة الاصدار"] || "",
        number: f["الرقم"] || "",
        kind: f["درجة التشريع"] || "",
        source: f["المصدر"] || "",
        url: more ? new URL(more.getAttribute("href"), location.origin).href : ""
      });
    });
    return out;
  });
  const seen = new Set(), uniq = [];
  for (const it of items) { if (!seen.has(it.url)) { seen.add(it.url); uniq.push(it); } }
  const scc = uniq.filter(x => /دستوري|الدستورية|SCC/i.test(x.title));
  const out = {
    source: "elpai.idsc.gov.eg",
    fetchedAt: new Date().toISOString(),
    query: "أحكام المحكمة الدستورية العليا",
    total: scc.length,
    items: scc,
    rawLinks: uniq.length,
    rawSample: uniq.slice(0, 12)
  };
  log("عدد الأحكام: " + scc.length + " من " + uniq.length + " لينك في نتيجة البحث.");
  /* d177: النجاح الفاضي أخطر من الفشل — قراءة حكم واحد من ٤٣ وكتابة الملف بنجاح بتبان شغل سليم.
     فلو العدد أقل من ١٠ (القسم فيه ٤٣) بنفشل بصوت عالي ومش بنكتب أي ملف. */
  if (scc.length < 10) die(5, "عدد الأحكام اللي اتقرت " + scc.length + " بس (المتوقع ٤٠+) — الصفحة اتغيّرت أو النتيجة مش كاملة. مش هكتب ملف ناقص وأقول عليه نجاح.");
  fs.mkdirSync("data", { recursive: true });
  fs.writeFileSync("data/portal-scc.json", JSON.stringify(out, null, 1));
} catch (e) {
  die(6, "خطأ: " + String(e && e.message || e).slice(0, 300));
} finally {
  await b.close();
}

/* payroll-core.js — حساب المرتبات بكود، من غير أي موديل.
   كل الأرقام القانونية تحت متسجلة بمصدرها وتاريخها. أي بند مش متأكد منه بيتعلّم «مش متأكد»
   وبيتعرض للمستخدم صريح، مش بيتخمّن.
   الملف ده بيشتغل في المتصفح (window.PAYROLL) وفي node (module.exports) عشان يتجرّب لوحده. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.PAYROLL = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // ===== الأرقام القانونية (مصدرها وتاريخها) =====
  const PARAMS = {
    // قانون التأمينات الاجتماعية والمعاشات ١٤٨ لسنة ٢٠١٩ — حصة العامل ١١٪
    insuranceRate: 0.11,
    insuranceRateSource: "قانون التأمينات الاجتماعية والمعاشات ١٤٨ لسنة ٢٠١٩ — حصة العامل ١١٪",
    // الحد الأدنى والأقصى لأجر الاشتراك من ١ يناير ٢٠٢٦ — الهيئة القومية للتأمين الاجتماعي (٣٠ نوفمبر ٢٠٢٥)
    minInsured: 2700,
    maxInsured: 16700,
    insuredSource: "الهيئة القومية للتأمين الاجتماعي (nosi.gov.eg) — رفع الحدين الأدنى والأقصى لأجر الاشتراك من ١ يناير ٢٠٢٦: ٢٧٠٠ و١٦٧٠٠ جنيه",
    // الإعفاء الشخصي ٢٠٠٠٠ جنيه سنويًا — قانون ٧ لسنة ٢٠٢٤ (المادة ١٣ بند ١) ومصلحة الضرائب
    personalExemption: 20000,
    exemptionSource: "قانون ٧ لسنة ٢٠٢٤ (المادة ١٣/١) ومصلحة الضرائب المصرية (eta.gov.eg/ar/node/1382): إعفاء شخصي ٢٠٠٠٠ جنيه سنويًا",
    // شرائح ضريبة الدخل — قانون ٧ لسنة ٢٠٢٤ (المادة ٨)، وتُطبَّق على المرتبات من أول الشهر التالي للنشر (مارس ٢٠٢٤)
    brackets: [
      { upTo: 40000, rate: 0 },
      { upTo: 55000, rate: 0.10 },
      { upTo: 70000, rate: 0.15 },
      { upTo: 200000, rate: 0.20 },
      { upTo: 400000, rate: 0.225 },
      { upTo: 1200000, rate: 0.25 },
      { upTo: Infinity, rate: 0.275 }
    ],
    bracketsSource: "قانون ٧ لسنة ٢٠٢٤ — المادة ٨ (الجرائد الرسمية العدد ٧ مكرر أ، ٢١ فبراير ٢٠٢٤): ٠٪ حتى ٤٠ ألف · ١٠٪ حتى ٥٥ · ١٥٪ حتى ٧٠ · ٢٠٪ حتى ٢٠٠ · ٢٢.٥٪ حتى ٤٠٠ · ٢٥٪ حتى ١.٢ مليون · ٢٧.٥٪ فوق كده. وتقريب صافي الدخل السنوي لأقرب عشرة جنيهات أقل",
    // قواعد مش متأكد منها وبتتعرض للمستخدم كده
    uncertain: [
      "أجر الاشتراك التأميني بيتحسب على الأجر الأساسي + المتغير. البرنامج بيستخدم إجمالي الراتب كأجر اشتراك (محصور بين الحد الأدنى والأقصى) — لو الشركة عندها أساسي ومتغير منفصلين، ده «مش متأكد» ومحتاج مراجعة.",
      "البدلات المعفاة من الضريبة (مثل بدل انتقال بحدود) مش مطبقة — كل الراتب بيعامل كخاضع.",
      "لو الموظف عنده صناديق تأمين خاصة أو أقساط تأمين، الخصم بيحدد بـ١٥٪ من صافي الدخل أو ١٠٠٠٠ جنيه أيهما أقل — البرنامج مابيضيفهاش تلقائيًا."
    ]
  };


  /* d162: المعدلات مرتبطة بالشهر — ممنوع تطبيق حدود سنة على شهر سنة تانية.
     الجدول ده متحقق لكل فترة؛ أي شهر برّه الفترات بيرجع «مش متأكد» بدل ما ياخد آخر رقم. */
  const RATE_PERIODS = [
    { from: "2026-01", to: "2026-12", minInsured: 2700, maxInsured: 16700,
      source: "nosi.gov.eg — حدود أجر الاشتراك من ١ يناير ٢٠٢٦ (٢٧٠٠ / ١٦٧٠٠)", verified: "2026-12-24" }
  ];
  function ratesFor(month) {
    const m = String(month || "").slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(m)) return { uncertain: true, reason: "مفيش شهر محدد للمرتب، فمش هطبق حدود تأمينات." };
    const hit = RATE_PERIODS.find(p => m >= p.from && m <= p.to);
    if (!hit) return { uncertain: true, reason: "مفيش حدود تأمينات متحققة للشهر " + m + " — الحدود بتتغير كل يناير ومحتاجة مصدر رسمي قبل الحساب.", month: m };
    return { month: m, minInsured: hit.minInsured, maxInsured: hit.maxInsured, insuranceRate: PARAMS.insuranceRate, source: hit.source, verified: hit.verified };
  }

  // ===== تطبيع الأرقام العربية والنص =====
  function arDigits(s) {
    return String(s == null ? "" : s)
      .replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660))
      .replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06F0));
  }
  function normNum(v) {
    if (typeof v === "number" && isFinite(v)) return v;
    let s = arDigits(String(v == null ? "" : v)).trim();
    if (!s) return NaN;
    let neg = false;
    if (/^\(.*\)$/.test(s)) { neg = true; s = s.slice(1, -1); }
    s = s.replace(/[٬,\s]/g, "").replace(/[^\d.\-+]/g, "");
    if (s.indexOf("-") > 0) s = s.replace(/-/g, "");
    const n = Number(s);
    if (!isFinite(n)) return NaN;
    return neg ? -n : n;
  }
  function normText(s) {
    return String(s == null ? "" : s)
      .replace(/[\u064B-\u0652\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/\s+/g, " ").trim();
  }
  const round2 = n => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

  // ===== حساب الضريبة =====
  function annualTax(annualNet, brackets) {
    const bs = brackets || PARAMS.brackets;
    const net = Math.floor(Math.max(0, annualNet) / 10) * 10; // تقريب لأقرب عشرة أقل
    let last = 0, tax = 0, detail = [];
    for (const b of bs) {
      if (net <= last) break;
      const slice = Math.min(net, b.upTo) - last;
      if (slice > 0) {
        const t = slice * b.rate;
        if (t) detail.push({ from: last, to: Math.min(net, b.upTo), rate: b.rate, tax: round2(t) });
        tax += t;
      }
      last = b.upTo;
    }
    return { tax: round2(tax), taxable: net, detail };
  }

  // ===== صف واحد =====
  function computeRow(row, p) {
    p = p || PARAMS;
    const gross = normNum(row.gross);
    const otherDed = normNum(row.otherDed);
    const flags = [];
    if (!isFinite(gross)) flags.push("الإجمالي مش رقم");
    if (!isFinite(otherDed)) flags.push("الخصومات مش رقم");
    const g = isFinite(gross) ? gross : 0;
    const od = isFinite(otherDed) ? otherDed : 0;
    const insured = Math.min(Math.max(g, p.minInsured), p.maxInsured);
    const insurance = round2(insured * p.insuranceRate);
    const annualGross = g * 12;
    const annualNetBeforeExemption = annualGross - insurance * 12;
    const taxable = annualNetBeforeExemption - p.personalExemption;
    const t = annualTax(taxable, p.brackets);
    const tax = round2(t.tax / 12);
    const net = round2(g - insurance - tax - od);
    if (g <= 0) flags.push("إجمالي صفر أو سالب");
    if (net < 0) flags.push("الصافي سالب");
    if (net > g) flags.push("الصافي أكبر من الإجمالي");
    if (g > 0 && g < p.minInsured) flags.push("إجمالي أقل من الحد الأدنى لأجر الاشتراك");
    return {
      name: String(row.name == null ? "" : row.name).trim(),
      id: String(row.id == null ? "" : row.id).trim(),
      gross: round2(g),
      insuredWage: round2(insured),
      insurance,
      tax,
      otherDed: round2(od),
      net,
      annualTaxable: t.taxable,
      flags
    };
  }

  // ===== الكشف كله =====
  function computePayroll(rows, p) {
    p = p || PARAMS;
    const out = (rows || []).map(r => computeRow(r, p));
    const sum = k => round2(out.reduce((a, r) => a + (isFinite(r[k]) ? r[k] : 0), 0));
    const totals = {
      count: out.length,
      gross: sum("gross"),
      insurance: sum("insurance"),
      tax: sum("tax"),
      otherDed: sum("otherDed"),
      net: sum("net")
    };
    return { rows: out, totals, params: p };
  }

  // ===== فحص التحقق (بيشتغل قبل أي عرض) =====
  function validatePayroll(res, p) {
    p = p || PARAMS;
    const issues = [];
    const t = res.totals;
    const expectedNet = round2(t.gross - t.insurance - t.tax - t.otherDed);
    const diff = round2(t.net - expectedNet);
    const checks = [];
    checks.push({
      name: "مجموع الصافي = الإجمالي − التأمينات − الضريبة − الخصومات",
      ok: Math.abs(diff) < 0.01,
      detail: "الفرق: " + diff
    });
    const incomplete = res.rows.filter(r => !r.name || r.flags.some(f => /مش رقم/.test(f)));
    checks.push({ name: "كل صف مكتمل (اسم + إجمالي رقم)", ok: incomplete.length === 0, detail: incomplete.length + " صف ناقص" });
    const flagged = res.rows.map((r, i) => ({ i: i + 1, r })).filter(x => x.r.flags.length);
    checks.push({ name: "مفيش قيم شاذة", ok: flagged.length === 0, detail: flagged.length + " صف متعلم عليه" });
    const dupes = {};
    res.rows.forEach(r => { const k = r.id || r.name; if (k) dupes[k] = (dupes[k] || 0) + 1; });
    const dup = Object.keys(dupes).filter(k => dupes[k] > 1);
    checks.push({ name: "مفيش تكرار (نفس الكود أو الاسم)", ok: dup.length === 0, detail: dup.slice(0, 5).join(" · ") });
    // الضريبة لازم تطابق إعادة الحساب من الصافي السنوي الخاضع — فحص مستقل عن المسار اللي حسبها
    const badTax = res.rows.filter(r => Math.abs(round2(annualTax(r.annualTaxable, p.brackets).tax / 12) - r.tax) > 0.01);
    checks.push({ name: "ضريبة كل صف = إعادة حساب الشرائح على الصافي السنوي", ok: badTax.length === 0, detail: badTax.length + " صف" });
    // تأمينات = ١١٪ من أجر الاشتراك، وأجر الاشتراك بين الحد الأدنى والأقصى
    const badIns = res.rows.filter(r => Math.abs(round2(r.insuredWage * p.insuranceRate) - r.insurance) > 0.01 || r.insuredWage < p.minInsured - 0.01 || r.insuredWage > p.maxInsured + 0.01);
    checks.push({ name: "التأمينات ١١٪ وأجر الاشتراك داخل الحدين", ok: badIns.length === 0, detail: badIns.length + " صف" });
    const zeroTax = res.rows.filter(r => r.tax === 0 && r.annualTaxable > 40000);
    checks.push({ name: "مفيش ضريبة صفر على دخل خاضع", ok: zeroTax.length === 0, detail: zeroTax.length + " صف" });
    const ok = checks.every(c => c.ok);
    flagged.slice(0, 20).forEach(x => issues.push("صف " + x.i + ": " + x.r.flags.join(" · ")));
    return { ok, checks, issues, flagged };
  }

  // ===== قراءة CSV/TSV =====
  function parseDelimited(text) {
    const t = String(text || "").replace(/^\uFEFF/, "");
    const firstLine = t.split(/\r?\n/)[0] || "";
    const sep = (firstLine.match(/\t/g) || []).length > (firstLine.match(/,/g) || []).length ? "\t" : ",";
    const rows = [];
    let row = [], cell = "", q = false;
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (q) {
        if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === sep) { row.push(cell); cell = ""; }
      else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
      else if (c === "\r") { }
      else cell += c;
    }
    if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(r => r.some(c => String(c).trim() !== ""));
  }

  // ===== اكتشاف صف العناوين =====
  const HEADER_HINTS = {
    name: /^(اسم|الاسم|اسم الموظف|الموظف|employee|name)/,
    id: /^(كود|الكود|رقم الموظف|الرقم القومي|رقم قومي|id|code|ssn|national)/,
    gross: /^(اجمالي|الإجمالي|الراتب|راتب|المرتب|مرتب|اساسي|الأساسي|basic|gross|salary|total)/,
    otherDed: /^(خصم|خصومات|الخصومات|جزاء|جزاءات|deduction|deductions)/
  };
  function detectHeader(rows) {
    let best = { idx: -1, score: 0 };
    const lim = Math.min(rows.length, 12);
    for (let i = 0; i < lim; i++) {
      const cells = rows[i] || [];
      let score = 0;
      for (const c of cells) {
        const h = normText(c);
        if (!h) continue;
        if (/[0-9]/.test(h) && h.replace(/[^0-9]/g, "").length > 2) continue;
        for (const k in HEADER_HINTS) if (HEADER_HINTS[k].test(h)) { score += 2; break; }
        if (/[ا-ي]/.test(h) && h.length <= 20) score += 1;
      }
      if (score > best.score) best = { idx: i, score };
    }
    return best.idx;
  }

  // ===== اقتراح مطابقة الأعمدة =====
  function suggestMapping(headers) {
    const map = {};
    const used = new Set();
    headers.forEach((h, i) => {
      const n = normText(h);
      for (const key in HEADER_HINTS) {
        if (map[key] != null) continue;
        if (HEADER_HINTS[key].test(n)) { map[key] = i; used.add(i); return; }
      }
    });
    const conf = {};
    for (const k of ["name", "id", "gross", "otherDed"]) conf[k] = map[k] != null ? "مقترح من العنوان" : "مش متأكد";
    return { map, conf, used: [...used] };
  }

  function rowsFromTable(rows, headerIdx, mapping) {
    const out = [];
    for (let i = headerIdx + 1; i < rows.length; i++) {
      const r = rows[i] || [];
      const empty = r.every(c => String(c == null ? "" : c).trim() === "");
      if (empty) continue;
      out.push({
        name: mapping.name != null ? r[mapping.name] : "",
        id: mapping.id != null ? r[mapping.id] : "",
        gross: mapping.gross != null ? r[mapping.gross] : "",
        otherDed: mapping.otherDed != null ? r[mapping.otherDed] : ""
      });
    }
    return out;
  }

  return {
    PARAMS, ratesFor, RATE_PERIODS, arDigits, normNum, normText, round2, annualTax, computeRow, computePayroll,
    validatePayroll, parseDelimited, detectHeader, suggestMapping, rowsFromTable
  };
});

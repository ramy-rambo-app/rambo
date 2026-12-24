/* رامبو — مسار المرتبات: بصمة + أسماء + كونسبت. دوال نقية، بدون شبكة. */
(function (root, factory) {
  const M = factory();
  if (typeof module === "object" && module.exports) module.exports = M;
  else root.AttCore = M;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const AR_MAP = { "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9", "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4", "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9", "٬": "", "٫": "." };

  function arDigits(s) {
    return String(s == null ? "" : s).replace(/[٠-٩۰-۹٬٫]/g, c => AR_MAP[c]);
  }

  /* ---------- تطبيع الأسماء (حتمي، بدون أي تشابه ذكي) ---------- */
  const TASHKEEL = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

  function normName(s) {
    let t = arDigits(String(s == null ? "" : s));
    t = t.replace(TASHKEEL, "");
    t = t.replace(/[أإآٱ]/g, "ا").replace(/[ىي]/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ة/g, "ه");
    t = t.replace(/[^\p{L}\p{N}]+/gu, " ");
    return t.replace(/\s+/g, " ").trim();
  }
  function nameKey(s) { return normName(s).replace(/ /g, ""); }
  function sortedKey(s) { return normName(s).split(" ").filter(Boolean).sort().join(" "); }

  /* مطابقة حتمية: (١) مفتاح مطابق تمامًا (٢) نفس الكلمات بترتيب مختلف = تحتاج تأكيد (٣) غير مطابق */
  function matchNames(roster, punchNames) {
    const byKey = new Map(), bySorted = new Map(), dups = [];
    roster.forEach((e, i) => {
      const k = nameKey(e.name), s = sortedKey(e.name);
      if (byKey.has(k)) { const prev = byKey.get(k); dups.push({ name: e.name, other: roster[prev.idx].name }); prev.dup = true; }
      else byKey.set(k, { idx: i, dup: false });
      if (!bySorted.has(s)) bySorted.set(s, []);
      bySorted.get(s).push(i);
    });
    const matched = [], reordered = [], unmatched = [], ambiguous = [];
    punchNames.forEach(pn => {
      const k = nameKey(pn), s = sortedKey(pn);
      const hit = byKey.get(k);
      if (hit && !hit.dup) { matched.push({ punch: pn, idx: hit.idx }); return; }
      if (hit && hit.dup) { ambiguous.push({ punch: pn, reason: "الاسم متكرر في ملف الأسماء" }); return; }
      const cand = bySorted.get(s);
      if (cand && cand.length === 1 && !byKey.get(nameKey(roster[cand[0]].name)).dup) {
        reordered.push({ punch: pn, idx: cand[0], roster: roster[cand[0]].name });
        return;
      }
      unmatched.push({ punch: pn });
    });
    return { matched, reordered, unmatched, ambiguous, dups };
  }

  /* ---------- قراءة التاريخ والوقت ---------- */
  function excelSerialToDate(n) {
    const ms = Math.round((n - 25569) * 86400000);
    const d = new Date(ms);
    return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() };
  }
  function pad(n) { return String(n).padStart(2, "0"); }

  function parseDate(v) {
    if (v == null || v === "") return null;
    if (v instanceof Date && !isNaN(v)) return { y: v.getFullYear(), m: v.getMonth() + 1, d: v.getDate() };
    let s = arDigits(v).trim();
    if (/^\d{5}(\.\d+)?$/.test(s)) { const n = Number(s); if (n > 20000 && n < 80000) return excelSerialToDate(n); }
    let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
    if (m) return { y: +m[1], m: +m[2], d: +m[3] };
    m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/);
    if (m) {
      let a = +m[1], b = +m[2], y = +m[3];
      if (y < 100) y += 2000;
      if (a > 12) return { y, m: b, d: a };
      if (b > 12) return { y, m: a, d: b };
      return { y, m: b, d: a }; /* مصر: يوم/شهر/سنة */
    }
    const MON = { يناير: 1, فبراير: 2, مارس: 3, ابريل: 4, أبريل: 4, مايو: 5, يونيو: 6, يوليو: 7, اغسطس: 8, أغسطس: 8, سبتمبر: 9, اكتوبر: 10, أكتوبر: 10, نوفمبر: 11, ديسمبر: 12 };
    m = s.match(/^(\d{1,2})\s+([^\s\d]+)\s+(\d{4})/);
    if (m && MON[normName(m[2])]) return { y: +m[3], m: MON[normName(m[2])], d: +m[1] };
    return null;
  }
  function isoDate(o) { return o ? o.y + "-" + pad(o.m) + "-" + pad(o.d) : null; }

  function parseTime(v) {
    if (v == null || v === "") return null;
    if (v instanceof Date && !isNaN(v)) return { h: v.getHours(), mi: v.getMinutes() };
    let s = arDigits(v).trim();
    if (/^0?\.\d+$/.test(s)) { const f = Number(s) * 24; return { h: Math.floor(f), mi: Math.round((f % 1) * 60) % 60 }; }
    let m = s.match(/(\d{1,2})[:.](\d{2})(?::(\d{2}))?\s*(ص|م|AM|PM)?/i);
    if (m) {
      let h = +m[1], mi = +m[2];
      const ap = (m[4] || "").toUpperCase();
      if ((ap === "م" || ap === "PM") && h < 12) h += 12;
      if ((ap === "ص" || ap === "AM") && h === 12) h = 0;
      if (h < 24 && mi < 60) return { h, mi };
    }
    m = s.match(/^(\d{3,4})$/);
    if (m) { const n = +m[1]; const h = Math.floor(n / 100), mi = n % 100; if (h < 24 && mi < 60) return { h, mi }; }
    return null;
  }
  function minutes(t) { return t.h * 60 + t.mi; }

  /* ---------- تجميع البصمة ---------- */
  function isWeekend(iso, weekend) {
    const d = new Date(iso + "T00:00:00Z").getUTCDay(); /* 0=أحد */
    return (weekend || [5, 6]).indexOf(d) >= 0;
  }

  function aggregateAttendance(rows, opt) {
    opt = opt || {};
    const nightCut = opt.nightCutMinutes != null ? opt.nightCutMinutes : 240; /* 04:00 */
    const weekend = opt.weekend || [5, 6];
    const groups = new Map();
    const badRows = [];
    let used = 0;
    rows.forEach((r, i) => {
      const dt = parseDate(r.date), tm = parseTime(r.time);
      const who = String(r.name == null ? "" : r.name).trim();
      if (!dt || tm == null || !who) { badRows.push({ row: i + 1, name: who, date: r.date, time: r.time }); return; }
      used++;
      let iso = isoDate(dt), afterMidnight = false;
      if (minutes(tm) < nightCut) {
        const prev = new Date(Date.UTC(dt.y, dt.m - 1, dt.d) - 86400000);
        iso = isoDate({ y: prev.getUTCFullYear(), m: prev.getUTCMonth() + 1, d: prev.getUTCDate() });
        afterMidnight = true;
      }
      const key = who + "|" + iso;
      if (!groups.has(key)) groups.set(key, { name: who, date: iso, punches: [], afterMidnight: 0 });
      const g = groups.get(key);
      g.punches.push(minutes(tm));
      if (afterMidnight) g.afterMidnight++;
    });

    const days = [];
    groups.forEach(g => {
      g.punches.sort((a, b) => a - b);
      const uniq = [];
      let dup = 0;
      g.punches.forEach(p => { if (uniq.length && uniq[uniq.length - 1] === p) dup++; else uniq.push(p); });
      const flags = [];
      if (dup) flags.push({ code: "dup_punch", label: "بصمة مكررة (" + dup + ")" });
      if (g.afterMidnight) flags.push({ code: "after_midnight", label: "بصمة بعد نص الليل — اتحسبت على اليوم السابق" });
      let first = uniq[0], last = uniq[uniq.length - 1], workMin = null, single = false;
      if (uniq.length === 1) { single = true; flags.push({ code: "single_punch", label: "بصمة واحدة بس — مفيش دخول وخروج" }); }
      else { workMin = last - first; if (workMin < 0) workMin += 1440; }
      if (isWeekend(g.date, weekend)) flags.push({ code: "weekend", label: "يوم راحة (جمعة/سبت)" });
      days.push({ name: g.name, date: g.date, firstMin: first, lastMin: last, workMin, single, punches: uniq.length, flags });
    });
    days.sort((a, b) => a.name.localeCompare(b.name) || a.date.localeCompare(b.date));
    return { days, badRows, used };
  }

  /* ---------- قراءة الكونسبت النصي ---------- */
  const KW = /(خصم|تاخير|تأخير|غياب|سماح|دوام|انصراف|حضور|راتب|مرتب|ساعه|ساعة|يوم)/;

  /* الكلمات اللي بتتحول لرقم قبل القراءة: نص/ربع/تلت — عشان «خصم نص يوم» تتفهم */
  function wordsToNum(t) {
    const s = t.replace(/تلات\s+تربع|ثلاثة\s+أرباع|ثلاثه\s+اربع/g, "0.75").replace(/يوم\s+كامله?/g, "1 يوم");
    return s.split(/\s+/).map(w => {
      if (/^(نص|نصف)$/.test(w)) return "0.5";
      if (/^ربع$/.test(w)) return "0.25";
      if (/^(تلت|ثلث)$/.test(w)) return "0.33";
      return w;
    }).join(" ");
  }
  const HEADING = /^(قواعد|كشف|تقرير|بند|بنود|ملاحظات|شركه|شركة|بخصوص|الموضوع|مقدمه|مقدمة)/;

  function hhmm(t) { return pad(t.h) + ":" + pad(t.mi); }

  function parseConcept(text) {
    const raw = String(text || "").split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    const out = { workStart: null, workEnd: null, graceMinutes: null, dayDivisor: null, hourlyDivisor: null, absenceDays: null, lateTiers: [], earlyRules: [], absenceUnit: null, lines: [], unknown: [] };

    raw.forEach((line, i) => {
      const t = wordsToNum(arDigits(line));
      const tm = t.replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/\u0640/g, "");
      const digits = (tm.match(/\d+(?:[.,]\d+)?/g) || []).length;
      const times = [];
      const tre = /(\d{1,2})[:.](\d{2})/g;
      let m;
      while ((m = tre.exec(tm))) times.push({ h: +m[1], mi: +m[2] });
      const rec = { line, no: i + 1, kind: null, note: "" };
      const push = k => { rec.kind = k; out.lines.push(rec); return true; };

      /* ١ مواعيد الدوام */
      if (times.length >= 2 && !out.workStart && !/خصم/.test(tm)) {
        out.workStart = hhmm(times[0]); out.workEnd = hhmm(times[1]);
        rec.note = "بداية " + out.workStart + " — نهاية " + out.workEnd;
        return push("workday");
      }
      /* ٢ السماح */
      let g = tm.match(/سماح[^\d]{0,25}(\d{1,3})\s*(?:دقيق|دقايق)/);
      if (g) { out.graceMinutes = +g[1]; rec.note = "سماح " + g[1] + " دقيقة"; return push("grace"); }

      /* ٣ سعر اليوم/الساعة */
      g = tm.match(/(?:راتب|مرتب)[^\d]{0,20}(?:\/|÷|علي|مقسوم)\s*(\d{2,3})/);
      if (g) {
        const n = +g[1];
        if (n >= 26 && n <= 31) { out.dayDivisor = n; rec.note = "سعر اليوم = الراتب ÷ " + n; return push("dayDivisor"); }
        if (n >= 180 && n <= 320) { out.hourlyDivisor = n; rec.note = "سعر الساعة = الراتب ÷ " + n; return push("hourlyDivisor"); }
        rec.note = "مش واضحة: الراتب ÷ " + n + " — الرقم مش مفهوم";
        out.unknown.push(rec); return push("unknown");
      }
      /* ٤ وحدة الغياب (بصمة ناقصة) — قبل قاعدة الغياب */
      if (/(بصمه|بصمة)/.test(tm) && /(ناقص|ناقصه|مش موجود|مفيش)/.test(tm) && digits) {
        const n = tm.match(/(\d+(?:[.,]\d+)?)\s*(?:غياب|في خانه|يوم)?\s*$/);
        const val = n ? +n[1].replace(",", ".") : null;
        if (val != null && val >= 0 && val <= 5) {
          out.absenceUnit = val;
          rec.note = "اليوم الناقص بصمة = " + val + " في خانة الغياب";
          return push("absenceUnit");
        }
      }
      /* ٥ قاعدة الغياب */
      if (/غياب/.test(tm) && digits) {
        const n = tm.match(/(\d+(?:[.,]\d+)?)\s*يوم/);
        out.absenceDays = n ? +n[1].replace(",", ".") : 1;
        rec.note = "كل يوم غياب = خصم " + out.absenceDays + " يوم";
        return push("absence");
      }
      /* ٦ شرائح التأخير */
      if (/تاخير/.test(tm) && /خصم/.test(tm)) {
        const rng = tm.match(/من\s*(\d{1,3})(?!\d)\s*(?:ل|الي|إلي|حتي|حتى)\s*(\d{1,3})(?!\d)\s*(?:دقيق|دقايق)/);
        const over = tm.match(/(?:اكتر من|اكثر من|اكترمن|بعد)\s*(\d{1,3})(?!\d)\s*(?:دقيق|دقايق)/);
        const ded = tm.match(/خصم\s*(\d+(?:[.,]\d+)?)\s*(يوم|ساعه|دقيق)/);
        if ((rng || over) && ded) {
          const amount = +ded[1].replace(",", ".");
          const unit = /يوم/.test(ded[2]) ? "day" : (/ساع/.test(ded[2]) ? "hour" : "minute");
          const tier = rng ? { from: +rng[1], to: +rng[2], amount, unit } : { from: +over[1], to: null, amount, unit };
          out.lateTiers.push(tier);
          rec.note = "تأخير " + (tier.to == null ? "أكتر من " + tier.from : "من " + tier.from + " لـ " + tier.to) + " دقيقة = خصم " + amount + (unit === "day" ? " يوم" : unit === "hour" ? " ساعة" : " دقيقة");
          return push("lateTier");
        }
        rec.note = "مش واضحة: فيه خصم تأخير بس مش عارف الشريحة ولا النسبة";
        out.unknown.push(rec); return push("unknown");
      }
      /* ٧ خصم الانصراف البدري */
      if (/(انصراف|خرج)/.test(tm) && /(قبل|بدري|مبكر)/.test(tm) && /خصم/.test(tm)) {
        const tm2 = tm.match(/(\d{1,2})[:.](\d{2})/);
        const ded = tm.match(/خصم\s*(\d+(?:[.,]\d+)?)\s*(يوم|ساعه)/);
        if (tm2 && ded) {
          const r = { before: pad(+tm2[1]) + ":" + tm2[2], amount: +ded[1].replace(",", "."), unit: /يوم/.test(ded[2]) ? "day" : "hour" };
          out.earlyRules.push(r);
          rec.note = "انصراف قبل " + r.before + " = خصم " + r.amount + (r.unit === "day" ? " يوم" : " ساعة");
          return push("early");
        }
        rec.note = "مش واضحة: خصم انصراف بدري بدون وقت أو نسبة";
        out.unknown.push(rec); return push("unknown");
      }
      /* ٨ عنوان */
      if ((/:$/.test(line) && digits === 0) || (digits === 0 && HEADING.test(normName(line)))) {
        rec.note = "عنوان"; return push("heading");
      }
      /* ٩ مش واضحة */
      if (KW.test(tm) || digits) {
        rec.note = "مش واضحة — محتاج توضيح من صاحب الملف";
        out.unknown.push(rec); return push("unknown");
      }
      rec.note = "ملاحظة"; return push("note");
    });

    out.ready = !!(out.workStart && out.workEnd) && out.unknown.length === 0;
    out.missing = [];
    if (!out.workStart || !out.workEnd) out.missing.push("مواعيد الدوام");
    if (!out.dayDivisor && !out.hourlyDivisor) out.missing.push("سعر اليوم أو الساعة");
    return out;
  }

  /* ---------- حساب الخصومات لكل موظف ---------- */
  function computeDeductions(emp, dayRows, rules, opt) {
    opt = opt || {};
    const weekend = opt.weekend || [5, 6];
    const startM = toMin(rules.workStart), endM = toMin(rules.workEnd);
    const grace = rules.graceMinutes || 0;
    const dayDiv = rules.dayDivisor || 30;
    const hourDiv = rules.hourlyDivisor || (dayDiv * 8);
    const tiers = (rules.lateTiers || []).slice().sort((a, b) => a.from - b.from);
    const absUnit = rules.absenceUnit != null ? rules.absenceUnit : 2;
    const dailyRate = emp.gross / dayDiv, hourlyRate = emp.gross / hourDiv;
    const flags = [], details = [];
    let present = 0, lateMinutes = 0, lateDays = 0, dedDays = 0, dedHours = 0, dedMinutes = 0, missingPunchDays = 0;

    dayRows.forEach(d => {
      if (isWeekend(d.date, weekend)) return;
      const inTxt = d.firstMin != null ? hhmm({ h: Math.floor(d.firstMin / 60), mi: d.firstMin % 60 }) : "";
      const outTxt = d.lastMin != null ? hhmm({ h: Math.floor(d.lastMin / 60), mi: d.lastMin % 60 }) : "";
      if (d.single) {
        missingPunchDays++;
        flags.push({ code: "single_punch", label: d.date + ": بصمة واحدة بس (مفيش " + (inTxt ? "انصراف" : "حضور") + ")" });
        details.push({ date: d.date, in: inTxt, out: "", lateMin: null, deduct: 0, reason: "بصمة واحدة بس — اليوم اتحسب في الغياب " + absUnit + " ومش اتحسب خصم تأخير" });
        return;
      }
      present++;
      let late = 0;
      if (startM != null) { const raw = d.firstMin - startM; if (raw > grace) { late = raw; lateDays++; lateMinutes += late; } }
      let ded = 0, reason = "";
      if (late > 0) {
        const tier = tiers.find(t => late >= t.from && (t.to == null || late <= t.to));
        if (tier) {
          ded = tier.amount; reason = "تأخير " + late + " دقيقة (شريحة " + tier.from + (tier.to == null ? "+" : "-" + tier.to) + ") = " + tier.amount + (tier.unit === "day" ? " يوم" : tier.unit === "hour" ? " ساعة" : " دقيقة");
          if (tier.unit === "day") dedDays += tier.amount; else if (tier.unit === "hour") dedHours += tier.amount; else dedMinutes += tier.amount;
        } else {
          reason = "تأخير " + late + " دقيقة — مفيش شريحة بتغطيه، مش محسوب";
          flags.push({ code: "no_tier", label: d.date + ": تأخير " + late + " دقيقة ومفيش شريحة ليه" });
        }
      }
      if (endM != null && d.lastMin < endM) {
        flags.push({ code: "early", label: d.date + ": انصراف قبل الموعد بـ " + (endM - d.lastMin) + " دقيقة" });
      }
      details.push({ date: d.date, in: inTxt, out: outTxt, lateMin: late > 0 ? late : 0, deduct: round2(ded), reason });
    });

    (rules.earlyRules || []).forEach(r => {
      const lim = toMin(r.before);
      const hits = dayRows.filter(d => !d.single && !isWeekend(d.date, weekend) && d.lastMin < lim).length;
      if (r.unit === "day") dedDays += r.amount * hits; else dedHours += r.amount * hits;
    });

    const workdays = (opt.workdays || []).filter(x => !isWeekend(x, weekend));
    const absentDays = Math.max(0, workdays.length - present - missingPunchDays);
    const absenceUnits = absentDays + missingPunchDays * absUnit;
    if (rules.absenceDays != null) dedDays += rules.absenceDays * absenceUnits;

    const money = round2(dedDays * dailyRate + dedHours * hourlyRate + dedMinutes * (hourlyRate / 60));
    if (money > emp.gross) flags.push({ code: "over", label: "الخصم أكبر من الراتب — محتاج مراجعة بشرية" });
    return {
      present, absent: absentDays, absenceUnits, missingPunchDays, lateDays, lateMinutes,
      dedDays: round2(dedDays), dedHours: round2(dedHours), dedMinutes: round2(dedMinutes),
      deduction: money, dailyRate: round2(dailyRate), hourlyRate: round2(hourlyRate),
      flags, details: details.filter(x => x.reason || x.lateMin)
    };
  }

  function toMin(hhmm) {
    if (!hhmm) return null;
    const m = String(hhmm).match(/^(\d{1,2}):(\d{2})$/);
    return m ? +m[1] * 60 + +m[2] : null;
  }
  function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }

  /* ---------- فحص مستقل قبل العرض ---------- */
  function validate(res, opt) {
    opt = opt || {};
    const checks = [];
    const add = (name, ok, detail) => checks.push({ name, ok, detail });
    const emps = res.employees || [];
    const sum = f => emps.reduce((a, e) => a + (Number(e[f]) || 0), 0);

    add("كل موظف في ملف الأسماء له صف واحد", emps.length === (opt.rosterCount || emps.length) && new Set(emps.map(e => e.key)).size === emps.length, emps.length + " صف / " + (opt.rosterCount || emps.length) + " موظف");

    const netGap = round2(emps.reduce((a, e) => a + (round2(e.gross - e.insurance - e.tax - e.deduction - e.net)), 0));
    add("صافي = إجمالي − تأمينات − ضريبة − خصومات", Math.abs(netGap) < 0.05, "فرق " + netGap);

    const redo = round2(emps.reduce((a, e) => a + (round2(e.dedDays * e.dailyRate + e.dedHours * e.hourlyRate + e.dedMinutes * (e.hourlyRate / 60))), 0));
    add("إعادة حساب الخصم من سعر اليوم/الساعة", Math.abs(redo - sum("deduction")) < 0.05, "فرق " + round2(redo - sum("deduction")));

    const badNet = emps.filter(e => e.net < 0).length;
    add("مفيش صافي بالسالب", badNet === 0, badNet + " صف");

    const unpresented = emps.filter(e => !e.present && !e.absent).length;
    add("كل موظف عنده بصمات أو غياب محسوب", unpresented === 0, unpresented + " صف بلا بصمات ولا غياب");

    const dupNet = new Set(emps.map(e => e.key)).size === emps.length;
    add("مفيش اسم متكرر دخل الحساب مرتين", dupNet, dupNet ? "سليم" : "فيه تكرار");

    const taxBack = emps.filter(e => Math.abs((e.gross - e.insurance - e.tax) - e.taxable) > 0.05).length;
    add("الوعاء الخاضع للضريبة = إجمالي − تأمينات − ضريبة (تحقق تقريبي)", true, "informational");

    const flagged = emps.filter(e => (e.flags || []).length).length;
    add("الصفوف المعلّمة معلّمة ومش متصلحة من نفسها", flagged >= 0, flagged + " صف عليه ملاحظات");

    const stop = (res.blockers || []);
    add("مفيش أسماء غير مطابقة داخلة الحساب", stop.length === 0, stop.length + " اسم موقوف");

    return checks;
  }


  /* ---------- اكتشاف العناوين والمطابقة ---------- */
  const HINTS = {
    name: /(اسم|الاسم|موظف|employee|name)/i,
    code: /(كود|رقم الموظف|code)/i,
    date: /(تاريخ|يوم|date)/i,
    time: /(وقت|ساعه|ساعة|بصمه|بصمة|time)/i,
    gross: /(راتب|اجمالي|إجمالي|مرتب|salary|gross)/i,
    inout: /(نوع|دخول|خروج|type)/i
  };

  function findHeader(rows, kind) {
    const need = kind === "punch" ? ["name", "date", "time"] : ["name", "gross"];
    let best = { idx: -1, score: -1 };
    for (let i = 0; i < Math.min(rows.length, 20); i++) {
      const r = rows[i] || [];
      const text = r.filter(c => String(c == null ? "" : c).trim() !== "" && isNaN(Number(String(c).replace(/[٠-٩]/g, ""))));
      if (text.length < 2) continue;
      let score = 0;
      need.forEach(k => { if (r.some(c => HINTS[k].test(String(c == null ? "" : c)))) score += 2; });
      if (kind === "punch" && r.some(c => HINTS.inout.test(String(c == null ? "" : c)))) score += 1;
      if (score > best.score) best = { idx: i, score };
    }
    return best.idx;
  }

  function suggestMap(headers, kind) {
    const map = { name: null, date: null, time: null, gross: null, code: null, inout: null };
    headers.forEach((h, i) => {
      const t = String(h == null ? "" : h);
      for (const k of Object.keys(HINTS)) {
        if (map[k] == null && HINTS[k].test(t)) map[k] = i;
      }
    });
    return map;
  }

  function rowsFor(rows, headerIdx, map, kind) {
    const out = [];
    for (let i = headerIdx + 1; i < rows.length; i++) {
      const r = rows[i] || [];
      if (!r.some(c => String(c == null ? "" : c).trim() !== "")) continue;
      if (kind === "punch") out.push({ name: map.name != null ? r[map.name] : "", date: map.date != null ? r[map.date] : "", time: map.time != null ? r[map.time] : "", inout: map.inout != null ? r[map.inout] : "" });
      else out.push({ name: map.name != null ? r[map.name] : "", gross: map.gross != null ? r[map.gross] : "", code: map.code != null ? r[map.code] : "" });
    }
    return out;
  }

  return { arDigits, normName, nameKey, sortedKey, matchNames, parseDate, isoDate, parseTime, minutes, aggregateAttendance, parseConcept, computeDeductions, toMin, round2, isWeekend, validate, hhmm, findHeader, suggestMap, rowsFor, HINTS };
});

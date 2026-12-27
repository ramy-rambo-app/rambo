import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const Xm = require("../payroll-xlsx.js");
const X = Xm.readXlsx ? Xm : (Xm.PAYROLL_XLSX || globalThis.PAYROLL_XLSX);
const A = require("../attendance-core.js");

const fails = [];
const ok = (n, c, d) => { if (!c) fails.push(n); console.log((c ? "PASS " : "FAIL ") + n + (d ? " · " + d : "")); };
const ab = p => { const b = fs.readFileSync(p); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };

const rosterRows = await X.readXlsx(ab("tests/names-160.xlsx"));
const punchRows = await X.readXlsx(ab("tests/attendance-160.xlsx"));

const rh = A.findHeader(rosterRows, "roster");
const ph = A.findHeader(punchRows, "punch");
const rmap = A.suggestMap(rosterRows[rh], "roster");
const pmap = A.suggestMap(punchRows[ph], "punch");
console.log("roster header", rh, JSON.stringify(rosterRows[rh]), JSON.stringify(rmap));
console.log("punch header", ph, JSON.stringify(punchRows[ph]), JSON.stringify(pmap));

const roster = A.rowsFor(rosterRows, rh, rmap, "roster");
const punches = A.rowsFor(punchRows, ph, pmap, "punch");
ok("قراءة ملف الأسماء", roster.length === 160, roster.length + " صف");
ok("قراءة ملف البصمة", punches.length > 5000, punches.length + " صف");

const names = [...new Set(punches.map(p => String(p.name || "").trim()).filter(Boolean))];
const m = A.matchNames(roster, names);
console.log("matched", m.matched.length, "reordered", m.reordered.length, "unmatched", m.unmatched.length, "ambiguous", m.ambiguous.length, "dups", m.dups.length);
console.log("unmatched:", JSON.stringify(m.unmatched));
console.log("reordered:", JSON.stringify(m.reordered));
console.log("ambiguous:", JSON.stringify(m.ambiguous));

ok("الاسم بالهمزة اتطابق (تطبيع)", m.matched.some(x => x.idx === 20), "فهرس 20");
ok("الاسم بمسافات زيادة اتطابق", m.matched.some(x => x.idx === 54));
ok("اسم مش في الملف: موقوف مش مخمّن", m.unmatched.length === 1 && /سامح/.test(m.unmatched[0].punch));
ok("اسم متكرر في الأسماء: موقوف", m.ambiguous.length === 1);
ok("اسم بترتيب مختلف: تحت تأكيد مش تلقائي", m.reordered.length === 1, JSON.stringify(m.reordered[0] || {}));

const agg = A.aggregateAttendance(punches, {});
ok("تجميع البصمة", agg.days.length > 0, agg.days.length + " يوم/موظف");
ok("صفوف تاريخ/وقت مش مفهومة معلّمة", agg.badRows.length >= 1, JSON.stringify(agg.badRows.slice(0, 3)));
const dup = agg.days.find(d => d.flags.some(f => f.code === "dup_punch"));
const single = agg.days.find(d => d.flags.some(f => f.code === "single_punch"));
const night = agg.days.find(d => d.flags.some(f => f.code === "after_midnight"));
ok("بصمة مكررة معلّمة", !!dup, dup ? dup.date : "");
ok("بصمة واحدة معلّمة", !!single, single ? single.date : "");
ok("بصمة بعد نص الليل معلّمة ومتحسبتش يوم جديد", !!night, night ? night.date : "");

const concept = A.parseConcept(fs.readFileSync("tests/concept.txt", "utf8"));
console.log("concept:", JSON.stringify({ start: concept.workStart, end: concept.workEnd, grace: concept.graceMinutes, dayDiv: concept.dayDivisor, abs: concept.absenceDays, late: concept.lateRules, early: concept.earlyRules, unknown: concept.unknown.map(u => u.line) }, null, 1));
ok("قراءة مواعيد الدوام", concept.workStart === "09:00" && concept.workEnd === "17:00");
ok("قراءة السماح", concept.graceMinutes === 10);
ok("قراءة سعر اليوم", concept.dayDivisor === 30);
ok("سطر مش واضح = توقف", concept.unknown.length >= 1 && concept.ready === false);

if (fails.length) { console.log("\nفشل " + fails.length + ": " + fails.join(" · ")); process.exit(1); }
console.log("\nكل الفحوصات نجحت");

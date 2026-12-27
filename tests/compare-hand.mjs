import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const Xm = require("../payroll-xlsx.js");
const X = Xm.readXlsx ? Xm : (Xm.PAYROLL_XLSX || globalThis.PAYROLL_XLSX);
const A = require("../attendance-core.js");
const ab = p => { const b = fs.readFileSync(p); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };

const rosterRows = await X.readXlsx(ab("tests/names-160.xlsx"));
const punchRows = await X.readXlsx(ab("tests/attendance-160.xlsx"));
let hi = A.findHeader(rosterRows, "roster");
const roster = A.rowsFor(rosterRows, hi, A.suggestMap(rosterRows[hi], "roster"), "roster");
hi = A.findHeader(punchRows, "punch");
const punches = A.rowsFor(punchRows, hi, A.suggestMap(punchRows[hi], "punch"), "punch");
const rules = A.parseConcept(fs.readFileSync("tests/concept.txt", "utf8"));
const agg = A.aggregateAttendance(punches, {});
const workdays = [...new Set(agg.days.map(d => d.date))].sort();
const hand = JSON.parse(fs.readFileSync("/tmp/hand.json", "utf8"));

let bad = 0;
for (const k of Object.keys(hand)) {
  const h = hand[k];
  const emp = { name: h.name, gross: h.gross };
  const rows = agg.days.filter(d => A.nameKey(d.name) === A.nameKey(h.name));
  const r = A.computeDeductions(emp, rows, rules, { workdays });
  const pairs = [["present", r.present, h.present], ["absent", r.absent, h.absent], ["miss", r.missingPunchDays, h.miss], ["units", r.absenceUnits, h.units], ["lateDays", r.lateDays, h.late_days], ["lateMin", r.lateMinutes, h.late_min], ["money", r.deduction, h.money]];
  const diff = pairs.filter(p => Math.abs(Number(p[1]) - Number(p[2])) > 0.01);
  if (diff.length) { bad++; console.log("MISMATCH #" + k, h.name, JSON.stringify(diff)); }
  else console.log("MATCH #" + k, h.name, "خصم", r.deduction, "· حضور", r.present, "· غياب", r.absenceUnits, "· بصمة ناقصة", r.missingPunchDays);
}
console.log(bad === 0 ? "ALL MATCH — الحساب مطابق للحساب اليدوي" : bad + " صف مش مطابق");
if (bad !== 0) process.exit(1);

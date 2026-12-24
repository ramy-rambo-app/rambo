# حساب مستقل تمامًا (بايثون + openpyxl) — مش بيستخدم كود رامبو
import datetime, re
from openpyxl import load_workbook

def ar(s):
    return str(s).translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789"))

wb = load_workbook("tests/names-160.xlsx"); ws = wb.active
roster = []
for r in ws.iter_rows(min_row=4, values_only=True):
    if r[1]: roster.append({"name": str(r[1]).strip(), "gross": float(str(r[3]).replace(",", ""))})

wb2 = load_workbook("tests/attendance-160.xlsx"); w2 = wb2.active
punches = []
for r in w2.iter_rows(min_row=3, values_only=True):
    if not r[1] or not r[3]: continue
    d = str(r[2]); 
    m = re.match(r"^(\d{1,2})/(\d{1,2})/(\d{4})$", d)
    if m: y, mo, da = int(m.group(3)), int(m.group(2)), int(m.group(1))
    else:
        m = re.match(r"^(\d{4})/(\d{1,2})/(\d{1,2})$", d)
        y, mo, da = int(m.group(1)), int(m.group(2)), int(m.group(3))
    t = ar(r[3]).strip()
    hh, mm = [int(x) for x in t.split(":")]
    punches.append({"name": " ".join(str(r[1]).split()), "date": datetime.date(y, mo, da), "min": hh*60+mm})

def norm(s):
    s = ar(s)
    for a, b in [("أ","ا"),("إ","ا"),("آ","ا"),("ة","ه"),("ى","ي")]: s = s.replace(a,b)
    return " ".join(s.split())

workdays = sorted({p["date"] for p in punches if p["date"].weekday() not in (4,5)})
by = {}
for p in punches:
    d = p["date"]
    if p["min"] < 240: d = d - datetime.timedelta(1)
    by.setdefault((norm(p["name"]), d), []).append(p["min"])

def calc(name, gross):
    days = {d: sorted(set(v)) for (n, d), v in by.items() if n == norm(name)}
    present = miss = late_days = 0; ded_days = 0.0; late_min = 0
    for d, ps in sorted(days.items()):
        if d.weekday() in (4,5): continue
        if len(ps) == 1: miss += 1; continue
        present += 1
        late = ps[0] - 9*60
        if late <= 10: late = 0
        if late > 0:
            late_days += 1; late_min += late
            if 11 <= late <= 30: ded_days += 0.25
            elif 31 <= late <= 60: ded_days += 0.5
            elif late > 60: ded_days += 1
    absent = max(0, len(workdays) - present - miss)
    units = absent + miss*2
    ded_days += units*1
    return dict(present=present, absent=absent, miss=miss, units=units, late_days=late_days, late_min=late_min, ded_days=ded_days, money=round(ded_days*gross/30, 2))

targets = [1, 12, 19, 31, 7]
out = {}
for n in targets:
    e = roster[n-1]
    out[n] = dict(name=e["name"], gross=e["gross"], **calc(e["name"], e["gross"]))
    print(n, out[n])
import json; open("/tmp/hand.json","w").write(json.dumps(out, ensure_ascii=False))
print("workdays", len(workdays))

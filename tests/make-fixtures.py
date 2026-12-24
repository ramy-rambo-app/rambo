import random, datetime
from openpyxl import Workbook

random.seed(7)

FIRST = ["أحمد","محمد","مصطفى","محمود","عمرو","خالد","طارق","هشام","سامح","وليد","شريف","كريم","ياسر","إبراهيم","حسن","حسين","علي","عادل","مجدي","أيمن","رامي","نادر","عماد","فادي","مينا","جورج","عصام","صابر","رضا","تامر"]
MID   = ["عبد الله","السيد","حسن","فتحي","علي","محمود","سعيد","إبراهيم","كمال","رمضان","شعبان","عوض","عبد العزيز","جمال","صلاح","سامي","فؤاد","منصور","زكي","مصطفى"]
LAST  = ["محمد","عبد الرحمن","الشريف","حسنين","الجندي","عبد العال","الشرقاوي","سليمان","الشامي","البدري","العشري","مرسي","قنديل","شاكر","عبد الحميد","الليثي"]
FEM   = ["منى","هدى","سارة","نهى","أميرة","رانيا","دعاء","شيماء","إيمان","ياسمين","هبة","مروة","نرمين","سلمى","فاطمة","نجلاء"]

def person(i):
    if i % 7 == 0:
        return f"{random.choice(FEM)} {random.choice(MID)} {random.choice(LAST)}"
    return f"{random.choice(FIRST)} {random.choice(MID)} {random.choice(LAST)}"

# ---------- roster (ملف الأسماء) ----------
names = []
seen = set()
i = 0
while len(names) < 160:
    n = person(i); i += 1
    if n in seen: continue
    seen.add(n); names.append(n)

# عيوب مقصودة في ملف الأسماء
names[5]  = "مُصطفى كمال الشرقاوي"          # تشكيل
names[9]  = "محمد سعيد علي"
names[10] = "محمد سعيد علي"                  # اسم متكرر (شخصين)
names[14] = "عبد الرحمن عبد العال"           # مسافة زيادة في البصمة
names[20] = "أحمد عبد الله محمد"             # همزة (البصمة هتكتبها بألف)

wb = Workbook(); ws = wb.active; ws.title = "الأسماء"
ws.append(["كشف الموظفين — شركة النور"]); ws.merge_cells("A1:E1")
ws.append(["تاريخ التقرير: 24/12/2026"])
ws.append(["م","اسم الموظف","الرقم القومي","الراتب الإجمالي","تاريخ التعيين"])
for idx, n in enumerate(names, 1):
    gross = random.choice([4000,4500,5000,5500,6000,7000,8000,9500,12000,15000])
    ws.append([idx, n, f"2{random.randint(80,99)}{random.randint(1000000,9999999)}", gross, f"20{random.randint(15,24)}/{random.randint(1,12):02d}/01"])
wb.save("tests/names-160.xlsx")

# ---------- attendance (ملف البصمة) ----------
start = datetime.date(2026,12,1)
days = [start + datetime.timedelta(d) for d in range(24)]
workdays = [d for d in days if d.weekday() not in (4,5)]

absent_map = {31:[2,3,4], 63:[5], 100:[0,1,2,3], 12:[7]}
rows = []
for i, n in enumerate(names):
    emp = i + 1
    for di, d in enumerate(workdays):
        if emp in absent_map and di in absent_map[emp]:
            continue
        in_h, in_m = 8, random.randint(40,59)
        if random.random() < 0.18:
            in_h, in_m = 9, random.randint(1,45)
        out_h, out_m = 17, random.randint(0,25)
        if random.random() < 0.10:
            out_h, out_m = 16, random.randint(30,59)
        ds = d.strftime("%d/%m/%Y")
        rows.append([emp, n, ds, f"{in_h:02d}:{in_m:02d}"])
        rows.append([emp, n, ds, f"{out_h:02d}:{out_m:02d}"])

def replace_name(emp, old, new):
    for r in rows:
        if r[0] == emp: r[1] = new

replace_name(42, names[41], names[41].replace("أ","ا").replace("إ","ا"))
replace_name(55, names[54], "  " + names[54].replace(" ","  ") + " ")
replace_name(77, names[76], " ".join(reversed(names[76].split())))
# اسم في البصمة مش موجود في ملف الأسماء
rows += [[161, "سامح فتحي عبد اللطيف", workdays[0].strftime("%d/%m/%Y"), "08:55"],
         [161, "سامح فتحي عبد اللطيف", workdays[0].strftime("%d/%m/%Y"), "17:05"]]
# بصمة مكررة
rows.append([7, names[6], workdays[3].strftime("%d/%m/%Y"), "08:50"])
# بصمة واحدة بس
rows = [r for r in rows if not (r[0] == 12 and r[2] == workdays[9].strftime("%d/%m/%Y") and r[3] > "12:00")]
# بصمة بعد نص الليل (خروج 00:30 من يوم لليوم اللي قبله)
for r in rows:
    if r[0] == 19 and r[2] == workdays[6].strftime("%d/%m/%Y") and r[3] > "12:00":
        r[2] = (workdays[6] + datetime.timedelta(1)).strftime("%d/%m/%Y"); r[3] = "00:30"
# تاريخ كنص بصيغة تانية + وقت بأرقام عربية
for r in rows:
    if r[0] == 88 and r[2] == workdays[2].strftime("%d/%m/%Y") and r[3] < "12:00":
        r[2] = workdays[2].strftime("%Y/%m/%d"); r[3] = "٨:٤٥"
# صف فاضي + صف وقت ناقص
rows.insert(len(rows)//2, ["", "", "", ""])
rows.append([99, names[98], workdays[4].strftime("%d/%m/%Y"), ""])

rows.sort(key=lambda r: (str(r[0]).zfill(3), r[2], r[3]))
wb2 = Workbook(); w = wb2.active; w.title = "البصمة"
w.append(["تقرير البصمة — ديسمبر ٢٠٢٦"]); w.merge_cells("A1:D1")
w.append(["م","اسم الموظف","التاريخ","الوقت"])
for r in rows:
    w.append(r)
wb2.save("tests/attendance-160.xlsx")

open("tests/concept.txt","w",encoding="utf-8").write("""قواعد الخصم للسيد/ المدير المالي — شركة النور
الدوام من 9:00 لـ 17:00
سماح تأخير 15 دقيقة
سعر اليوم = الراتب ÷ 30
كل يوم غياب = خصم 1 يوم
تأخير أكتر من 30 دقيقة = خصم نص يوم
انصراف قبل 17:00 = خصم ربع يوم
لو الموظف سافر مشوار عمل يتخصمش منه حاجة
""")
print("names", len(names), "rows", len(rows), "workdays", len(workdays))

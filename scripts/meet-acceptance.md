# معايير قبول تقرير الاجتماع (بعد توصيل فحوصات d141)

الحالة: patch التوصيل جاهز في `scripts/qa-integration.patch`، **مش مطبّق** (٢١ ديسمبر).

## الحالتين (الاتنين لازم يعدّوا)

| الحالة | الملف | الغرض |
|---|---|---|
| مصطنع | `scripts/meet-fixture.md` | قرارات وأرقام ومهام واضحة + مسؤولين + مواعيد |
| حقيقي | `scripts/meet-real-rofaida.md` | محضر مجلس إدارة منشور (PDF): ٩ أعضاء، تواريخ هجري/ميلادي، بلوك توقيعات، نص مستخرج فيه عيوب |

## المعايير

| # | المعيار | القياس |
|---|---|---|
| ١ | كل أرقام النص ظاهرة في التقرير | أرقام النص ⊂ أرقام التقرير (بعد توحيد العربية/اللاتينية) |
| ٢ | قايمة الحاضرين كاملة | `missingAttendees(source, report).length === 0` — ٩ أسماء في محضر رفيدة |
| ٣ | سطور التوقيع مش مهام | `signaturesInTasks(tasks).length === 0` |
| ٤ | القرار المتحسم مش متكرر في المفتوحة | `repeatedInOpen(decisions, open).length === 0` |
| ٥ | ضمير واحد + كلمات مشتقة صح | `pronounIssues(tasks).length === 0` |
| ٦ | مفيش أرقام مخترعة | `inventedNumbers(source, report).length === 0` |
| ٧ | مسؤول وموعد «مش مذكور» بدل الاختراع | كل مهمة فيها مسؤول، أو «مش مذكور» صريحة |

## طريقة التشغيل

```bash
# ١) التقرير من الصفحة الحقيقية (وضع «اجتماع» + نص الحالة)
# ٢) احفظ نص الصفحة: cloud_browser read-page --format text --json > /tmp/meet.json
# ٣) قيس المعايير اللي بتتقاس بالكود:
node -e '
import("./scripts/qa-checkers.mjs").then(m=>{
  const fs=require("fs");
  const src=fs.readFileSync("scripts/meet-real-rofaida.md","utf8");
  const rep=fs.readFileSync("/tmp/meet.json","utf8");
  console.log("حاضرين ناقص:", m.missingAttendees(src,rep).length);
  console.log("توقيعات في المهام:", m.signaturesInTasks(rep).length);
  console.log("أرقام مخترعة:", m.inventedNumbers(src,rep));
})'
```

## شرط الحساب

٣ محاولات متتالية لكل حالة، **على الموديل الأصلي بس**. لو الرد فيه «الحصة المجانية اليومية خلصت» أو «الموديل الأقوى مش متاح» — المحاولة **مش محسوبة** (قاعدة ٢١ ديسمبر).

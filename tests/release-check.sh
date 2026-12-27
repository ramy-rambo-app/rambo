#!/bin/sh
# بوابة النشر: بتشغّل كل الفحوصات وبتطلّع نتيجة كلية في الآخر.
# مهم: ما تقفش عند أول فشل — بوابة بتقف عند أول واحد بتخبّي باقي الفحوصات.
set -u
cd "$(dirname "$0")/.."
total=0
failed=0
failed_names=""

run() { # run <الاسم> <الأمر...>
  name="$1"; shift
  total=$((total+1))
  if out=$("$@" 2>&1); then
    echo "PASS  $name"
  else
    failed=$((failed+1))
    failed_names="$failed_names $name"
    echo "FAIL  $name"
    printf '%s\n' "$out" | tail -4 | sed 's/^/      /'
  fi
}

echo "── بوابة الخطوط ──"
run "glyph gate (fonts)" python3 tests/ui-glyphs.py

echo "── الكورpus (أرقام وتواريخ × ٥ صيغ) ──"
run "corpus sweep" node scripts/corpus-sweep.mjs

echo "── مسار الپايرول (٣ ملفات) ──"
run "pipeline check" node tests/pipeline-check.mjs

echo "── الاختبارات ──"
for test in tests/*.test.cjs; do
  run "$test" node "$test"
done

echo
if [ "$failed" -eq 0 ]; then
  echo "$total فحص · كله نجح"
  exit 0
fi
echo "$total فحص · فشل $failed:$failed_names"
exit 1

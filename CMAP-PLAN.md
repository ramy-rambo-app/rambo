# Repairing the Arabic text layer (CMap) inside extract.js

## The problem, measured
Four Word-2010 Arabic PDFs carry embedded subset fonts whose ToUnicode table does not map codes to the
right Arabic letters. pdf.js decodes them faithfully and the result is noise:

    القانؾن   instead of   القانون
    مذخوع    instead of   مدفوع
    السذتخكة  instead of   المشتركة

The garbled-text detector (3.85) catches these pages: odd-letter ratio 0.038-0.057 against 0.002-0.012 on
clean pages. Those pages are now OCR'd instead, which reads them (8/8 pages of file-193f8d9a.pdf) but loses
the two things only the text layer has: exact digits, and speed.

## What is reachable in the browser
`getDocument({fontExtraProperties: true})` makes pdf.js attach the embedded font program (`font.data`) and
the decoded `font.toUnicode` to the fonts referenced by the page's operator list. So the repair can be done
client-side, with no server and no new download: parse the font's own `cmap` table and invert it to get
glyph id → Unicode.

## Why the naive version is not enough (already measured in Python, /tmp/ocr4)
- font cmap alone covers ~75% of the codes on the sample pages (74.8 / 74.4 / 75.4 / 75.0 %).
- where both the font cmap and ToUnicode have an answer, they disagree about 40% of the time, and the
  disagreement is not a constant code shift (tested -40..+40).
So neither table is trustworthy alone, and a straight "use the cmap instead" swap would trade one flavour of
noise for another on two codes in five.

## Plan, in the order it pays
1. Read both tables per font (ToUnicode and the font's own cmap), and keep the pair only where they agree.
   That is the trustworthy core and it needs no learning. Expected: fixes the exact digits on pages whose
   letters are already readable, which is where OCR is weakest.
2. For the remaining codes, learn per font from the document itself: for each undecoded word, match it against
   the words the OCR pass produced for the same page (unique candidate required, votes counted across pages).
   Python measured this working but the acceptance rule was the hard part: strict (>=5 votes, >=85%) left 410
   unknown characters, loose accepted junk. The rule to implement is winner with >=2 votes and >=70% share,
   then re-decode and keep the pair only if the resulting word appears in the OCR word list.
3. Anything still unmapped at the end of a page: that page goes to OCR, as today, and the page says so.
4. Measure with bench.html (known strings through the app's own OCR) plus a per-page character similarity
   against a 300 dpi OCR reference, the way the Python harness did (page 3 of file-193f8d9a.pdf: 92%).

## What this does not fix
Arabic-Indic digits in OCR output (a separate defect: no template matching yet), handwriting, stamps, and
tables. Those stay open.

## Invariant
All of this runs on the documents page with no network. The font bytes come from the PDF the user picked,
nothing is fetched.

## Update, 10 Dec 02:15 — the repair is bigger than a repair
Measured on the deployed app (3.89), page 8 of the 238-page report, full pipeline:

    the app prints:  غالبية مواد املشروع الأساسي املقدم من احلكومة عام 0202؟ (تعديب عدد 562؟ مادة من أصاب 260؟
    the page says:   غالبية مواد المشروع الأساسي المقدم من الحكومة عام ٢٠١٧ (تعديل عدد ٣٦٥ مادة من أصل ٤٦١ مادة

Letters are mis-decoded, not just ordered: تعديب for تعديل, أصاب for أصل, احلكومة for الحكومة. The same file
through the Python extractor (which reads the font's own cmap) decodes correctly, numbers included. So pdf.js's
decoding of these fonts is wrong at the character level, and no post-processing of its output can recover the
text. That moves this from "repair the text layer" to "decode the fonts ourselves".

Two consequences:
- The detector cannot see this class of damage at all: the output is made of legitimate Arabic letters, so every
  character-level test passes on a page that is completely wrong. Do not build more detection heuristics; they
  cannot catch it.
- The digit work is still right in itself (a run of glyphs that arrives per glyph was reversed and is now
  reversed back), but it is not what stands between Rambo and a correct page.

Next step: in extract.js, take the font program pdf.js already has (`getDocument({fontExtraProperties:true})`
exposes it), parse its cmap table, and decode the page's glyph codes through that instead of ToUnicode, the way
ext.py does. Verified target to aim at: page 8 of file-f9100a62.pdf must print ٢٠١٧, ٣٦٥, ٤٦١ and the words
المشروع / الحكومة / تعديل, read off the page by eye first.

## Update, 10 Dec 02:20 — what pdf.js actually gives us (font probe on the real file)
Probe page: fonttest.html (local only). Page 8 of file-f9100a62.pdf:
- Fonts: g_d0_f1 (20,300 bytes of font program) and g_d0_f2 (31,776 bytes). So the embedded fonts are
  reachable in the browser with `getDocument({fontExtraProperties:true})` — the cmap parse is possible.
- Operator constants in this build: setFont=37, showText=44, showSpacedText=45. 168 showText ops on the page.
- Codes do NOT line up with characters yet: f2 has 513 decoded characters against 667 counted codes. The gap
  is spacing adjustments inside TJ arrays being counted as codes. Filter those (numbers that are not glyphs)
  before pairing, then re-check the alignment; only pair a font when the counts match exactly.

So the next concrete step is small and testable: filter adjustments, confirm 513 == 513 on f2, then build the
code→character substitution from the font's cmap and apply it to the decoded text. Acceptance test unchanged:
page 8 must print عام ٢٠١٧، تعديل عدد (٣٦٥ مادة) من أصل (٤٦١ مادة), with الحكومة and مجلس as words.

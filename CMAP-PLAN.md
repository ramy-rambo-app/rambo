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

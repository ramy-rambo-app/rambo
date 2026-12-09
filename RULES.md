# Rambo — rules that must not be broken by a later change

## 1. The documents page (index.html) never touches the network
`index.html` is the local documents page. It loads only `extract.js`, `docs.js`, `lib/` and `tess/`, and its
Content-Security-Policy is `connect-src 'self'`. Nothing on that page may call a model, an API, a CDN or any
other host, directly or through a library.

If a fix or a feature needs the network, it goes on the cloud page (`cloud.html`), never on the documents page.
Adding a network call to the documents page is a regression even if it "improves quality".

Check before every release:

    grep -o 'https\?://' index.html docs.js extract.js | wc -l   # must be 0 (the only 'http' left is the CSP meta tag itself)

and confirm `connect-src 'self'` is still in the CSP meta tag of `index.html`.

## 2. Documents do not leave the device
No upload, no caching of extracted document text, no auto-send of document text to a model. Extracted text
lives in memory for the current page view only.

## 3. Never drop pages silently
Extraction reads every page. When a page has no usable embedded text, it is OCR'd. Progress shows page N of M,
the total is announced up front, and the user can stop. No silent cap.

## 4. Uncertain numbers are marked, not guessed
Every number produced by OCR carries a following `؟` and the page says so. The word-number cross-check only
reports a mismatch, it never rewrites a digit.

## 5. Cache-busting
Every page loads its scripts with `?v=<version>`. GitHub Pages caches `app.js`/`extract.js`/`docs.js`, so a push
without the version in the query does not reach the phone.

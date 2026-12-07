// Rambo watch: free, no key. Pulls Google News RSS for a topic, keeps new items only,
// writes data/watch-<topic>.json which the app reads.
import fs from 'node:fs';
import path from 'node:path';

const TOPICS = [
  {
    id: 'beit-elwatan',
    label: 'بيت الوطن — التجمع الثالث وحرف G',
    queries: [
      '"بيت الوطن" التجمع الثالث',
      '"بيت الوطن" "حرف G"',
      '"بيت الوطن" الحي الثالث التجمع',
      'بيت وطن التجمع الخامس تسليم',
    ],
    must: [/بيت\s*الوطن|بيت\s*وطن/, /التجمع|الحي الثالث|حرف\s*G|تخصيص|تسليم|مرافق|اعتماد/i],
  },
];

const DAY = 86400000;
const now = Date.now();
const freshDays = 4;

function normAr(s) {
  return String(s || '')
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\u0621-\u064A0-9A-Za-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}
function key(s) { return normAr(s).slice(0, 120); }

function stripTags(s) {
  return String(s || '')
    .replace(/<!\[CDATA\[|\]\]>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (m, d) => String.fromCharCode(Number(d)))
    .replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\s+/g, ' ')
    .trim();
}

async function rss(q) {
  const url = 'https://news.google.com/rss/search?q=' + encodeURIComponent(q) + '&hl=ar&gl=EG&ceid=EG:ar';
  const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; RamboWatch/1.0)' } });
  if (!r.ok) throw new Error('rss ' + r.status);
  const xml = await r.text();
  const out = [];
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const b = m[1];
    const title = stripTags((b.match(/<title>([\s\S]*?)<\/title>/) || [])[1]);
    const link = stripTags((b.match(/<link>([\s\S]*?)<\/link>/) || [])[1]);
    const pub = stripTags((b.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1]);
    const src = stripTags((b.match(/<source[^>]*>([\s\S]*?)<\/source>/) || [])[1]);
    const ts = pub ? Date.parse(pub) : NaN;
    if (!title || !link) continue;
    out.push({ t: title, u: link, src, ts: Number.isFinite(ts) ? ts : null });
  }
  return out;
}


// A source is shown only when it really answers. Google News links are resolved to the publisher.
const SITE_TAIL = /\s*[-–—|]\s*(https?:\/\/\S+|[^\s-]{2,40}\.[a-z]{2,}(\/\S*)?)\s*$/i;
function tidyTitle(t) {
  return String(t || '').replace(SITE_TAIL, '').replace(/\s+/g, ' ').trim();
}
function hostOf(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } }

async function resolve(it) {
  const title = tidyTitle(it.t);
  let url = it.u;
  let src = (it.src || '').trim();
  if (/^https?:\/\//i.test(src)) src = hostOf(src);
  try {
    const r = await fetch(url, {
      redirect: 'follow',
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; RamboWatch/1.0)' },
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) { console.error('drop (http ' + r.status + '): ' + title.slice(0, 60)); return null; }
    const finalUrl = r.url || url;
    const h = hostOf(finalUrl);
    if (h && !/news\.google\.com$/.test(h)) { url = finalUrl; if (!src) src = h; }
    const body = await r.text();
    if (body.length < 500) { console.error('drop (empty page): ' + title.slice(0, 60)); return null; }
  } catch (e) {
    console.error('drop (' + e.message + '): ' + title.slice(0, 60));
    return null;
  }
  if (!src) src = hostOf(url);
  let t2 = title;
  if (src) {
    const esc = src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const tail = new RegExp('\\s*[-–—|]\\s*' + esc + '\\s*$', 'i');
    t2 = t2.replace(tail, '').trim();
  }
  return { t: t2 || title, u: url, src };
}


async function bing(q) {
  const url = 'https://www.bing.com/news/search?q=' + encodeURIComponent(q) + '&format=RSS&setlang=ar&cc=EG';
  const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; RamboWatch/1.0)' } });
  if (!r.ok) throw new Error('bing ' + r.status);
  const xml = await r.text();
  const out = [];
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const b = m[1];
    const title = stripTags((b.match(/<title>([\s\S]*?)<\/title>/) || [])[1]);
    let link = stripTags((b.match(/<link>([\s\S]*?)<\/link>/) || [])[1]).replace(/&amp;/g, '&');
    const pub = stripTags((b.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1]);
    const src = stripTags((b.match(/<News:Source[^>]*>([\s\S]*?)<\/News:Source>/i) || [])[1]);
    const ts = pub ? Date.parse(pub) : NaN;
    if (!title || !link) continue;
    out.push({ t: title, u: link, src, ts: Number.isFinite(ts) ? ts : null });
  }
  return out;
}

async function runTopic(topic) {
  const file = path.join('data', 'watch-' + topic.id + '.json');
  let prev = { updatedAt: null, items: [] };
  try { prev = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}
  const seen = new Set(prev.items.map((x) => x.k));
  const found = new Map();

  for (const q of topic.queries) {
    let items = [];
    for (const feed of [rss, bing]) {
      try { items = items.concat(await feed(q)); } catch (e) { console.error('feed failed:', q, e.message); }
    }
    for (const it of items) {
      const text = it.t + ' ' + it.src;
      if (!topic.must.every((re) => re.test(text))) continue;
      if (it.ts && now - it.ts > freshDays * DAY) continue;
      const k = key(it.t);
      if (!k || seen.has(k) || found.has(k)) continue;
      const clean = await resolve(it);
      if (!clean) continue;            // source did not answer: never shown to the user
      found.set(k, {
        k,
        t: clean.t.slice(0, 220),
        u: clean.u,
        src: clean.src,
        date: it.ts ? new Date(it.ts).toISOString().slice(0, 10) : '',
        firstSeen: new Date(now).toISOString(),
      });
    }
  }

  const fresh = [...found.values()].sort((a, b) => (a.date < b.date ? 1 : -1));
  const items = fresh.concat(prev.items).slice(0, 120);
  fs.mkdirSync('data', { recursive: true });
  fs.writeFileSync(file, JSON.stringify({
    topic: topic.id,
    label: topic.label,
    updatedAt: new Date(now).toISOString(),
    newCount: fresh.length,
    totalCount: items.length,
    items,
  }, null, 1) + '\n');
  console.log(topic.id + ': ' + fresh.length + ' new, ' + items.length + ' total');
}

for (const t of TOPICS) await runTopic(t);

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
      '"بيت الوطن" القاهرة الجديدة مرافق',
      '"بيت الوطن" التجمع الخامس تخصيص',
      '"بيت الوطن" مرافق التجمع وزيرة الإسكان',
      'بيت الوطن القاهرة الجديدة تسليم قطع أراضي',
      'بيت الوطن التجمع الثالث تخصيص اعتماد',
      'بيت الوطن القاهرة الجديدة كهرباء مياه صرف',
    ],
    // المكان إلزامي: مشروع "بيت الوطن" موجود في مدن تانية بنفس الاسم، وأي خبر مش في
    // القاهرة الجديدة/التجمع بيتشال حتى لو فيه اسم المشروع.
    place: /القاهره?\s*الجديده?|التجمع|الحي\s*الثالث|حرف\s*G|\bG\b/i,
    must: [
      /بيت\s*الوطن|بيت\s*وطن/,
    ],
    deny: [/حدائق\s*العاصمه?/, /العاشر\s*من\s*رمضان/, /مدينه?\s*بدر/],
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

// لما الصفحة تتقرا من قارئ احتياطي (بروكسي) النص بيرجع الصفحة كلها بالمنيو ولينكات
// الأخبار المشابهة، فمطابقة المكان على النص كله بتدخّل أخبار عامة بالغلط. في الحالة دي
// بنطابق على مقدمة الخبر بس، ومن غير مطابقة حرف G لوحده (الحرف بيظهر في المنيو).
const PLACE_LEAD = /القاهره?\s*الجديده?|التجمع|الحي\s*الثالث|حرف\s*G/i;
function leadOf(text, title) {
  const n = normAr(text);
  const t = normAr(title);
  const probe = t.slice(0, 40);
  const i = probe ? n.indexOf(probe) : -1;
  return n.slice(i < 0 ? 0 : i, (i < 0 ? 0 : i) + 1200);
}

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
  const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36' } });
  if (!r.ok) throw new Error('rss ' + r.status);
  const xml = await r.text();
  const out = [];
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const b = m[1];
    const title = stripTags((b.match(/<title>([\s\S]*?)<\/title>/) || [])[1]);
    const link = stripTags((b.match(/<link>([\s\S]*?)<\/link>/) || [])[1]);
    const pub = stripTags((b.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1]);
    const src = stripTags((b.match(/<source[^>]*>([\s\S]*?)<\/source>/) || [])[1]);
    const desc = stripTags((b.match(/<description>([\s\S]*?)<\/description>/) || [])[1]).slice(0, 400);
    const ts = pub ? Date.parse(pub) : NaN;
    if (!title || !link) continue;
    out.push({ t: title, u: link, src, s: desc, ts: Number.isFinite(ts) ? ts : null });
  }
  return out;
}


// A source is shown only when it really answers. Google News links are resolved to the publisher.
const SITE_TAIL = /\s*[-–—|]\s*(https?:\/\/\S+|[^\s-]{2,40}\.[a-z]{2,}(\/\S*)?)\s*$/i;
function tidyTitle(t) {
  return String(t || '').replace(SITE_TAIL, '').replace(/\s+/g, ' ').trim();
}
const UA_DESK = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const UA_SHARE = 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)';
function hostOf(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } }

const UA_BOT = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
// مواقع مصرية كتير بترد 403 على IP جيت هاب مهما كان الـuser-agent.
// بنجرب: متصفح عادي، عميل مشاركة، جوجل بوت، وبعدين بروكسي نصي مجاني، وبعدين أرشيف الويب.
const PROXIES = [
  u => 'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(u),
  u => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u),
  u => 'https://r.jina.ai/' + u,
  u => 'https://web.archive.org/web/2026id_/' + u,
];

async function readPage(url) {
  let last = 'err';
  for (const ua of [UA_DESK, UA_SHARE, UA_BOT]) {
    try {
      const r = await fetch(url, {
        redirect: 'follow',
        headers: { 'user-agent': ua, 'accept-language': 'ar,en;q=0.8' },
        signal: AbortSignal.timeout(15000),
      });
      if (r.ok) {
        const b = await r.text();
        if (b.length >= 500) return { body: b, finalUrl: r.url || url, via: 'direct' };
      }
      last = r.status;
      if (r.status !== 403 && r.status !== 429) break;
    } catch (e) { last = e.message; }
  }
  for (const p of PROXIES) {
    const pu = p(url);
    try {
      const r = await fetch(pu, { headers: { accept: 'text/plain,*/*' }, signal: AbortSignal.timeout(20000) });
      if (!r.ok) { console.error('  proxy ' + r.status + ' | ' + hostOf(pu)); continue; }
      const b = await r.text();
      if (b.length >= 500) { console.error('  proxy ok | ' + hostOf(pu)); return { body: b, finalUrl: url, via: 'proxy' }; }
      console.error('  proxy short ' + b.length + ' | ' + hostOf(pu));
    } catch (e) { console.error('  proxy err ' + String(e.message).slice(0, 40) + ' | ' + hostOf(pu)); }
  }
  return { body: null, status: last };
}

async function resolve(it) {
  const title = tidyTitle(it.t);
  let url = it.u;
  let src = (it.src || '').trim();
  let body = '';
  if (/^https?:\/\//i.test(src)) src = hostOf(src);
  const got = await readPage(url);
  if (!got.body) { console.error('drop (http ' + (got.status || 'err') + '): ' + title.slice(0, 60) + ' | ' + hostOf(url)); return null; }
  const finalUrl = got.finalUrl || url;
  const h = hostOf(finalUrl);
  if (h && !/news\.google\.com$/.test(h)) { url = finalUrl; if (!src) src = h; }
  body = got.body;
  if (body.length < 500) { console.error('drop (empty page): ' + title.slice(0, 60)); return null; }
  body = String(body).replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 6000);
  if (!src) src = hostOf(url);
  let t2 = title;
  if (src) {
    const esc = src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const tail = new RegExp('\\s*[-–—|]\\s*' + esc + '\\s*$', 'i');
    t2 = t2.replace(tail, '').trim();
  }
  return { t: t2 || title, u: url, src, body: body, via: got.via || 'direct' };
}


async function bing(q) {
  const url = 'https://www.bing.com/news/search?q=' + encodeURIComponent(q) + '&format=RSS&setlang=ar&cc=EG';
  const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36' } });
  if (!r.ok) throw new Error('bing ' + r.status);
  const xml = await r.text();
  const out = [];
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const b = m[1];
    const title = stripTags((b.match(/<title>([\s\S]*?)<\/title>/) || [])[1]);
    let link = stripTags((b.match(/<link>([\s\S]*?)<\/link>/) || [])[1]).replace(/&amp;/g, '&');
    const pub = stripTags((b.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1]);
    const src = stripTags((b.match(/<News:Source[^>]*>([\s\S]*?)<\/News:Source>/i) || [])[1]);
    const desc = stripTags((b.match(/<description>([\s\S]*?)<\/description>/) || [])[1]).slice(0, 400);
    const ts = pub ? Date.parse(pub) : NaN;
    if (!title || !link) continue;
    // Bing wraps the publisher in apiclick.aspx?url=<encoded>; the wrapper is not the source.
    try { const w = new URL(link); const real = w.searchParams.get('url'); if (real) link = real; } catch {}
    if (!/^https?:\/\//i.test(link)) continue;
    out.push({ t: title, u: link, src, s: desc, ts: Number.isFinite(ts) ? ts : null });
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
    for (const feed of [bing]) {
      try { items = items.concat(await feed(q)); } catch (e) { console.error('feed failed:', q, e.message); }
    }
    for (const it of items) {
      const text = it.t + ' ' + it.src;
      if (!topic.must[0].test(text)) continue;
      if ((topic.deny || []).some((re) => re.test(it.t))) continue;
      if (it.ts && now - it.ts > freshDays * DAY) continue;
      const k = key(it.t);
      if (!k || seen.has(k) || found.has(k)) continue;
      const clean = await resolve(it);
      if (!clean) continue;            // source did not answer: never shown to the user
      const placeOk = clean.via === 'proxy'
        ? PLACE_LEAD.test(leadOf(clean.t + ' ' + clean.body, clean.t) + ' ' + normAr(it.s || ''))
        : topic.place.test(normAr(clean.t + ' ' + clean.body + ' ' + (it.s || '')));
      if (!placeOk) { console.error('drop (مكان مش مطابق): ' + clean.t.slice(0, 60) + (clean.via === 'proxy' ? ' | مقدمة' : '')); continue; }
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

  // خبر واحد بيتنشر في كذا موقع بنفس اليوم: بنحتفظ بنسخة واحدة وبنحط الباقي كمصادر بديلة،
  // عشان العدد اللي المستخدم بيشوفه يبقى عدد أخبار مش عدد مواقع.
  const THEMES = [/مرافق/, /تسليم/, /تخصيص/, /اعتماد/, /اشتراط/, /اسعار|أسعار/, /كهرباء/, /مياه/, /صرف/, /طرق/, /تقنين/];
  const groups = new Map();
  for (const it of found.values()) {
    const n = normAr(it.t);
    const th = (THEMES.find((re) => re.test(n)) || /./).source;
    const gk = it.date + '|' + th;
    const g = groups.get(gk);
    if (!g) { groups.set(gk, { ...it, also: [] }); continue; }
    if (g.also.length < 4) g.also.push({ src: it.src, u: it.u });
  }
  const themeOf = (t) => { const n = normAr(t); return (THEMES.find((re) => re.test(n)) || /./).source; };
  const fresh = [...groups.values()].sort((a, b) => (a.date < b.date ? 1 : -1));
  // نفس الخبر لو ظهر تاني في تشغيل جديد بموقع تاني، بنضيفه كمصدر بديل للخبر الموجود
  // بدل ما نضيف سطر جديد — العدد اللي المستخدم بيشوفه يبقى عدد أخبار.
  // الخبر اللي اتسجل قبل كده بيفضل هو الأساسي بنفس مصدره، وأي موقع جديد بيضاف كمصدر
  // بديل — كده الملف مش بيتغيّر كل تشغيل لمجرد إن موقع تاني نشر نفس الخبر.
  const items = prev.items.map((p) => ({ ...p, also: (p.also || []).slice() }));
  let changed = false;
  for (const x of fresh) {
    const g = items.find((it) => it.date + '|' + themeOf(it.t) === x.date + '|' + themeOf(x.t));
    if (!g) { items.push(x); changed = true; continue; }
    for (const a of [{ src: x.src, u: x.u }].concat(x.also || [])) {
      if (a.u === g.u || (g.also || []).some((z) => z.u === a.u)) continue;
      if ((g.also || []).length >= 4) break;
      (g.also = g.also || []).push(a); changed = true;
    }
  }
  if (!changed) { console.log(topic.id + ': no new items, file left untouched'); return; }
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

for (const t of TOPICS) {
  try { await runTopic(t); }
  catch (e) { console.error('topic failed: ' + t.id + ' — ' + (e && e.message)); }
}
process.on('unhandledRejection', (e) => console.error('unhandled: ' + (e && e.message)));
process.exitCode = 0;

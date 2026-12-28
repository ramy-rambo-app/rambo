// d176: سجل أوقات تشغيل الـwatch — عشان نعرف التأخير منتظم ولا المجدول بيموت خالص.
// بيقرا من GitHub API (مفيش توكن، repo عام) ويكتب data/watch-runs.json مع الفجوة بين كل تشغيل واللي قبله.
// الاستخدام: node scripts/watch-runs-log.mjs
import fs from 'node:fs';

const API = 'https://api.github.com/repos/ramy-rambo-app/rambo/actions/workflows/watch.yml/runs?per_page=40';
const OUT = new URL('../data/watch-runs.json', import.meta.url);

if (typeof fetch !== 'function') { console.error('محتاج node 18+ (fetch)'); process.exit(1); }
const r = await fetch(API, { headers: { 'user-agent': 'rambo-watch-log', accept: 'application/vnd.github+json' } });
if (!r.ok) { console.error('GitHub API ' + r.status); process.exit(1); }
const j = await r.json();

const runs = (j.workflow_runs || [])
  .map(x => ({ n: x.run_number, at: x.created_at, status: x.status, conclusion: x.conclusion }))
  .sort((a, b) => a.n - b.n);

const rows = runs.map((x, i) => {
  const prev = i ? Date.parse(runs[i - 1].at) : null;
  return { ...x, gapMin: prev ? Math.round((Date.parse(x.at) - prev) / 60000) : null };
});

const gaps = rows.map(x => x.gapMin).filter(g => g != null);
const doc = {
  updatedAt: new Date().toISOString(),
  workflow: 'watch.yml',
  cron: '*/30 * * * *',
  count: rows.length,
  maxGapMin: gaps.length ? Math.max(...gaps) : null,
  over60Min: gaps.filter(g => g > 60).length,
  runs: rows,
};
fs.writeFileSync(OUT, JSON.stringify(doc, null, 1) + '\n');
console.log('runs ' + rows.length + ' · آخر تشغيل ' + (rows.at(-1)?.at || '-') + ' · أكبر فجوة ' + doc.maxGapMin + 'د · فجوات >٦٠د ' + doc.over60Min + '/' + gaps.length);

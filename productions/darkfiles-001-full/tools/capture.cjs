// DARK FILES - local 540p preview capture of an NFP Film page (seek the paused GSAP timeline, screenshot each frame).
// node capture.cjs <story/index.html> <out dir> <fps> [t0] [t1]      or      node capture.cjs <page> <out dir> list t1,t2,...
const { chromium } = require('playwright');
const [page, out, fps, a, b] = process.argv.slice(2);
let br;
(async () => {
  br = await chromium.launch({ args: ['--disable-gpu', '--disable-dev-shm-usage', '--js-flags=--max-old-space-size=3072'] });
  const p = await br.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: +(process.env.DF_SCALE || 0.5) });   // 0.5 = 540p preview, 1 = 1080p final (zoom:0.5 stalls on this page)
  const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300))); p.on('crash', () => console.log('PAGE CRASH'));
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.goto('file://' + require('path').resolve(page), { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(3000);
  const dur = await p.evaluate(() => window.__timelines && window.__timelines.main ? window.__timelines.main.duration() : -1);
  const warns = await p.evaluate(() => (window.__docuWarnings || []));
  console.log('dur', dur, 'warnings', warns.length, JSON.stringify(warns.slice(0, 12)), 'errors', JSON.stringify(errs));
  let ts = [];
  if (fps === 'list') ts = a.split(',').map(Number);
  else { const f = +fps, t0 = +(a || 0), t1 = +(b || dur); for (let i = Math.round(t0 * f); i < Math.round(t1 * f); i++) ts.push(i / f); }
  let n = 0;
  for (const t of ts) {
    await p.evaluate(t => { window.__timelines.main.seek(+t, false); }, t);   // return nothing: Playwright would try to serialise the timeline
    await p.screenshot({ path: `${out}/${String(fps === 'list' ? n : Math.round(t * +fps)).padStart(5, '0')}.jpg`, type: 'jpeg', quality: +(process.env.DF_JPEG || 80), timeout: 60000 }); n++;
  }
  if (errs.length) console.log('errors after', JSON.stringify(errs.slice(0, 5)));
  await br.close();
})().catch(async e => { console.log('ERR', String(e).slice(0, 300)); if (br) await br.close(); process.exit(1); });

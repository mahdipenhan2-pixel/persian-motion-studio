const { chromium } = require('playwright');
const [mode, dur, fps, out, info] = [process.argv[2], +process.argv[3], +process.argv[4], process.argv[5], process.argv[6]];
let br;
(async () => {
  br = await chromium.launch({ args: ['--disable-gpu','--disable-dev-shm-usage','--js-flags=--max-old-space-size=3072'] });
  const p = await br.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: +(process.env.DF_SCALE || 0.5) });
  await p.goto('file://' + __dirname + '/brand.html'); await p.waitForTimeout(800);
  await p.evaluate(([m,i,d]) => window.setup(m, i ? JSON.parse(i) : null, d), [mode, info || '', dur]);
  let n = 0; for (let t = 0; t < dur; t += 1 / fps) { await p.evaluate(t => window.setT(t), t);
    await p.screenshot({ path: `${out}/${String(n++).padStart(5,'0')}.jpg`, type: 'jpeg', quality: +(process.env.DF_JPEG || 85) }); }
  await br.close(); console.log('frames', n);
})().catch(async e => { console.log('ERR', String(e).slice(0, 300)); if (br) await br.close(); process.exit(1); });

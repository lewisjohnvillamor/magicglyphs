const { chromium } = require('/tmp/pw/node_modules/playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1600, height: 1200 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:5199/test/media.html');
  await p.evaluate(() => { document.getElementById('f1').src = '/'; document.getElementById('f2').src = '/'; });
  await p.waitForTimeout(500);
  let fr = []; for (let i = 0; i < 40 && fr.length < 2; i++) { await p.waitForTimeout(250); fr = p.frames().filter(f => f.url().endsWith(':5199/')); }
  for (const f of fr) await f.waitForSelector('.tile', { timeout: 30000, state: 'attached' });
  await p.waitForTimeout(3500);
  // panel 1: search "launch" style result, select rocket
  const f1 = fr[0], f2 = fr[1];
  await f1.click('.tile:nth-child(3)'); await p.waitForTimeout(1200);
  await f1.click('.seg.full button:nth-child(3)'); await p.waitForTimeout(600);
  await p.evaluate(() => document.body.dataset.s = '2'); await p.waitForTimeout(300);
  await f2.fill('input[type=search]', 'cloud'); await p.waitForTimeout(1500);
  for (const s of [1, 2, 3]) {
    await p.evaluate(s => document.body.dataset.s = String(s), s); await p.waitForTimeout(500);
    await p.screenshot({ path: `/home/claude/framer-media/magic-glyphs-framer-${s}.png` });
  }
  console.log('errors', errs); await b.close();
})();

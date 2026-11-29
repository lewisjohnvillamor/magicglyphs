const { chromium } = require(process.env.PLAYWRIGHT || '/tmp/pw/node_modules/playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 320, height: 620 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:5199/'); await p.waitForSelector('.tile', { timeout: 30000 }); await p.waitForTimeout(2500);
  await p.screenshot({ path: '/tmp/fr-1.png' });
  await p.fill('input[type=search]', 'rocket'); await p.waitForTimeout(800); await p.click('.tile'); await p.waitForTimeout(1500);
  await p.click('.seg.full button:nth-child(3)'); await p.waitForTimeout(600);
  await p.screenshot({ path: '/tmp/fr-2.png' });
  await p.click('text=Insert animated icon'); await p.waitForTimeout(800); await p.click('text=Insert as static SVG'); await p.waitForTimeout(500);
  const calls = await p.evaluate(() => window.__calls);
  for (const c of calls) console.log(JSON.stringify(c).slice(0, 330));
  await p.fill('input[type=search]', 'lathe'); await p.waitForTimeout(800); await p.click('.tile'); await p.waitForTimeout(800);
  await p.screenshot({ path: '/tmp/fr-3.png' });
  require('fs').writeFileSync('/tmp/component.tsx', await p.evaluate(() => window.__component));
  console.log('errors', errs); await b.close();
})();

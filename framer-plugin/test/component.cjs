// Compiles the generated Framer component and renders it in a browser with a stand-in for the "framer" module.
const ts = require('typescript'), fs = require('fs');
const { chromium } = require('/tmp/pw/node_modules/playwright-core');
(async () => {
  const src = fs.readFileSync('/tmp/component.tsx', 'utf8');
  const out = ts.transpileModule(src, { compilerOptions: { jsx: 'react', module: 'commonjs', target: 'es2020' }, reportDiagnostics: true });
  console.log('diagnostics', out.diagnostics.length);
  const icon = JSON.parse((await (await fetch('https://api.magicglyphs.com/r/bell.json')).json()).files[0].content.match(/register\((\[.*?\])\);/s)[1])[0];
  const R = p => fs.readFileSync('node_modules/' + p, 'utf8');
  const html = `<div id="r" style="width:120px;height:120px"></div><script>${R('react/umd/react.production.min.js')}</script><script>${R('react-dom/umd/react-dom.production.min.js')}</script><script>
  window.__controls=null;const exports={},UMD=window.React,require=n=>n==='react'?UMD:{addPropertyControls:(c,x)=>{window.__controls=Object.keys(x)},ControlType:new Proxy({},{get:(_,k)=>k})};
  (function(){${out.outputText}
})();
  ReactDOM.createRoot(document.getElementById('r')).render(UMD.createElement(exports.default,{icon:${JSON.stringify(JSON.stringify(icon))},variant:'duotone',color:'#6b4eff',trigger:'appear',sound:true,volume:0.5}));</script>`;
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.setContent(html); await p.waitForTimeout(120); const a1 = await p.evaluate(() => document.querySelector('#r svg').innerHTML); await p.waitForTimeout(150); const a2 = await p.evaluate(() => document.querySelector('#r svg').innerHTML); console.log('moving on appear:', a1 !== a2); await p.waitForTimeout(1500); console.log('errors', errs, (await p.evaluate(() => document.getElementById('r').innerHTML)).slice(0, 200));
  console.log(await p.evaluate(() => { const s = document.querySelector('#r span'), v = s.querySelector('svg'), r = v.getBoundingClientRect();
    return { controls: window.__controls, svg: [r.width, r.height], sound: s.getAttribute('sound'), vol: s.getAttribute('sound-volume'), animating: document.getAnimations().length }; }));
  await p.screenshot({ path: '/tmp/fr-c.png', clip: { x: 0, y: 0, width: 140, height: 140 } }); console.log('errors', errs); await b.close();
})();

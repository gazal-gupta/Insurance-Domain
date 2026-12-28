// Verifies the embedded artifact build in a headless Chromium.
//
//   python3 build-guide-html.py --embed --link-base <repo-url> --out $SCRATCH/artifact.html
//   (cd $SCRATCH && npm pack mermaid@10.9.3 && tar xzf mermaid-10.9.3.tgz)
//   MERMAID_JS=$SCRATCH/package/dist/mermaid.min.js node verify-artifact.js $SCRATCH/artifact.html
//
// Checks: every section card on the home page; every in-page link in every embedded
// document resolves to a rendered heading; every Mermaid diagram renders; no page
// errors; no horizontal scroll at 390px; and the page works inside a sandboxed
// iframe (opaque origin, no localStorage) with the Mermaid CDN blocked.
// Needs Playwright and a Chromium; set PW_MODULE and CHROME if they are not where
// this environment puts them. It used to live in a session scratchpad and was lost
// when the environment reset — keep it here.
const { chromium } = require(process.env.PW_MODULE || '/opt/node22/lib/node_modules/playwright');
const fs = require('fs');
const FILE = process.argv[2];
const MM = fs.readFileSync(process.env.MERMAID_JS || (__dirname + '/package/dist/mermaid.min.js'));
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route('**/cdn.jsdelivr.net/**', r => r.fulfill({ status: 200, contentType: 'application/javascript', body: MM }));
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + FILE);
  const nsec = await p.evaluate(() => window.__guide.sections.length);
  ok(await p.locator('.sec-card').count() === nsec, `home shows ${nsec} section cards`);
  // all links across all embedded docs
  const L = await p.evaluate(() => {
    const meta = JSON.parse(document.getElementById('docmeta').textContent);
    const ids = new Set(meta.map(m => m.id)); const heads = {}; meta.forEach(m => heads[m.id] = new Set(m.heads.map(h => h[1])));
    let inpage = 0, repo = 0, bad = [];
    meta.forEach(m => { const box = document.createElement('div'); box.innerHTML = document.getElementById('doc-' + m.id).textContent;
      box.querySelectorAll('a').forEach(a => { const h = a.getAttribute('href') || '';
        if (h.startsWith('#r/')) { inpage++; const mm = /^#r\/([^\/]+)(?:\/(.*))?$/.exec(h);
          if (!mm || !ids.has(mm[1])) bad.push(m.id + ' ' + h);
          else if (mm[2]) { let f; try { f = decodeURIComponent(mm[2]) } catch (e) { f = mm[2] } if (!heads[mm[1]].has(f)) bad.push(m.id + ' ' + h); } }
        else if (h === '#home') inpage++;
        else if (h.startsWith('http')) { if (a.className.includes('repo')) repo++; }
        else bad.push(m.id + ' ' + h); }); });
    return { docs: meta.length, inpage, repo, bad };
  });
  ok(L.bad.length === 0, `${L.inpage} in-page links across ${L.docs} documents resolve (${L.bad.length} broken) ${L.bad.slice(0,5).join(' | ')}`);
  console.log(`      ${L.repo} links point to repository files (marked ↗)`);
  // render every diagram in every section
  const ids = await p.evaluate(() => JSON.parse(document.getElementById('docmeta').textContent).map(m => m.id));
  let total = 0, rendered = 0, failed = [];
  for (const id of ids) {
    await p.evaluate(h => { location.hash = h; }, '#r/' + id);
    await p.waitForTimeout(150);
    const n = await p.locator('#rbody pre.mermaid').count();
    if (!n) continue;
    total += n;
    try { await p.waitForFunction(() => [...document.querySelectorAll('#rbody pre.mermaid')].every(e => e.getAttribute('data-processed') || e.classList.contains('nomermaid')), null, { timeout: 30000 }); } catch (e) {}
    const r = await p.evaluate(() => [...document.querySelectorAll('#rbody pre.mermaid')].map(e => ({ svg: !!e.querySelector('svg'), err: /Syntax error|Parse error/i.test(e.textContent) && !e.querySelector('svg') })));
    r.forEach((x, i) => { if (x.svg && !x.err) rendered++; else failed.push(id + '#' + i); });
  }
  ok(failed.length === 0, `${rendered} of ${total} diagrams render ${failed.join(' ')}`);
  ok(errs.length === 0, `no page errors ${errs.slice(0,3).join(' | ')}`);
  // mobile width
  await p.setViewportSize({ width: 390, height: 800 });
  await p.evaluate(() => { location.hash = '#r/55'; });
  await p.waitForTimeout(500);
  const sw = await p.evaluate(() => document.documentElement.scrollWidth);
  ok(sw <= 392, `no horizontal page scroll at 390px on §55 (scrollWidth ${sw})`);
  // sandboxed iframe, CDN blocked
  const html = fs.readFileSync(FILE, 'utf8');
  const ctx2 = await b.newContext(); await ctx2.route('**/cdn.jsdelivr.net/**', r => r.abort());
  const p2 = await ctx2.newPage(); const e2 = [];
  p2.on('pageerror', e => e2.push(e.message));
  // Served from a routed URL rather than passed as srcdoc: a multi-megabyte string
  // through page.evaluate crashes the renderer once the page passes ~4 MB.
  await ctx2.route('http://artifact.test/**', r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8',
    body: r.request().url().endsWith('/a.html') ? html : '<!doctype html><iframe id="f" sandbox="allow-scripts" src="/a.html" style="width:1200px;height:800px"></iframe>' }));
  await p2.goto('http://artifact.test/host.html');
  const fr = p2.frameLocator('#f');
  await fr.locator('.sec-card').first().waitFor();
  ok(await fr.locator('.sec-card').count() === nsec, 'sandboxed iframe (opaque origin, CDN blocked) renders every card');
  await fr.locator('#s57 button.expand').click(); await fr.locator('#s57 a.open').click();
  await fr.locator('#rbody h1').waitFor();
  ok((await fr.locator('#rbody h1').textContent()).includes('Section 57'), 'sandbox: Read Section opens §57 in-page');
  ok(e2.length === 0, 'sandbox: no page errors');
  await b.close();
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
  process.exit(fails ? 1 : 0);
})();

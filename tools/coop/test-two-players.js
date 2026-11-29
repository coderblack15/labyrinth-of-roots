// Plays Act I of The Understudy end to end in a real browser.
// Serve the repo (python3 -m http.server 8000 --bind 127.0.0.1), then:
//   node tools/coop/test-two-players.js solo    alone, with Tyra
//   node tools/coop/test-two-players.js local   two windows on one device
//   node tools/coop/test-two-players.js cloud   two players through a local room server
//     (cd tools/coop-relay && npx wrangler dev first; includes a refresh and resume)
const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:8000/index.html';
const errs = [];
async function openCo(page, q) {
  page.on('pageerror', e => errs.push(page._n + ': ' + e.message));
  await page.goto(BASE + (q || ''), { waitUntil: 'load' });
  await page.waitForFunction(() => !!document.getElementById('coOpenBtn'));
  await page.evaluate(() => document.getElementById('coOpenBtn').click());
  await page.click('#und [data-cohero="0"]');
}
const clk = (p, sel) => p.click('#und ' + sel);
const text = (p) => p.evaluate(() => document.getElementById('undBody').innerText);
async function playPair(A, B) {
  for (const p of [A, B]) await clk(p, '[data-copick="0"]');
  await A.waitForSelector('#und h3:has-text("The ferry ledger")'); await B.waitForSelector('#und h3:has-text("The ferry ledger")');
  // first a disagreement, to test it
  await clk(A, '[data-copick="1"]'); await clk(B, '[data-copick="2"]');
  await A.waitForFunction(() => /arguing/.test(document.getElementById('undBody').innerText));
  await B.waitForSelector('#und [data-copick="2"]:not([disabled])');
  for (const p of [A, B]) await clk(p, '[data-copick="2"]');
  await A.waitForSelector('#und h3:has-text("Two places")'); await B.waitForSelector('#und h3:has-text("Two places")');
  for (const id of ['lofts', 'oak', 'lock']) await clk(A, `[data-cospot="${id}"]`);
  for (const id of ['board', 'coat', 'bed']) { await B.waitForSelector(`#und [data-cospot="${id}"]:not([disabled])`); await clk(B, `[data-cospot="${id}"]`); }
  await A.waitForSelector('#und h3:has-text("after the bell")');
  await B.waitForSelector('#und [data-costand="bridge"]');
  await clk(A, '[data-coq="medal"]'); await clk(A, '[data-coq="dog"]');
  await clk(B, '[data-costand="bridge"]');
  await A.waitForSelector('#und h3:has-text("next morning")'); await B.waitForSelector('#und [data-covote="0"]');
  await clk(A, '[data-covote="0"]'); await clk(B, '[data-covote="0"]');
  await A.waitForSelector('#und h3:has-text("trail")'); await B.waitForSelector('#und h3:has-text("trail")');
  return [await text(A), await text(B)];
}
(async () => {
  const br = await chromium.launch();
  const mode = process.argv[2];
  if (mode === 'solo') {
    const p = await br.newPage({ viewport: { width: 390, height: 844 } }); p._n = 'solo';
    await openCo(p);
    await clk(p, '[data-cogo="solo"]');
    await clk(p, '[data-copass="1"]');
    await p.screenshot({ path: '/tmp/solo-letter.png', fullPage: true });
    await clk(p, '[data-copick="0"]'); await clk(p, '[data-copick="2"]');
    for (const id of ['lofts', 'chapel']) await clk(p, `[data-cospot="${id}"]`);
    await clk(p, '[data-codone="1"]');
    await clk(p, '[data-copass="1"]');
    await p.screenshot({ path: '/tmp/solo-confront.png', fullPage: true });
    await clk(p, '[data-coq="hand"]'); await clk(p, '[data-coq="scar"]'); await clk(p, '[data-costand="bridge"]');
    await clk(p, '[data-covote="1"]');
    const t = await text(p);
    console.log(t.slice(0, 900));
    console.log('J.und', await p.evaluate(() => JSON.stringify((JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /journal/.test(k))) || '{}').und) || 'none')));
    await p.screenshot({ path: '/tmp/solo-end.png', fullPage: true });
  } else if (mode === 'local') {
    const ctx = await br.newContext();
    const A = await ctx.newPage(); A._n = 'A'; const B = await ctx.newPage(); B._n = 'B';
    await openCo(A); await A.click('#und .co-more summary'); await clk(A, '[data-cogo="local"]');
    const code = (await A.textContent('#und .co-code')).trim();
    await openCo(B); await B.click('#und .co-more summary'); await B.fill('#und form[data-cojoin="local"] input', code); await B.click('#und form[data-cojoin="local"] button');
    await A.waitForSelector('#und h3:has-text("torn letter")'); await B.waitForSelector('#und h3:has-text("torn letter")');
    const [a, b] = await playPair(A, B);
    console.log('LOCAL A:\n' + a.slice(0, 600) + '\nLOCAL B:\n' + b.slice(0, 300));
  } else {
    const q = '?relay=ws://127.0.0.1:8787';
    const A = await (await br.newContext({ viewport: { width: 1280, height: 900 } })).newPage(); A._n = 'A';
    const B = await (await br.newContext({ viewport: { width: 390, height: 844 } })).newPage(); B._n = 'B';
    await openCo(A, q); await clk(A, '[data-cogo="host"]');
    await A.waitForSelector('#und .co-code');
    const code = (await A.textContent('#und .co-code')).trim();
    await A.screenshot({ path: '/tmp/cloud-wait.png' });
    await openCo(B, q); await B.fill('#und form[data-cojoin="cloud"] input', code); await B.click('#und form[data-cojoin="cloud"] button');
    await A.waitForSelector('#und h3:has-text("torn letter")'); await B.waitForSelector('#und h3:has-text("torn letter")');
    await B.screenshot({ path: '/tmp/cloud-B-letter.png', fullPage: true });
    // the guest refreshes mid-game and picks it up again
    await clk(A, '[data-copick="0"]');
    await B.reload(); await B.waitForFunction(() => !!document.getElementById('coOpenBtn'));
    await B.evaluate(() => document.getElementById('coOpenBtn').click());
    await clk(B, '[data-coresume="1"]');
    await B.waitForSelector('#und h3:has-text("torn letter")');
    await clk(B, '[data-copick="0"]');
    await A.waitForSelector('#und h3:has-text("The ferry ledger")');
    // replay from ledger: reuse playPair minus the letter step
    await B.waitForSelector('#und h3:has-text("The ferry ledger")');
    for (const p of [A, B]) await clk(p, '[data-copick="2"]');
    await A.waitForSelector('#und h3:has-text("Two places")');
    await B.screenshot({ path: '/tmp/cloud-B-split.png', fullPage: true });
    for (const id of ['lofts', 'oak']) await clk(A, `[data-cospot="${id}"]`); await clk(A, '[data-codone="1"]');
    for (const id of ['board', 'coat', 'shelf']) { await B.waitForSelector(`#und [data-cospot="${id}"]:not([disabled])`); await clk(B, `[data-cospot="${id}"]`); }
    await B.waitForSelector('#und [data-costand="bridge"]');
    await clk(A, '[data-coq="medal"]'); await clk(A, '[data-coq="swim"]'); await clk(B, '[data-costand="lane"]');
    await B.waitForSelector('#und [data-covote="0"]'); await clk(A, '[data-covote="0"]'); await clk(B, '[data-covote="3"]');
    await A.waitForSelector('#und h3:has-text("trail")'); await B.waitForSelector('#und h3:has-text("trail")');
    await B.screenshot({ path: '/tmp/cloud-B-end.png', fullPage: true });
    console.log('CLOUD A:\n' + (await text(A)).slice(0, 700) + '\nCLOUD B:\n' + (await text(B)).slice(0, 400));
  }
  console.log('errors:', errs);
  await br.close();
})().catch(e => { console.error('FAIL', e.message, errs); process.exit(1); });

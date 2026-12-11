// The hub in a browser: npm run test:ui (needs Playwright and Chromium). Build first: npm run build.
const { chromium } = require('playwright');
const path = require('path');
let fails = 0;
const ok = (cond, msg, extra) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); if (!cond) fails++; };
/* Videos stream from hosts a test machine may not reach: their load errors are not page errors. */
const isMedia = (t) => /Failed to load resource/.test(t);

(async () => {
  const b = await chromium.launch();
  const errs = [];
  for (const file of ['index.html', 'beekeeper-hub.html', 'claude/index.html']) {
    const URL0 = 'file://' + path.resolve(__dirname, '../dist/' + file);
    for (const vp of [{ width: 1366, height: 900, name: 'desktop' }, { width: 390, height: 844, name: 'phone', mobile: true }]) {
      if (file !== 'index.html' && vp.name === 'phone') continue;
      const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.mobile, hasTouch: !!vp.mobile });
      const p = await ctx.newPage();
      p.on('pageerror', (e) => errs.push(`${file} ${vp.name}: ${e.message}`));
      p.on('console', (m) => { if (m.type() === 'error' && !isMedia(m.text())) errs.push(`${file} ${vp.name}: ${m.text()}`); });
      const L = `${file} ${vp.name}: `;
      await p.goto(URL0); await p.waitForTimeout(400);

      /* every page renders, with nothing wider than the screen */
      const pages = await p.evaluate(() => Object.keys(BH.PAGES));
      const bad = [];
      for (const id of pages) {
        await p.evaluate((id) => { location.hash = id; }, id); await p.waitForTimeout(80);
        const r = await p.evaluate(() => ({ len: document.querySelector('#view').textContent.trim().length, over: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
        if (r.len < 200 || r.over > 1) bad.push(`${id}: ${r.len} chars, ${r.over}px too wide`);
      }
      ok(pages.length >= 33 && !bad.length, L + `all ${pages.length} pages render and fit`, bad.length ? bad : undefined);
      if (file !== 'index.html') { await ctx.close(); continue; }

      /* the home page: the hero picture plays, and Start now walks a newcomer through */
      await p.evaluate(() => { localStorage.clear(); location.hash = 'home'; }); await p.reload(); await p.waitForTimeout(2200);
      ok(/\bs2\b/.test(await p.getAttribute('.hero-art', 'class')), L + 'the hero picture plays, one beat at a time');
      ok(await p.locator('#view video').count() >= 3 && await p.locator('#view .vlink').count() === 0, L + 'the home page plays its videos right there');
      await p.evaluate(() => { location.hash = 'start'; }); await p.waitForTimeout(300);
      const nj = await p.locator('.journey .jstep').count();
      ok(nj >= 5 && /0 of \d+ done/.test(await p.textContent('.jprog')), L + `Start now: ${nj} steps, none done yet`);
      await p.click('.jstep >> nth=0 >> [data-step-done]'); await p.waitForTimeout(300);
      ok(new RegExp(`1 of ${nj} done`).test(await p.textContent('.jprog')) && await p.locator('.jstep.done').count() === 1, L + 'Start now: ticking Done moves the progress bar');
      ok(await p.locator('.journey video').count() >= 1 && await p.locator('.journey .models, .journey .match').count() >= 1, L + 'Start now: videos and pictures, not just text');

      /* a guide: one step at a time, then all steps */
      await p.evaluate(() => { localStorage.clear(); location.hash = 'record'; }); await p.reload(); await p.waitForTimeout(300);
      ok(/Step 1 of 8/.test(await p.textContent('.prog')), L + 'a guide opens at step 1 of 8');
      await p.click('.nav-steps .btn.pri'); await p.waitForTimeout(250);
      ok(/Step 2 of 8/.test(await p.textContent('.prog')) && /Open the right model/.test(await p.textContent('.step h2')), L + 'Next moves to step 2');
      await p.reload(); await p.waitForTimeout(300);
      ok(/Step 2 of 8/.test(await p.textContent('.prog')), L + 'the step is remembered');
      await p.click('[data-mode="all"]'); await p.waitForTimeout(200);
      ok(await p.locator('.all .step').count() === 8, L + '“All steps” shows the 8 steps');
      await p.click('[data-mode="one"]'); await p.waitForTimeout(150);

      /* the rubric helper reaches an answer */
      await p.evaluate(() => { location.hash = 'rubric'; }); await p.waitForTimeout(250);
      await p.click('.flow .opts button >> nth=0'); await p.waitForTimeout(120);
      await p.click('.flow .opts button >> nth=1'); await p.waitForTimeout(120);
      await p.click('.flow .opts button >> nth=1'); await p.waitForTimeout(150);
      const res = await p.textContent('.flow .res');
      ok(/No, with a flag/.test(res) && /\[FLAG: Contradicts prompt\]/.test(res), L + 'rubric helper: a missed, broken criterion → No with a flag', res.slice(0, 80));
      await p.click('.flow [data-restart]'); await p.waitForTimeout(120);
      ok(await p.locator('.flow .opts button').count() === 2, L + 'Start over goes back to the first question');

      /* country fit: logging Language & locale fit rules out 1 */
      await p.evaluate(() => { location.hash = 'country-fit'; }); await p.waitForTimeout(250);
      await p.click('.flow .opts button >> nth=0'); await p.waitForTimeout(120);
      ok(!/Fully tailored|it felt written/i.test(await p.textContent('.flow .qa')), L + 'with Language & locale fit, “fully tailored” is not offered');

      /* search */
      await p.fill('#q', 'tie breaker'); await p.waitForTimeout(200);
      const hits = await p.$$eval('#sr a', (x) => x.map((a) => a.textContent));
      ok(hits.length > 0, L + 'search finds the tie-breakers', hits.slice(0, 3));
      await p.keyboard.press('Enter'); await p.waitForTimeout(400);
      ok(await p.evaluate(() => location.hash.length > 1), L + 'Enter opens the first result', await p.evaluate(() => location.hash));

      /* a link to a guidelines sub-section scrolls to it */
      await p.evaluate(() => { location.hash = 'g2-evidence-rules'; }); await p.waitForTimeout(600);
      const top = await p.evaluate(() => document.getElementById('evidence-rules').getBoundingClientRect().top);
      ok(top > -5 && top < 300, L + 'a section link lands on its sub-section', top);

      /* the tag finder filters */
      await p.evaluate(() => { location.hash = 'tags'; }); await p.waitForTimeout(250);
      await p.fill('#tag-q', 'currency'); await p.waitForTimeout(200);
      const vis = await p.$$eval('#tax tbody tr', (r) => r.filter((x) => !x.hidden).map((x) => x.textContent));
      ok(vis.length >= 1 && vis.every((t) => /currency/i.test(t)), L + 'the tag finder filters by words', vis.length);

      /* checklists remember their ticks */
      await p.evaluate(() => { location.hash = 'checklist'; }); await p.waitForTimeout(250);
      await p.click('input[data-chk="g14:0"]'); await p.waitForTimeout(250);
      await p.reload(); await p.waitForTimeout(300);
      ok(await p.isChecked('input[data-chk="g14:0"]') && /1 of 14 ticked/.test(await p.textContent('[data-chk-count]')), L + 'a ticked line stays ticked');

      /* the task, step by step, for the UK */
      await p.evaluate(() => { location.hash = 'task'; }); await p.waitForTimeout(250);
      await p.click('[data-loc="uk"]'); await p.waitForTimeout(250);
      ok(/Two models/.test(await p.textContent('#track')) && /Step 1 of 12/.test(await p.textContent('#track .prog')), L + 'UK: two models, 12 steps');

      if (vp.mobile) {
        ok(await p.locator('.tabs a').count() === 5 && await p.isVisible('.tabs'), L + 'phone: five tabs at the bottom');
        await p.click('.tabs a[data-group="rate"]'); await p.waitForTimeout(250);
        ok(await p.evaluate(() => location.hash) === '#satisfaction' && await p.locator('.chips a').count() === 5, L + 'phone: a tab opens its section, with its pages as chips');
      }
      await ctx.close();
    }
  }
  /* every version plays its videos in the page; the Claude version plays its own copies */
  const c = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await c.newPage();
  for (const file of ['index.html', 'beekeeper-hub.html', 'claude/index.html']) {
    await p.goto('file://' + path.resolve(__dirname, '../dist/' + file) + '#videos'); await p.waitForTimeout(400);
    const vids = await p.$$eval('video', (v) => v.map((x) => ({ src: x.getAttribute('src'), poster: x.getAttribute('poster') })));
    ok(vids.length >= 8 && vids.every((v) => v.src && v.poster) && await p.locator('.vlink').count() === 0, `${file}: every video is a player with a poster`, vids.length);
    if (file === 'claude/index.html') ok(vids.every((v) => /^media\//.test(v.src) && /^media\//.test(v.poster)), 'Claude version: videos and posters come from its own files', vids.filter((v) => !/^media\//.test(v.src)).map((v) => v.src));
  }
  await c.close();

  console.log('\nERRORS:', errs.length ? [...new Set(errs)].join('\n') : 'none');
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
  process.exitCode = fails || errs.length ? 1 : 0;
  await b.close();
})();

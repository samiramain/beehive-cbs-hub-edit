/* Beekeeper Hub · pages. Each page is a title, a group, an icon and a render function. */
(function (root) {
  'use strict';
  const BH = root.BH, esc = BH.esc, I = BH.icon, D = BH.data;
  const G = (n) => D.guidelines.filter((g) => g.n === n)[0];
  const guide = (id) => D.guides[id];

  BH.GROUPS = [
    { id: 'start', label: 'Start', icon: 'home', pages: ['home', 'start', 'videos', 'updates'] },
    { id: 'task', label: 'Task', icon: 'task', pages: ['task', 'record'] },
    { id: 'rate', label: 'Rate', icon: 'star', pages: ['satisfaction', 'rubric', 'country-fit', 'ranking', 'tags'] },
    { id: 'check', label: 'Check', icon: 'check', pages: ['hive-tool', 'common-errors', 'checklist', 'examples', 'qc'] },
    { id: 'help', label: 'Help', icon: 'help', pages: ['help', 'troubleshooting', 'guidelines'] }
  ];

  const head = (p, extra) => `<header class="ph"><span class="ph-ic">${I(p.icon, 28)}</span><div><h1>${esc(p.title)}</h1>${p.summary ? `<p>${esc(p.summary)}</p>` : ''}${extra ? `<div class="meta">${extra}</div>` : ''}</div></header>`;
  const short = (items) => items && items.length ? `<section class="short"><h2>In short</h2><ul>${items.map((x) => `<li>${BH.rich(x)}</li>`).join('')}</ul></section>` : '';
  const nextCard = (n) => n ? `<div class="next-card"><span><b>Next:</b> ${esc(n.label)}</span><a class="btn pri" href="#${esc(n.route)}">Go ${I('arrow', 18)}</a></div>` : '';
  const md = (html) => `<div class="md">${html}</div>`;
  /* A long page as cards: the text before the first section, then one card per "## " section. */
  const cards = (html) => {
    const parts = html.split(/(?=<h2 id=")/);
    return md(parts[0]) + `<div class="mdcards">${parts.slice(1).map((p, i) => `<section class="mdcard reveal" style="--i:${i % 4}">${md(p.replace(/(<h2 id="[^"]*">)\s*(?:\p{Extended_Pictographic}\uFE0F?\s*)+/u, '$1'))}</section>`).join('')}</div>`;
  };

  /* ---------- guide pages ---------- */
  function guidePage(id) {
    const g = guide(id);
    return {
      title: g.title, nav: { record: 'Record the conversation', satisfaction: 'Satisfaction & issues', rubric: 'Rubric', 'country-fit': 'Country fit', ranking: 'Ranking & SxS', 'hive-tool': 'Hive Tool' }[id],
      group: g.group, icon: g.icon, summary: g.summary,
      render(host) {
        host.innerHTML = head(this, `<span class="chip amber">${I('list', 14)} ${g.steps.length} steps</span><span class="chip">${I('clock', 14)} ${g.minutes} min</span>`) + short(g.inShort);
        if (g.flow) BH.flow(host, id, g.flow);
        BH.stepper(host, id, g.steps, BH.stepHtml);
        if (g.video) host.insertAdjacentHTML('beforeend', `<h2 class="sec-h">Watch it</h2>${BH.video(BH.videoById(g.video))}`);
        if (id === 'hive-tool') {
          const l = BH.link('hiveTool');
          host.insertAdjacentHTML('beforeend', `<div class="next-card"><span><b>Open Hive Tool</b> · it runs in your browser and keeps your drafts there.</span>${l ? BH.ext(l.url, `Open Hive Tool ${I('ext', 16)}`, 'btn pri') : ''}</div>`);
        }
        host.insertAdjacentHTML('beforeend', nextCard(g.next));
      }
    };
  }

  const P = BH.PAGES = {};

  P.home = {
    title: 'Home', group: 'start', icon: 'home',
    render(host) {
      const wr = BH.link('warRoom'), oc = BH.link('threadsHub'), ht = BH.link('hiveTool');
      const flow = [
        ['task', 'task', 'Read the task', 'Market, phone, user goal, Turn 1 and the next steps.'],
        ['phone', 'record', 'Chat and record', 'Each model in its own app on your phone, one recording each.'],
        ['star', 'satisfaction', 'Rate each model', 'Overall Satisfaction, issues, country fit.'],
        ['rubric', 'rubric', 'Score the rubric', 'Yes, No or N/R on the final state, with the turns.'],
        ['ranking', 'ranking', 'Rank, or the SxS', 'Satisfaction first, then the tie-breakers.']
      ];
      const benefits = [
        ['record', 'record', 'Know exactly what to record', 'What goes in each recording, and what waits until you stop.'],
        ['bulb', 'rubric', 'Pick the right answer fast', 'Answer two or three questions and see what to select and what to write.'],
        ['play', 'videos', 'Every video in one place', 'Webinar, walkthroughs and one clip per model, for your phone.'],
        ['hive', 'hive-tool', 'Catch mistakes before QC', 'Hive Tool checks every field, step by step, with pass or fail.'],
        ['tags', 'tags', 'Find any tag in plain words', 'Describe the problem, get the exact L3 tag.'],
        ['meet', 'help', 'Help when you’re stuck', 'The War Room, QM hours and the OC threads.']
      ];
      const facts = [['3', 'models', 'Agent Gemini, Muse and Dots'], ['CA · AU · UK', 'markets', 'UK tasks: Agent Gemini vs Muse'], ['iOS + Android', 'phones', 'Native apps only, your own phone'], ['1', 'recording per model', 'Home screen to the last reply']];
      host.innerHTML = `
        <section class="hero2">
          <div class="h-copy">
            <h1>Your Beekeeper task, one clear step at a time.</h1>
            <p>Set up, run the chats on your phone, rate, and check, with a video, a picture or an example at every step.</p>
            <div class="row h-cta"><a class="btn pri big" href="#start">${I('rocket', 20)} Start now</a><a class="btn big" href="#task">${I('task', 20)} I’m doing a task</a></div>
            <p class="h-sub">${wr ? BH.ext(wr.url, `${I('meet', 16)} Stuck? Ask a QM live in the War Room`) : ''}</p>
          </div>
          <div class="h-art">${BH.art.hero()}</div>
        </section>

        <section class="sec reveal">
          <h2 class="sec-h">How a task works</h2>
          <ol class="flow5">${flow.map(([icon, route, t, d], i) => `<li style="--i:${i}"><a href="#${route}"><span class="f-ic">${I(icon, 26)}<i>${i + 1}</i></span><b>${esc(t)}</b><small>${esc(d)}</small></a></li>`).join('')}
            <li class="f-end" style="--i:5"><a href="#hive-tool"><span class="f-ic">${I('ok', 26)}</span><b>Check, then submit</b><small>Hive Tool says pass or fail, field by field.</small></a></li></ol>
        </section>

        <section class="sec reveal">
          <div class="sec-row"><h2 class="sec-h">Watch first</h2><a href="#videos">All videos ${I('arrow', 14)}</a></div>
          <div class="watch">${BH.video(BH.videoById('webinar'), { big: true })}<div class="watch-side">${BH.video(BH.videoById('walkthrough'))}${BH.video(BH.videoById('common-errors'))}</div></div>
        </section>

        <section class="sec reveal">
          <h2 class="sec-h">What you get here</h2>
          <div class="benefits">${benefits.map(([icon, route, t, d], i) => `<a class="ben" href="#${route}" style="--i:${i}"><span class="b-ic">${I(icon, 24)}</span><b>${esc(t)}</b><small>${esc(d)}</small></a>`).join('')}</div>
        </section>

        <section class="sec reveal">
          <h2 class="sec-h">At a glance</h2>
          <div class="facts">${facts.map(([big, unit, d]) => `<div class="fact"><b>${esc(big)}</b><span>${esc(unit)}</span><small>${esc(d)}</small></div>`).join('')}</div>
        </section>

        <section class="sec reveal">
          <h2 class="sec-h">Live help</h2>
          <div class="help-strip">
            ${wr ? BH.ext(wr.url, `${I('meet', 24)}<span><b>War Room</b><small>Ask a QM live</small></span>`, 'hs') : ''}
            <a class="hs" href="#help" data-anchor="qms">${I('clock', 24)}<span><b>QM hours</b><small>Who’s online when</small></span></a>
            ${oc ? BH.ext(oc.url, `${I('chat', 24)}<span><b>Threads on OC</b><small>News and answers</small></span>`, 'hs') : ''}
            ${ht ? BH.ext(ht.url, `${I('hive', 24)}<span><b>Hive Tool</b><small>Check your task</small></span>`, 'hs') : ''}
          </div>
        </section>

        <section class="sec reveal">
          <div class="sec-row"><h2 class="sec-h">What’s new</h2><a href="#updates">All updates ${I('arrow', 14)}</a></div>
          <div class="upd">${D.updates.slice(0, 3).map((u, i) => `<a href="#updates" data-anchor="u-${i}"><time>${esc(u.date)}</time><span>${esc(u.title)}</span></a>`).join('')}</div>
        </section>`;
      BH.art.play(BH.$('.hero-art', host));
    }
  };

  P.start = {
    title: 'Start now', group: 'start', icon: 'rocket', summary: 'New to Beekeeper? Six steps from zero to your first task.',
    render(host) {
      const st = D.start, done = (id) => !!BH.state.chk['start:' + id];
      const count = st.journey.filter((j) => done(j.id)).length;
      host.innerHTML = `<header class="ph start-h"><span class="ph-ic">${I('rocket', 28)}</span><div><h1>Start now</h1><p>${esc(st.summary)}</p>
          <div class="jprog"><div class="bar"><i style="width:${(count / st.journey.length) * 100}%"></i></div><span>${count} of ${st.journey.length} done</span></div></div></header>
        <ol class="journey">${st.journey.map((j, i) => `
          <li class="jstep reveal${done(j.id) ? ' done' : ''}" id="j-${esc(j.id)}">
            <div class="jrail"><span class="jn">${done(j.id) ? I('ok', 22) : i + 1}</span></div>
            <div class="jcard">
              <div class="jhead"><span class="jic">${I(j.icon, 22)}</span><div><h2>${esc(j.title)}</h2><p>${esc(j.text)}</p></div></div>
              ${j.video ? BH.video(BH.videoById(j.video), { big: true }) : ''}
              ${BH.visual(j.visual)}
              ${j.warn ? BH.callout({ kind: 'warn', text: j.warn }) : ''}
              ${j.links ? `<div class="jlinks">${j.links.map((l) => `<a class="btn" href="#${esc(l.route)}">${I(l.icon, 18)} ${esc(l.label)}</a>`).join('')}</div>` : ''}
              <label class="jdone"><input type="checkbox" data-step-done="${esc(j.id)}"${done(j.id) ? ' checked' : ''}> Done</label>
            </div>
          </li>`).join('')}</ol>
        <section class="card ready reveal"><div class="sec-row"><h2>Ready for your first task?</h2><span class="chip amber" data-chk-count="ready"></span></div>
          <ul class="md checklist">${st.ready.map((r, i) => `<li class="chk"><input type="checkbox" data-chk="ready:${i}">${esc(r)}</li>`).join('')}</ul></section>`;
      host.addEventListener('change', (e) => {
        const c = e.target.closest('[data-step-done]'); if (!c) return;
        BH.state.chk['start:' + c.getAttribute('data-step-done')] = c.checked; BH.save(); BH.route(true);
      });
    }
  };

  P.videos = {
    title: 'Videos', group: 'start', icon: 'play', summary: 'Every walkthrough, right here. Watch the one for your model and phone.',
    render(host) {
      const vs = D.site.videos;
      const os = BH.state.pref.os || 'Android';
      const card = (v) => `<div id="v-${esc(v.id)}">${BH.video(v)}</div>`;
      host.innerHTML = head(this) + `
        <h2 class="sec-h">Start here</h2><div class="vgrid">${vs.filter((v) => v.group === 'Start here').map(card).join('')}</div>
        <div class="sec-row"><h2 class="sec-h">Each model, on your phone</h2><div class="seg" role="group" aria-label="My phone">${['Android', 'iOS'].map((o) => `<button type="button" data-os2="${o}" aria-pressed="${o === os}">${o}</button>`).join('')}</div></div>
        <div class="vgrid three" id="per-model">${vs.filter((v) => v.group === 'Per model' && v.os === os).map(card).join('')}</div>
        <h2 class="sec-h">Short clips</h2><div class="vgrid">${vs.filter((v) => v.group === 'Short clips').map(card).join('')}</div>`;
    }
  };

  P.updates = {
    title: 'What’s new', group: 'start', icon: 'news', summary: 'Project updates, newest first.',
    render(host) {
      host.innerHTML = head(this) + D.updates.map((u, i) => `<article class="card" id="u-${i}"><span class="chip amber">${esc(u.date)}</span><h2 style="margin-top:8px">${esc(u.title)}</h2>${md(u.html)}</article>`).join('');
    }
  };

  P.task = {
    title: 'The task, step by step', nav: 'The task, step by step', group: 'task', icon: 'task', summary: 'Every screen of the task, in order: what you see and what to do.',
    render(host) {
      const sim = D.sim;
      const loc = BH.state.pref.loc || '';
      host.innerHTML = head(this) + `<p><b>${esc(sim.prompt)}</b></p><p class="muted" style="margin-top:-6px">${esc(sim.promptHelp)}</p>
        <div class="pick" role="group" aria-label="Your locale">${sim.locales.map((l) => `<button type="button" data-loc="${esc(l.id)}" aria-pressed="${l.id === loc}">${esc(l.label)}</button>`).join('')}</div><div id="track"></div>`;
      const show = () => {
        const id = BH.state.pref.loc;
        const t = BH.$('#track', host);
        const l = sim.locales.filter((x) => x.id === id)[0];
        if (!l) { t.innerHTML = BH.callout({ kind: 'note', text: 'Pick your locale to see your exact flow.' }); return; }
        const tr = sim.tracks[l.track];
        t.innerHTML = `<div class="card" style="margin-bottom:16px"><h2>${esc(tr.title)}</h2><p style="margin:0">${esc(tr.summary)}</p></div>`;
        BH.stepper(t, 'task-' + l.track, tr.steps, simStep);
      };
      host.addEventListener('click', (e) => {
        const b = e.target.closest('[data-loc]'); if (!b) return;
        BH.state.pref.loc = b.getAttribute('data-loc'); BH.save();
        BH.$$('[data-loc]', host).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        show();
      });
      show();
    }
  };
  /* The task simulation's text comes from the team's JSON, written with <b> and <code>. */
  function simStep(s, i) {
    const os = BH.state.pref.os || 'Android';
    const vids = s.models ? `<p class="muted">${esc(s.videosLabel || 'Watch a full run:')}</p><div class="row" style="margin-bottom:8px"><span class="muted">My phone:</span><div class="seg" role="group" aria-label="My phone">${['Android', 'iOS'].map((o) => `<button type="button" data-os2="${o}" aria-pressed="${o === os}">${o}</button>`).join('')}</div></div><div class="vgrid">${s.models.map((m) => `<div class="vcard"><h3>${esc(m.name)}</h3>${BH.video({ src: os === 'iOS' ? m.ios : m.android, title: m.name + ' · ' + os, note: '' })}</div>`).join('')}</div>` : '';
    return `<article class="step" data-step="${i}">
      <div class="step-h"><span class="num">${i + 1}</span><div>${s.tag ? `<span class="tag ${esc(s.tag)}">${esc({ phone: 'On your phone', rate: 'Rate', reference: 'Reference', finish: 'Finish' }[s.tag] || s.tag)}</span>` : ''}<h2>${esc(s.name)}</h2></div></div>
      <div class="step-body">
        ${s.see ? `<div class="see"><h3>You’ll see</h3><div>${s.see}</div></div>` : ''}
        ${s.do ? `<div class="todo"><h3>Do this</h3><div>${s.do}</div></div>` : ''}
        ${s.fields ? `<ul class="fieldlist">${s.fields.map((f) => `<li>${f}</li>`).join('')}</ul>` : ''}
        ${s.notes ? `<div class="dd one"><div class="do" style="background:var(--warn-bg);border-color:color-mix(in srgb,var(--warn) 35%,transparent)"><h3 style="color:var(--warn)">${I('alert', 16)} Watch out</h3><ul>${s.notes.map((n) => `<li>${n}</li>`).join('')}</ul></div></div>` : ''}
        ${vids}
      </div></article>`;
  }
  root.document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-os2]'); if (!b) return;
    BH.state.pref.os = b.getAttribute('data-os2'); BH.save(); BH.route(true);
  });

  for (const id of ['record', 'satisfaction', 'rubric', 'country-fit', 'ranking', 'hive-tool']) P[id] = guidePage(id);

  P.tags = {
    title: 'Tag finder', group: 'rate', icon: 'tags', summary: 'Every L2 and its exact [L3] tags. Type a word to filter, tap a tag to copy it.',
    render(host) {
      const s6 = G(6), s7 = G(7);
      host.innerHTML = head(this) + `<div class="filter">${I('search', 20)}<input id="tag-q" type="search" placeholder="Describe the problem: wrong currency, forgot, fake booking…" aria-label="Filter the tags" autocomplete="off"></div><p class="muted" id="tag-n" aria-live="polite"></p>
        <div class="md" id="tax">${s6.html}</div><h2 class="sec-h">When two tags overlap</h2><div class="md">${s7.html}</div>`;
      const tax = BH.$('#tax', host);
      /* Each L2 (h4) with its description and table becomes one block. */
      let block = null;
      Array.from(tax.children).forEach((el) => {
        if (el.tagName === 'H4') { block = root.document.createElement('div'); block.className = 'l2'; el.before(block); }
        else if (el.tagName === 'H3') block = null;
        if (block && el !== block) block.appendChild(el);
      });
      BH.$$('tbody tr', tax).forEach((tr) => {
        const td = tr.cells[0]; if (!td) return;
        const tag = td.textContent.trim();
        if (/^\[.*\]$/.test(tag)) td.innerHTML = `<button class="btn sm ghost" type="button" data-copy="${esc(tag)}" title="Copy the tag" style="font:600 .86rem/1.3 var(--mono);color:var(--k-tag);text-align:left;white-space:normal">${esc(tag)}</button>`;
      });
      const q = BH.$('#tag-q', host), n = BH.$('#tag-n', host);
      q.addEventListener('input', () => {
        const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
        let shown = 0;
        BH.$$('.l2', tax).forEach((b) => {
          const name = (b.querySelector('h4') || {}).textContent || '';
          const nameHit = words.length && words.every((w) => name.toLowerCase().indexOf(w) >= 0);
          let any = false;
          BH.$$('tbody tr', b).forEach((tr) => {
            const hit = !words.length || nameHit || words.every((w) => tr.textContent.toLowerCase().indexOf(w) >= 0);
            tr.hidden = !hit; if (hit) { any = true; shown++; }
          });
          b.hidden = !any;
        });
        BH.$$('h3', tax).forEach((h) => {
          let el = h.nextElementSibling, vis = false;
          while (el && el.tagName !== 'H3') { if (el.classList.contains('l2') && !el.hidden) vis = true; el = el.nextElementSibling; }
          h.hidden = !vis;
          let p = h.nextElementSibling; while (p && p.tagName === 'P') { p.hidden = !vis; p = p.nextElementSibling; }
        });
        n.textContent = words.length ? (shown ? `${shown} tag${shown === 1 ? '' : 's'} match` : 'No tag matches. Try other words, or check “When two tags overlap” below.') : '';
      });
    }
  };

  P['common-errors'] = {
    title: 'Common errors', group: 'check', icon: 'alert', summary: 'Almost every send-back comes from these few problems. Run this list before your next attempt.',
    render(host) { host.innerHTML = head(this) + cards(D.md.commonErrors); }
  };

  P.checklist = {
    title: 'Before you submit', nav: 'Checklist', group: 'check', icon: 'check', summary: 'The pre-submission checklist. Tick each line; your ticks stay in this browser.',
    render(host) {
      host.innerHTML = head(this, `<span class="chip amber" data-chk-count="g14"></span><button class="btn sm ghost" type="button" data-clear-chk>${I('redo', 14)} Untick all</button>`) + md(G(14).html);
      host.addEventListener('click', (e) => {
        if (!e.target.closest('[data-clear-chk]')) return;
        Object.keys(BH.state.chk).forEach((k) => { if (k.indexOf('g14:') === 0) delete BH.state.chk[k]; });
        BH.save(); BH.$$('input[data-chk^="g14:"]', host).forEach((c) => { c.checked = false; }); BH.$$('[data-chk-count]').forEach(BH.count);
      });
    }
  };

  P.examples = {
    title: 'Rated examples', group: 'check', icon: 'book', summary: 'The templates, five rated examples and a full task rated end to end. Open one at a time.',
    render(host) {
      const parts = G(12).html.split(/(?=<h3 id=")/);
      host.innerHTML = head(this) + md(parts[0]) + parts.slice(1).map((p, i) => {
        const m = /^<h3 id="([^"]+)">([\s\S]*?)<\/h3>/.exec(p);
        return `<details class="ex-d" id="${m ? m[1] : 'ex-' + i}"${i === 0 ? '' : ''}><summary>${m ? m[2] : 'Example'}</summary>${md(p.replace(/^<h3[\s\S]*?<\/h3>/, ''))}</details>`;
      }).join('');
    }
  };

  P.qc = {
    title: 'How QC reviews', group: 'check', icon: 'qc', summary: 'Every check a reviewer runs on your task, and what earns each score.',
    render(host) {
      const q = D.qc;
      host.innerHTML = head(this) + `<p>${q.lead}</p>
        <div class="grid" style="margin:12px 0 6px">${q.scoreBoxes.map((b) => `<div class="tile" style="cursor:default"><b>${esc(b.label)} · ${esc(b.n)}</b><span>${esc(b.text)}</span></div>`).join('')}</div>
        <details class="ex-d"><summary>How to read a check</summary><div class="md"><ol>${q.steps.map((s) => `<li>${s}</li>`).join('')}</ol></div></details>
        ${q.groups.map((g) => `<section class="qcg"><h3 id="qc-${esc(g.id)}">${esc(g.title)}</h3>${g.cards.map((c) => `<details class="qcc"><summary>${esc(c.name)}</summary><div class="o"><div class="md">${c.bodyHtml}</div>${c.options.map((o) => `<div class="${o.kind === 'fail' ? 'f' : o.kind === 'nonfail' ? 'nf' : 'ni'}"><b>${esc(o.tag)} · ${esc(o.score)}</b>${o.html}</div>`).join('')}</div></details>`).join('')}</section>`).join('')}
        <p class="muted" style="margin-top:18px">${esc(q.footer)}</p>`;
    }
  };

  P.help = {
    title: 'Get help', group: 'help', icon: 'help', summary: 'Ask a QM live, see who’s online when, and find the right thread.',
    render(host) {
      const s = D.site, wr = BH.link('warRoom');
      const oh = s.officeHours || {};
      host.innerHTML = head(this) + `
        ${wr ? `<section class="wr"><span class="ic">${I('meet', 28)}</span><div><h2>War Room</h2><p>Ask a QM live. Bring your Conversation ID.</p></div>${BH.ext(wr.url, `Join ${I('ext', 16)}`, 'btn pri')}</section>` : ''}
        <h2 class="sec-h" id="office-hours">Office hours</h2>
        ${oh.sessions && oh.sessions.length ? `<div class="qms">${oh.sessions.map((x) => `<div class="qm"><b>${esc(x.title || 'Office hours')}</b><div class="hrs">${I('clock', 16)}<span>${esc(x.when)}</span></div>${x.url ? BH.ext(x.url, `Join ${I('ext', 14)}`) : ''}</div>`).join('')}</div>` : `<p>${esc(oh.note || '')} ${BH.link('threadsHub') ? BH.ext(BH.link('threadsHub').url, 'See the Beekeeper threads ' + I('ext', 14)) : ''}</p>`}
        <h2 class="sec-h" id="qms">QMs and their hours</h2>
        <div class="qms">${s.qms.map((q) => `<div class="qm"><b>${esc(q.name)}</b><span class="muted">${esc(q.role || '')}</span><div class="hrs">${I('clock', 16)}<span>${esc(q.hours || '')}</span></div>${q.url ? BH.ext(q.url, esc(q.contact) + ' ' + I('ext', 13)) : esc(q.contact || '')}</div>`).join('')}</div>
        <h2 class="sec-h" id="threads">Threads on OC</h2>
        <div class="links">${s.threads.map((t) => { const l = BH.link(t.link); return l ? BH.ext(l.url, `${I('chat', 22)}<span><b>${esc(t.title)}</b><small>${esc(t.note)}</small></span>`) : `<div class="soonbox">${I('chat', 22)}<span><b>${esc(t.title)}</b><small>${esc(t.note)} Link not published yet.</small></span></div>`; }).join('')}</div>
        <h2 class="sec-h">Which one?</h2>${md(D.md.help)}`;
    }
  };

  P.troubleshooting = {
    title: 'Troubleshooting', group: 'help', icon: 'tool', summary: 'Share links, PDFs, resetting an agent, and what to do when you can’t see Agent Gemini.',
    render(host) { host.innerHTML = head(this) + cards(D.md.troubleshooting); }
  };

  P.guidelines = {
    title: 'Full guidelines', group: 'help', icon: 'book', summary: 'All 14 sections, as in the official guidelines. Use them when a step needs the full rule.',
    render(host) {
      const l = BH.link('guidelines');
      host.innerHTML = head(this) + `${BH.callout({ kind: 'note', text: 'The official guidelines in the task are the source of truth. This hub restates them section by section.' })}
        ${l ? `<p>${BH.ext(l.url, 'Open the official guidelines ' + I('ext', 14))}</p>` : ''}
        <div class="toc">${D.guidelines.map((g) => `<a href="#g${g.n}"><b>${g.n}</b>${esc(g.title)}</a>`).join('')}</div>${md(D.intro)}`;
    }
  };
  for (const g of D.guidelines) {
    P['g' + g.n] = {
      title: `${g.n}. ${g.title}`, group: 'help', icon: 'book', navAs: 'guidelines',
      render(host) {
        const prev = G(g.n - 1), next = G(g.n + 1);
        host.innerHTML = `<p class="crumb"><a href="#guidelines">Full guidelines</a> › Section ${g.n}</p><header class="ph"><span class="ph-ic"><b style="font-size:1.3rem">${g.n}</b></span><div><h1>${esc(g.title)}</h1></div></header>
          ${g.subs.length ? `<nav class="subnav" aria-label="In this section">${g.subs.map((s) => `<a href="#g${g.n}" data-anchor="${esc(s.slug)}">${esc(s.title)}</a>`).join('')}</nav>` : ''}
          ${md(g.html)}
          <nav class="pager" aria-label="Sections">${prev ? `<a class="btn" href="#g${prev.n}">${I('back', 16)} ${prev.n}. ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a class="btn" href="#g${next.n}">${next.n}. ${esc(next.title)} ${I('arrow', 16)}</a>` : '<span></span>'}</nav>`;
      }
    };
  }
})(window);

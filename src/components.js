/* Beekeeper Hub · components: videos, visuals, the step-by-step guide and the decision helper. */
(function (root) {
  'use strict';
  const BH = root.BH, esc = BH.esc, I = BH.icon, doc = root.document;

  /* ---------- videos: played in the page, or a "watch" link where the page can't play them ---------- */
  BH.videoById = (id) => BH.data.site.videos.filter((v) => v.id === id)[0];
  BH.video = (v) => {
    if (!v) return '';
    if (BH.variant === 'artifact') {
      return `<a class="vlink" href="${esc(v.src)}" target="_blank" rel="noopener noreferrer"><span class="play">${I('play', 22)}</span><span><b>${esc(v.title)}</b><small>${esc(v.note || 'Opens the video in a new tab')}</small></span>${I('ext', 18)}</a>`;
    }
    return `<figure class="vid"><video controls preload="metadata" playsinline src="${esc(v.src)}"></video><figcaption>${esc(v.title)}${v.note ? ' · ' + esc(v.note) : ''} · <a href="${esc(v.src)}" target="_blank" rel="noopener noreferrer">Open in a new tab</a></figcaption></figure>`;
  };

  BH.callout = (c) => `<div class="callout ${esc(c.kind || 'note')}">${c.title ? `<h3>${esc(c.title)}</h3>` : ''}<p>${BH.rich(c.text)}</p></div>`;

  /* ---------- the pictures inside a step ---------- */
  BH.visual = (v) => {
    if (!v) return '';
    if (v.kind === 'video') return BH.video(BH.videoById(v.video));
    if (v.kind === 'image') return `<figure class="shot"><img src="${esc(v.src)}" alt="${esc(v.alt)}" loading="lazy"><figcaption>${esc(v.alt)}</figcaption></figure>`;
    if (v.kind === 'timeline') return `<div class="timeline" aria-label="What the recording covers, in order">${v.items.map((x, i) => `${i ? '<i aria-hidden="true">›</i>' : ''}<span class="${(v.highlight || []).indexOf(i) >= 0 ? 'hl' : ''}">${esc(x)}</span>`).join('')}</div>`;
    if (v.kind === 'example') {
      const line = (parts) => parts.map((p) => typeof p === 'string' ? esc(p) : `<span class="k-${esc(p.k)}">${esc(p.t)}</span>`).join('');
      const plain = v.lines.map((parts) => parts.map((p) => typeof p === 'string' ? p : p.t).join('')).join('\n');
      return `<div class="ex"><div class="ex-h"><span>${esc(v.label)} · example</span><button class="btn sm ghost" type="button" data-copy="${esc(plain)}">${I('copy', 15)} Copy</button></div><div class="ex-b">${v.lines.map(line).join('<br>')}</div>${v.legend ? `<div class="legend">${Object.keys(v.legend).map((k) => `<span class="k-${esc(k)}">${esc(v.legend[k])}</span>`).join('')}</div>` : ''}</div>`;
    }
    if (v.kind === 'table') return `<div class="tbl"><table class="stack"><thead><tr>${v.head.map((x) => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${v.rows.map((r) => `<tr>${r.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    if (v.kind === 'levels') return `<div class="levels"><div><b>L1 · dimension</b><small>The broad area. 4 of them. You never pick one.</small><em>Execution &amp; Outcome</em></div><div><b>L2 · sub-dimension</b><small>What went wrong. 15 of them. You pick 1 to 3 in Issues #1–#3.</small><em>Action completion</em></div><div><b>L3 · loss tag</b><small>The exact mistake, copied into Detail of Issues.</small><em>[Explanation instead of creation]</em></div></div>`;
    if (v.kind === 'scale') return `<div class="scale">${v.items.map((x) => `<div class="${esc(x[3])}"><b class="n">${esc(x[0])}</b><span><b>${esc(x[1])}</b><small>${esc(x[2])}</small></span></div>`).join('')}</div>`;
    if (v.kind === 'ladder') return `<div class="ladder">${v.items.map((x, i) => `${i ? '<div class="down">↓ still tied</div>' : ''}<div class="rung"><div class="q"><b>${esc(x[0])}</b></div><div class="arr" aria-hidden="true">→</div><div class="a">${esc(x[1])}</div></div>`).join('')}${v.last ? `<div class="down">↓ still tied</div><div class="end"><b>${esc(v.last[0])}</b><small>${esc(v.last[1])}</small></div>` : ''}</div>`;
    if (v.kind === 'sxs') return `<div class="sxs">${v.items.map((x) => `<span>${esc(x)}</span>`).join('')}</div>`;
    return '';
  };

  const doDont = (s) => {
    if (!s.do && !s.dont) return '';
    const col = (cls, h, icon, items) => items && items.length ? `<div class="${cls}"><h3>${I(icon, 16)} ${h}</h3><ul>${items.map((x) => `<li>${BH.rich(x)}</li>`).join('')}</ul></div>` : '';
    return `<div class="dd${s.do && s.dont ? '' : ' one'}">${col('do', 'Do', 'ok', s.do)}${col('dont', 'Don’t', 'no', s.dont)}</div>`;
  };
  const moreLink = (m) => m ? `<p class="more">${I('book', 16)} Full rule: <a href="#${esc(m.route)}">${esc(m.label)}</a></p>` : '';

  BH.stepHtml = (s, i, total) => `
    <article class="step" data-step="${i}">
      <div class="step-h"><span class="num">${i + 1}</span><div><h2>${esc(s.title)}</h2>${s.text ? `<p>${BH.rich(s.text)}</p>` : ''}</div></div>
      <div class="step-body">
        ${BH.visual(s.visual)}
        ${s.list ? `<ul class="vlist">${s.list.map((x) => `<li><b>${esc(x[0])}</b><span>${BH.rich(x[1])}</span></li>`).join('')}</ul>` : ''}
        ${s.chips ? `<div class="cats">${s.chips.map((c) => `<button type="button" data-copy="${esc(c)}" title="Copy">${esc(c)}</button>`).join('')}</div>` : ''}
        ${doDont(s)}
        ${s.callout ? BH.callout(s.callout) : ''}
        ${s.good || s.bad ? `<div class="gb">${s.good ? `<div class="good"><b>${I('ok', 16)} Good</b>${esc(s.good)}</div>` : ''}${s.bad ? `<div class="bad"><b>${I('no', 16)} Too vague</b>${esc(s.bad)}</div>` : ''}</div>` : ''}
        ${s.tip ? BH.callout({ kind: 'tip', text: s.tip }) : ''}
        ${moreLink(s.more)}
      </div>
    </article>`;

  /* ---------- the step-by-step guide: one step at a time, or all of them ---------- */
  BH.stepper = (host, key, steps, render) => {
    const pos = () => Math.max(0, Math.min(steps.length - 1, BH.state.pos[key] || 0));
    const mode = () => BH.state.pref.all ? 'all' : 'one';
    const wrap = BH.h('<div class="stepper"></div>');
    host.appendChild(wrap);
    function paint(anim) {
      const at = pos();
      if (mode() === 'all') {
        wrap.innerHTML = `${bar('all')}<div class="all">${steps.map((s, i) => render(s, i)).join('')}</div>`;
      } else {
        wrap.innerHTML = `${bar('one')}
          <div class="prog"><div class="bar"><i style="width:${((at + 1) / steps.length) * 100}%"></i></div><span>Step ${at + 1} of ${steps.length}</span></div>
          <div class="dots" role="list">${steps.map((s, i) => `<button type="button" role="listitem" data-go="${i}" class="${i < at ? 'done' : ''}"${i === at ? ' aria-current="step"' : ''} aria-label="Step ${i + 1}: ${esc(s.title || s.name)}" title="${esc(s.title || s.name)}">${i + 1}</button>`).join('')}</div>
          ${render(steps[at], at)}
          <div class="nav-steps">${at > 0 ? `<button class="btn" type="button" data-go="${at - 1}">${I('back', 18)} Back</button>` : '<span></span>'}${at < steps.length - 1 ? `<button class="btn pri" type="button" data-go="${at + 1}">Next ${I('arrow', 18)}</button>` : `<span class="chip amber">${I('ok', 15)} Last step</span>`}</div>`;
        const card = BH.$('.step', wrap);
        if (anim && card && !BH.reduced()) card.classList.add('anim');
      }
      BH.enhance(wrap);
    }
    function bar(m) {
      return `<div class="mode"><div class="seg" role="group" aria-label="How to show the steps"><button type="button" data-mode="one" aria-pressed="${m === 'one'}">One at a time</button><button type="button" data-mode="all" aria-pressed="${m === 'all'}">All steps</button></div></div>`;
    }
    wrap.addEventListener('click', (e) => {
      const go = e.target.closest('[data-go]'), m = e.target.closest('[data-mode]');
      if (go) {
        BH.state.pos[key] = +go.getAttribute('data-go'); BH.save(); paint(true);
        const top = wrap.getBoundingClientRect().top;
        if (top < 0 || top > root.innerHeight * .6) wrap.scrollIntoView({ block: 'start', behavior: BH.reduced() ? 'auto' : 'smooth' });
      }
      if (m) { BH.state.pref.all = m.getAttribute('data-mode') === 'all'; BH.save(); paint(false); }
    });
    wrap.addEventListener('keydown', (e) => {
      if (mode() !== 'one' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight' && pos() < steps.length - 1) { BH.state.pos[key] = pos() + 1; BH.save(); paint(true); BH.$('[data-go]', wrap) && BH.$('.nav-steps .btn.pri, .nav-steps .btn', wrap).focus(); }
      if (e.key === 'ArrowLeft' && pos() > 0) { BH.state.pos[key] = pos() - 1; BH.save(); paint(true); }
    });
    paint(false);
    return { go: (i) => { BH.state.pos[key] = i; BH.save(); paint(true); } };
  };

  /* ---------- the decision helper: a few questions, then the answer to select and what to write ---------- */
  BH.flow = (host, key, f) => {
    const box = BH.h(`<section class="flow" aria-labelledby="flow-${esc(key)}"><div class="flow-h"><h2 id="flow-${esc(key)}">${I('bulb', 20)} ${esc(f.title)}</h2><button class="btn sm ghost" type="button" data-restart hidden>${I('redo', 15)} Start over</button></div>${f.intro ? `<p class="in">${esc(f.intro)}</p>` : ''}<div class="trail"></div><div class="body" aria-live="polite"></div></section>`);
    host.appendChild(box);
    let path = [];
    function paint() {
      const id = path.length ? path[path.length - 1].to : f.start;
      const node = f.nodes[id];
      BH.$('.trail', box).innerHTML = path.map((p) => `<span>${esc(p.label)}</span>`).join('');
      BH.$('[data-restart]', box).hidden = !path.length;
      const body = BH.$('.body', box);
      if (node.result) {
        const r = node.result;
        body.innerHTML = `<div class="qa"><div class="res ${esc(r.tone || '')}"><div class="val">${I(r.tone === 'ok' ? 'ok' : r.tone === 'err' ? 'no' : 'flag', 22)} Select: ${esc(r.value)}</div><p>${BH.rich(r.text)}</p>
          ${r.template ? `<div class="tpl"><code>${esc(r.template)}</code><button class="btn sm" type="button" data-copy="${esc(r.template)}">${I('copy', 15)} Copy</button></div>` : ''}
          ${r.fields ? `<div class="fields">${r.fields.map((x) => `<div><b>${esc(x[0])} · example</b><code>${esc(x[1])}</code></div>`).join('')}</div>` : ''}
          ${r.checks ? `<p><b>Before you keep it:</b></p><ul class="checks">${r.checks.map((c) => `<li>${I('ok', 16)}<span>${BH.rich(c)}</span></li>`).join('')}</ul>` : ''}
          ${r.warn ? BH.callout({ kind: 'warn', text: r.warn }) : ''}
          ${node.more ? BH.callout({ kind: 'note', text: node.more }) : ''}
        </div></div>`;
      } else {
        body.innerHTML = `<div class="qa"><h3>${esc(node.q)}</h3>${node.help ? `<p class="help">${BH.rich(node.help)}</p>` : ''}<div class="opts">${node.options.map((o, i) => `<button type="button" data-opt="${i}"><span>${esc(o.label)}</span>${I('arrow', 18)}</button>`).join('')}</div></div>`;
      }
      if (!BH.reduced()) { const qa = BH.$('.qa', body); if (qa) { qa.style.animation = 'none'; void qa.offsetWidth; qa.style.animation = ''; } }
    }
    box.addEventListener('click', (e) => {
      const o = e.target.closest('[data-opt]');
      if (o) {
        const id = path.length ? path[path.length - 1].to : f.start;
        const opt = f.nodes[id].options[+o.getAttribute('data-opt')];
        path.push({ label: opt.label, to: opt.to });
        paint();
        const b = BH.$('.opts button, .res', box); if (b && b.focus) b.setAttribute('tabindex', '-1');
      }
      if (e.target.closest('[data-restart]')) { path = []; paint(); }
    });
    paint();
  };

  /* ---------- after any HTML lands in the page: videos, checklists, table labels, copy buttons ---------- */
  BH.enhance = (el) => {
    BH.$$('.vslot', el).forEach((slot) => {
      const src = slot.getAttribute('data-src');
      const known = BH.data.site.videos.filter((v) => v.src === src)[0];
      const prev = slot.previousElementSibling;
      const title = known ? known.title : (prev && /^H[2-4]$/.test(prev.tagName) ? prev.textContent : prev && prev.textContent.length < 80 ? prev.textContent : 'Video');
      slot.outerHTML = BH.video(known || { src, title, note: '' });
    });
    BH.$$('input[data-chk]', el).forEach((c) => {
      const k = c.getAttribute('data-chk');
      c.checked = !!BH.state.chk[k];
      c.setAttribute('aria-label', c.parentElement.textContent.trim().slice(0, 120));
      c.addEventListener('change', () => { BH.state.chk[k] = c.checked; BH.save(); BH.$$('[data-chk-count]').forEach(BH.count); });
    });
    BH.$$('table.stack', el).forEach((t) => {
      const heads = BH.$$('thead th', t).map((th) => th.textContent.trim());
      BH.$$('tbody tr', t).forEach((tr) => BH.$$('td', tr).forEach((td, i) => td.setAttribute('data-l', heads[i] || '')));
    });
    BH.$$('pre', el).forEach((pre) => {
      if (pre.parentElement.classList.contains('copy-box')) return;
      const box = doc.createElement('div'); box.className = 'copy-box';
      pre.replaceWith(box); box.appendChild(pre);
      box.insertAdjacentHTML('beforeend', `<button class="btn sm" type="button" data-copy-pre>${I('copy', 15)} Copy</button>`);
    });
  };
  BH.count = (node) => {
    const page = node.getAttribute('data-chk-count');
    const all = BH.$$(`input[data-chk^="${page}:"]`);
    const on = all.filter((c) => c.checked).length;
    node.textContent = `${on} of ${all.length} ticked`;
  };

  doc.addEventListener('click', (e) => {
    const c = e.target.closest('[data-copy]');
    if (c) { BH.copy(c.getAttribute('data-copy'), c.tagName === 'BUTTON' && c.classList.contains('btn') ? c : null); return; }
    const p = e.target.closest('[data-copy-pre]');
    if (p) BH.copy(p.parentElement.querySelector('pre').textContent, p);
  });
})(window);

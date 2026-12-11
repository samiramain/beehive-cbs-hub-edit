// Builds the Beekeeper Hub into one HTML page, in three versions:
//   dist/index.html             the website (GitHub Pages): media files sit beside it in dist/media
//   dist/beekeeper-hub.html     one file to send around: pictures inside it, videos stream from the web
//   dist/beekeeper-hub-claude.html  the same for a Claude artifact: videos become "watch" links
// Content lives in content/: site.json (links, QMs, videos), guides/*.mjs (step-by-step guides),
// source/*.md (pages and the full guidelines), task-simulation.json and qc-guide.json.
import { readFileSync, writeFileSync, mkdirSync, existsSync, cpSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Marked } from 'marked';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
/* Where the videos kept in media/ are also published, for the one-file versions. */
const MEDIA_BASE = 'https://jp-999.github.io/beekeeper-hub/';
const warnings = [];

/* ---------- content ---------- */
const site = JSON.parse(read('content/site.json'));
const sim = JSON.parse(read('content/task-simulation.json'));
const qc = JSON.parse(read('content/qc-guide.json'));
const GUIDE_IDS = ['record', 'satisfaction', 'rubric', 'country-fit', 'ranking', 'hive-tool'];
const guides = {};
for (const id of GUIDE_IDS) guides[id] = (await import(pathToFileURL(join(ROOT, 'content/guides', id + '.mjs')).href)).default;

/* Old hub addresses, as used in the Markdown, and the page each one is now. */
const PATHS = {
  '/': 'home', '/start/': 'start', '/onboarding/': 'videos', '/updates/': 'updates', '/guidelines/': 'guidelines',
  '/taxonomy/': 'tags', '/task-simulation/': 'task', '/examples/': 'examples', '/easy-fixes/': 'g13',
  '/common-errors/': 'common-errors', '/qc-guide/': 'qc', '/checklist/': 'checklist', '/troubleshooting/': 'troubleshooting', '/contact/': 'help'
};

export const slug = (s) => String(s).toLowerCase()
  .replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, ' ')
  .replace(/[‘’'’]/g, '').replace(/[^\p{L}\p{N}\s-]/gu, ' ')
  .trim().replace(/[\s-]+/g, '-').replace(/^-+|-+$/g, '');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();

/* ---------- Markdown ---------- */
function linkTo(href, page) {
  const m = /^section:(\d+)(?:#(.+))?$/.exec(href);
  if (m) return { route: 'g' + m[1] + (m[2] ? '-' + slug(m[2]) : '') };
  const c = /^config:(\w+)$/.exec(href);
  if (c) {
    const l = site.links[c[1]];
    if (!l) { warnings.push(`${page}: unknown link config:${c[1]}`); return { missing: true }; }
    return l.url ? { url: l.url } : { missing: true };
  }
  const p = /^(\/[\w-]*\/?)(?:#(.*))?$/.exec(href);
  if (p) {
    const path = p[1].endsWith('/') ? p[1] : p[1] + '/';
    if (PATHS[path]) return { route: PATHS[path], anchor: p[2] ? slug(p[2]) : '' };
    warnings.push(`${page}: unknown hub path ${href}`);
    return { missing: true };
  }
  if (href.startsWith('#')) return { route: page, anchor: slug(href.slice(1)) };
  return { url: href };
}

function renderMd(src, page) {
  const md = new Marked({ gfm: true });
  md.use({
    renderer: {
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        return `<h${depth} id="${slug(inner)}">${inner}</h${depth}>\n`;
      },
      link({ href, title, tokens }) {
        const inner = this.parser.parseInline(tokens);
        const t = linkTo(href, page);
        if (t.missing) return `<span class="soon" title="Link not published yet">${inner}</span>`;
        if (t.route) return `<a href="#${t.route}"${t.anchor ? ` data-anchor="${esc(t.anchor)}"` : ''}>${inner}</a>`;
        return `<a href="${esc(t.url)}" target="_blank" rel="noopener noreferrer"${title ? ` title="${esc(title)}"` : ''}>${inner}</a>`;
      },
      image({ href, text: alt }) {
        return `<img src="${esc(href)}" alt="${esc(alt)}" loading="lazy">`;
      },
      table(token) {
        const head = token.header.map((c) => `<th>${this.parser.parseInline(c.tokens)}</th>`).join('');
        const body = token.rows.map((r) => `<tr>${r.map((c) => `<td>${this.parser.parseInline(c.tokens)}</td>`).join('')}</tr>`).join('\n');
        return `<div class="tbl"><table class="${token.header.length <= 4 ? 'stack' : ''}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>\n`;
      }
    }
  });
  let html = md.parse(src.replace(/<!--[\s\S]*?-->/g, ''));
  /* GitHub callouts: > [!NOTE] … */
  html = html.replace(/<blockquote>\s*<p>\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(?:<br>)?\s*([\s\S]*?)<\/blockquote>/g, (m, kind, body) => {
    const k = { NOTE: 'note', TIP: 'tip', IMPORTANT: 'important', WARNING: 'warn', CAUTION: 'caution' }[kind];
    return `<div class="callout ${k}"><p>${body.trim()}</div>`;
  });
  /* Videos become slots the page fills in for its version. */
  html = html.replace(/<video[\s\S]*?<source src="([^"]+)"[\s\S]*?<\/video>/g, (m, src) => `<div class="vslot" data-src="${esc(src)}"></div>`);
  /* Task lists become checklists people can tick. */
  let n = 0;
  html = html.replace(/<li><input (?:checked="" )?disabled="" type="checkbox">\s*/g, () => `<li class="chk"><input type="checkbox" data-chk="${page}:${n++}">`);
  return html;
}

/* The guidelines, split into their 14 sections. */
const gl = read('content/source/guidelines.md').replace(/<!--[\s\S]*?-->/g, '');
const parts = gl.split(/^## (?=\d+\. )/m);
const guidelines = parts.slice(1).map((chunk) => {
  const nl = chunk.indexOf('\n');
  const title = chunk.slice(0, nl).trim();
  const n = +/^(\d+)\./.exec(title)[1];
  const body = chunk.slice(nl + 1);
  const html = renderMd(body, 'g' + n);
  const subs = [...body.matchAll(/^### (.+)$/gm)].map((x) => ({ title: x[1].replace(/\*\*/g, '').trim(), slug: slug(x[1].replace(/\*\*/g, '')) }));
  return { n, title: title.replace(/^\d+\.\s*/, ''), html, subs };
});
if (guidelines.length !== 14) warnings.push(`expected 14 guideline sections, found ${guidelines.length}`);
const intro = renderMd(parts[0].replace(/^# .*$/m, ''), 'guidelines');

/* Updates: one entry per "## date · title". */
const updates = read('content/source/updates.md').replace(/<!--[\s\S]*?-->/g, '').split(/^## /m).slice(1).map((chunk) => {
  const nl = chunk.indexOf('\n');
  const head = chunk.slice(0, nl).trim();
  const [date, ...rest] = head.split(' · ');
  return { date: date.trim(), title: rest.join(' · ').trim(), html: renderMd(chunk.slice(nl + 1), 'updates') };
});

const md = {
  start: renderMd(read('content/source/start.md'), 'start'),
  commonErrors: renderMd(read('content/source/common-errors.md'), 'common-errors'),
  troubleshooting: renderMd(read('content/source/troubleshooting.md'), 'troubleshooting'),
  help: renderMd(read('content/source/help.md'), 'help')
};

/* ---------- search ---------- */
const search = [];
const add = (route, title, body, extra) => search.push(Object.assign({ r: route, t: title, x: text(body || '').slice(0, 600) }, extra || {}));
for (const g of Object.values(guides)) {
  add(g.id, g.title, g.summary + ' ' + (g.inShort || []).join(' '));
  (g.steps || []).forEach((s, i) => add(g.id, s.title, [s.text, ...(s.do || []), ...(s.dont || [])].join(' '), { s: i, p: g.title }));
}
for (const g of guidelines) {
  const pieces = g.html.split(/(?=<h3 id=")/);
  add('g' + g.n, `${g.n}. ${g.title}`, pieces[0], { p: 'Guidelines' });
  for (const piece of pieces.slice(1)) {
    const id = /^<h3 id="([^"]+)">([\s\S]*?)<\/h3>/.exec(piece);
    if (id) add('g' + g.n, text(id[2]), piece.replace(/^<h3[\s\S]*?<\/h3>/, ''), { a: id[1], p: `Guidelines · ${g.n}. ${g.title}` });
  }
}
for (const [route, html, label] of [['start', md.start, 'Get set up'], ['common-errors', md.commonErrors, 'Common errors'], ['troubleshooting', md.troubleshooting, 'Troubleshooting'], ['help', md.help, 'Get help']]) {
  for (const piece of html.split(/(?=<h2 id=")/)) {
    const id = /^<h2 id="([^"]+)">([\s\S]*?)<\/h2>/.exec(piece);
    if (id) add(route, text(id[2]), piece.replace(/^<h2[\s\S]*?<\/h2>/, ''), { a: id[1], p: label });
  }
}
for (const u of updates) add('updates', u.title, u.html, { p: 'What’s new · ' + u.date });
for (const v of site.videos) add('videos', v.title, v.note, { p: 'Videos', a: 'v-' + v.id });
for (const q of site.qms) add('help', q.name, `${q.role} ${q.hours} ${q.contact}`, { p: 'QMs', a: 'qms' });
for (const [k, tr] of Object.entries(sim.tracks)) tr.steps.forEach((s, i) => add('task', s.name, [s.see, s.do, ...(s.notes || [])].join(' '), { p: k === 'uk' ? 'Task, step by step · UK' : 'Task, step by step · Canada & Australia' }));

/* ---------- assemble ---------- */
const data = { site, guides, guidelines, intro, updates, md, sim, qc, search, built: site.updated };

const mime = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml' };
function inlineImages(json) {
  return json.replace(/media\/[\w./-]+\.(?:png|jpe?g|webp|gif|svg)/g, (p) => {
    if (!existsSync(join(ROOT, p))) { warnings.push(`missing image ${p}`); return p; }
    return `data:${mime[extname(p)]};base64,${readFileSync(join(ROOT, p)).toString('base64')}`;
  });
}
function videosTo(json, base) {
  return json.replace(/media\/[\w./-]+\.mp4/gi, (p) => base + p);
}

const tpl = read('src/index.html');
const css = read('src/styles.css');
const js = ['src/core.js', 'src/components.js', 'src/pages.js', 'src/main.js'].map(read).join('\n');
const build = (variant) => {
  let json = JSON.stringify(data);
  if (variant !== 'web') json = videosTo(inlineImages(json), MEDIA_BASE);
  json = json.replace(/</g, '\\u003c');
  let mascot = 'media/brand/beekeeper.png';
  if (variant !== 'web') mascot = inlineImages(mascot);
  return tpl
    .replace('/*CSS*/', () => css)
    .replace('/*DATA*/', () => json)
    .replace('/*JS*/', () => js)
    .replace('%VARIANT%', variant)
    .replace(/%MASCOT%/g, mascot)
    .replace(/%UPDATED%/g, site.updated);
};

mkdirSync(join(ROOT, 'dist'), { recursive: true });
writeFileSync(join(ROOT, 'dist/index.html'), build('web'));
cpSync(join(ROOT, 'media'), join(ROOT, 'dist/media'), { recursive: true });
writeFileSync(join(ROOT, 'dist/beekeeper-hub.html'), build('file'));
writeFileSync(join(ROOT, 'dist/beekeeper-hub-claude.html'), build('artifact'));

/* Every image a guide or page uses must exist. */
const used = new Set((JSON.stringify(data).match(/media\/[\w./-]+\.(?:png|jpe?g|webp|gif|svg|mp4)/gi) || []));
for (const p of used) if (!existsSync(join(ROOT, p))) warnings.push(`missing file ${p}`);

const size = (f) => (statSync(join(ROOT, 'dist', f)).size / 1024).toFixed(0) + ' KB';
console.log(`wrote dist/index.html (${size('index.html')}), dist/beekeeper-hub.html (${size('beekeeper-hub.html')}), dist/beekeeper-hub-claude.html (${size('beekeeper-hub-claude.html')})`);
if (warnings.length) { console.log('\nWARNINGS:\n- ' + [...new Set(warnings)].join('\n- ')); }
export { data, warnings };

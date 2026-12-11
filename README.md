# Beekeeper Hub

Everything a Beekeeper contributor needs, **one step at a time**: set up, run and record the task, rate it, check it, and get help. It's built for people who skim: every page opens with an "In short" box, the hard parts are step-by-step guides with pictures, and a few questions lead to the answer to select.

> The hub restates the Beekeeper guidelines, which are not public. The official guidelines in the task are the source of truth.

## Open it

- **Online:** once GitHub Pages is on (see "Publishing"), at `https://<owner>.github.io/<repo>/`.
- **As one file:** `dist/beekeeper-hub.html` holds the whole hub, pictures included. Open it in any browser. Videos stream from the web, so they need a connection.

## What's in it

Five categories. On a computer they're in the left rail; on a phone they're the tabs at the bottom, with each category's pages as chips at the top.

| Category | Pages |
|---|---|
| **Start** | Home (three ways in: new here, doing a task, stuck) · Get set up (with a checklist that remembers your ticks) · Videos (every walkthrough, by model and phone) · What's new |
| **Task** | The task, step by step (pick Canada, Australia or the UK and walk every screen in order) · Record the conversation (what to record, and what waits until you stop) |
| **Rate** | Satisfaction & issues · Rubric · Country fit · Ranking & SxS · Tag finder |
| **Check** | Hive Tool, step by step · Common errors · Before you submit (checklist) · Rated examples · How QC reviews |
| **Help** | Get help (War Room, office hours, QMs and their hours, threads on OC, which one to use) · Troubleshooting · Full guidelines (all 14 sections) |

The **guides** (Record, Satisfaction, Rubric, Country fit, Ranking, Hive Tool) show one step at a time, or all of them. Each step has a short explanation, *Do* and *Don't*, a picture, video or annotated example, and a link to the full rule. Rubric, Country fit and Satisfaction start with a **decision helper**: answer two or three questions and it tells you what to select and what to write.

Search (press `/`) covers every page, guide step, guideline section, video and QM. Ticked checklists, guide positions and your phone type are remembered in the browser only.

## Changing the content

| To change… | Edit |
|---|---|
| Links: War Room, OC threads, the official guidelines, Hive Tool, the survey | `content/site.json` → `links`. A link with `"url": null` shows as "not published yet", never as a broken link. |
| Office hours | `content/site.json` → `officeHours.sessions`: `{ "title": "…", "when": "Mon and Thu, 3 PM UTC", "url": "https://…" }`. While the list is empty, the page points to the OC threads. |
| QMs and their hours | `content/site.json` → `qms` |
| Videos | `content/site.json` → `videos`. `group` is "Start here", "Per model" (with `model` and `os`) or "Short clips". A video kept in `media/` plays from the site; the one-file version streams it from the live hub. |
| The step-by-step guides and decision helpers | `content/guides/*.mjs`, one file per guide. Each step: `title`, `text`, `do`, `dont`, an optional `visual` and `more` (the full rule). |
| The guidelines, Get set up, Common errors, Troubleshooting, Help, What's new | `content/source/*.md`, copied from the team's Beekeeper hub. `[text](section:2#evidence-rules)` links to a guidelines section, `[text](config:warRoom)` to a link in `site.json`, `- [ ]` makes a checklist line. |
| The task walkthrough and the QC guide | `content/task-simulation.json`, `content/qc-guide.json` |
| Pictures | `media/`. Use PNG, JPEG or WebP. |

Then run `npm run build` and `npm test`. The test fails on any link to a page, section or sub-section that doesn't exist, any missing picture or video, and any decision helper that doesn't reach an answer.

## Building

```bash
npm install
npm run build      # dist/index.html (the site), dist/beekeeper-hub.html (one file), dist/beekeeper-hub-claude.html (for a Claude artifact)
npm test           # content and link checks
npm run test:ui    # every page in a browser, desktop and phone (needs Playwright)
```

No framework: the page is plain HTML, CSS and JavaScript in `src/`, and `scripts/build.mjs` packs it with the content into one file. The Markdown is rendered at build time by `marked`.

The three versions differ only in media: the site loads pictures and videos from `media/`; the one-file version carries its pictures inside it and streams videos from the live hub; the Claude version shows each video as a link, because Claude artifacts can't play videos from other sites.

## Publishing

`.github/workflows/deploy.yml` runs on every push to `main`: it builds and checks the hub, saves `dist/beekeeper-hub.html` when it changed, and publishes to GitHub Pages once Pages is on (**Settings > Pages > Source: GitHub Actions**). A GitHub Pages site is public.

## History

This repository was the Beehive CBs Hub. The Beekeeper rebuild replaced it; the Beehive version is kept at the git tag `beehive-hub-before-rebuild` and in the original repository.

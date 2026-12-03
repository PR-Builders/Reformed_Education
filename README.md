# Reformed Education

*Reformed education and resources, in one place.*  
Latin motto: *Quaere et Disce* (“Seek and learn”)

Informal studies of how Reformed worship affects the people in the pews, and what serves our congregants best, alongside our standards (the catechisms and confessions).

The site used to be a directory of seminaries, colleges, schools, books, podcasts and more. Those sections are **hidden, not deleted**: they are listed in `RE.config.hidden` in `assets/js/config.js`, so they are left out of the menu, home page, search, sitemaps and search engines (`noindex`), but every old link still works. Remove a name from that list and rebuild to bring a section back.

## Studies

Each study is one entry in `data/studies.json`, shown at `studies/<id>/` by one template (`study.html`, `assets/js/pages/studies.js`). The newest open study is featured on the home page.

- `status`: `open`, `closed` or `results` (results posted).
- `form`: the survey, built into the page in the site's own style. Each question has a `key`, a unique `label`, a `type` (`radio`, `checkbox`, `scale`, `text`, `textarea`) and its `options`; `showIf: { key, values }` shows a question only for certain answers to another, and a `{ "type": "heading" }` starts a part.
- `form.endpoint`: where answers are saved. GitHub Pages cannot store anything, so a small Google Apps Script, `tools/survey-apps-script.gs`, receives each response and adds it as a row to a Google Sheet you own, one column per question title. The page thanks the person only once the script confirms the row was saved. Setup steps are at the top of that file: create a Sheet, paste the script under *Extensions → Apps Script*, deploy it as a web app (execute as you, access: anyone), add the study's `id` to `STUDIES` in the script, and put the `/exec` URL here. Until `endpoint` is set, the page says the survey is coming soon.
- `survey_url` (optional): a link to a survey hosted somewhere else, used only when there is no `form`.
- `results`: your written conclusions, shown first once the survey closes.
- `results_csv`: the response sheet published as CSV (Google Sheets: *File → Share → Publish to web → CSV*). The page then charts the key comparisons listed in `charts`, folds a chart of every question under "See every question", and offers the full data as a download. Individual answers are not listed on the page. Results show once `status` is `closed` or `results`, or while open if `live_results` is `true`. Each question's `label` must match its column header in the sheet.
- Set `placeholder` to `false` once a study has real details, so search engines index it.

Contact details for the Contact page are `contact.email` and `contact.formUrl` in `assets/js/config.js`.

**Status: early foundation.** Directory entries are name-only listings awaiting research (`[Placeholder — information to be added]`). The Westminster Shorter Catechism is complete (107 questions with KJV Scripture proofs, public domain). The Larger Catechism (196 questions with KJV proofs, needs a proofread) and Fisher's Catechism (about 3,800 questions, needs a proofread) are added; other documents are planned. Nothing has been invented; real content is added only from verified or approved sources.

## Architecture

Static HTML, CSS and vanilla JavaScript. No backend, database, accounts, analytics or framework. One optional build step (`tools/build_seo.py`, below) pre-renders pages for search engines; its output is committed, so GitHub Pages serves the site as is.

```
index.html, browse.html, about.html, search.html
seminaries.html colleges.html schools.html courses.html resources.html   directory lists (shells)
entry.html                 generic directory detail (?type=…&id=…)
catechisms.html            catechism index
catechism.html             Browse / Flashcards / Memorize / Random (?id=wsc&mode=…)
question.html              single question page
quizzes.html, quiz.html    quiz index and runner
assets/css/                tokens.css (brand) · base.css · components.css
assets/js/
  config.js                site nav, categories, and per-collection field config
  data.js                  DATA LAYER — the only code that reads data
  search.js                one index across every collection
  store.js                 localStorage wrapper (progress, quiz scores)
  ui.js                    reusable components (cards, detail facts, badges)
  layout.js                shared header/footer; boots the page script
  pages/*.js               one small script per page
data/*.json                content
```

Scripts are classic (non-module) so the code has no build step. The design follows the *Reformed Education Brand Sheet*: Covenant Ink, Parchment, Reformation Gold, with Geneva Navy and Vellum accents, Cormorant Garamond headings and Lora body. The seal is `assets/img/seal.svg`. Fonts load from Google Fonts, with Georgia as the fallback.

## Run locally

Browsers block `fetch` of local files, so the JSON data cannot load from a bare `file://` page. Serve the folder:

```
python3 -m http.server 8000
# open http://localhost:8000
```

(Any static server works, e.g. `npx serve`.) If you open `index.html` directly, the site shows a message explaining this.

## Deploy on GitHub Pages

Before each deploy run `python3 tools/bump_version.py`. GitHub Pages lets browsers cache files for 10 minutes, and the version stamp on every script, stylesheet and data request stops a browser mixing old and new files (which shows up as odd errors right after an update).


1. Push the repository to GitHub.
2. **Settings → Pages → Build and deployment**: Source = *Deploy from a branch*, Branch = `main`, folder `/ (root)`.
3. The site appears at `https://<user>.github.io/<repo>/`. All links are relative, so a project subpath works.

## Where the data lives

`/data`: `seminaries`, `colleges`, `schools`, `courses`, `resources`, `catechisms`, `quizzes` (`.json`). Entries share a shape: `id`, `name`, `description`, `tags`, `placeholder`, plus type-specific fields. Any missing value should be `"[Placeholder — information to be added]"`. Placeholder-aware rendering and the "Placeholder entry" badge come from `placeholder: true`.

**Add a new directory collection** (e.g. books, people): add a JSON file, then add one block to `collections` in `assets/js/config.js` (label, fields, filters) and copy one of the small list-page shells. Search, cards and detail pages work automatically.

## Directory content status

Entries were seeded from reformededucation.org's preliminary research as **names only**. Each carries `"verification": "listed"` (shown as a *Details pending* badge); every other field is a placeholder until researched from the institution's own website. Move an entry to `researched` and then `verified` (which requires a cited source URL) as details are confirmed.

- **Vocabularies:** Filter values (seminary tradition/delivery/degrees, school emphasis, subjects, officer role) live in `data/taxonomies.json`. Filters appear only when at least one entry uses a value.
- **Author filters:** authors carry `topics` (list), `reading_level` (Easy / Moderate / Challenging) and `original_language` (list), each limited to the vocabularies in `taxonomies.json`. To add a filter, add the field to the collection's `fields` and `filters` in `config.js` and its allowed values to `taxonomies.json`.
- **Related entries:** an entry may list `"related": [{ "type": "publishers", "id": "…" }]`, e.g. an author linking to books, courses and lectures.
- **Categories:** seminaries, colleges, schools, courses, catechisms, library (publishers, authors, podcasts, lectures, resources), family, officers, quizzes.

## Catechism data layout

`data/catechisms.json` holds metadata only (name, group, source, `count`, `file`). Each catechism's questions live in `data/catechisms/<id>.json`, loaded on demand by `RE.data.catechism(id)`, so the home and directory pages stay small. The Westminster Shorter and Larger Catechisms and Fisher's Catechism (about 3,800 explanatory questions, grouped by `topic` under each Shorter Catechism question) are included. To add another, drop its file in `data/catechisms/`, add its entry to `catechisms.json` and run `python3 tools/validate_data.py`.

## Search

`assets/js/search.js` indexes every directory entry and the full text of every catechism: questions, answers, Scripture proof texts and prefaces. A search for a word finds every passage that mentions it, including variants (baptism, baptize, baptized, baptizing), shows each match highlighted in context, groups results by source with filter chips, and pages through all results. Put a phrase in quotation marks for an exact match. The index is built in the browser on the search page only.

## Interactive tools

The catechism page (`catechism.html?id=wsc`) offers Study (Q&A, Scripture proofs, topics, search), Practice (flashcards, fill in the blank, multiple choice, random, memorize) and Games (10 / 25 / full challenge with optional timer, and streak). Data comes from the catechism's `questions` array (`question`, `answer`, optional `topic`, and `proofs` as `{ ref, text }` KJV citations). The catechism's quiz set is generated from the same text (`from_catechism` in `quizzes.json`). Multiple choice draws distractors from the other answers, so each new catechism gets every mode automatically. Progress, scores and best streaks are stored in `localStorage` only.

## Sources & attribution

The site is a catalog: it links to, describes and credits original sources rather than republishing them. Policy is shown to visitors on `sources.html`.

Every entry, catechism and quiz set has a `source` record:

```json
"source": {
  "title": "", "author": "", "organization": "", "url": "https://…", "date": "",
  "edition": "", "translation": "",
  "copyright_status": "retained | public-domain | licensed | unknown",
  "copyright": "", "license": "", "notes": ""
}
```

- Unknown values stay `"[Placeholder — information to be added]"`. Never guess.
- If `copyright` or `notes` are omitted, site defaults apply (`citationDefaults` in `config.js`): *"Copyright retained by original publisher."* / *"Resource indexed for educational and directory purposes."*
- Components in `ui.js`: `RE.ui.citation()` (full block with a "Visit the original source" button and a formatted "Cite as" line), `RE.ui.citeLine()` (one-line credit on cards), `RE.ui.quote()` (attributed quotation, capped at 300 characters).
- **Catechisms/confessions** must record the `edition` and `translation` used (e.g. a named publisher's or denomination's edition). The catechisms are public domain, so their source record notes that and needs no publisher. Scripture proofs and quotations use the King James Version. Any non-public-domain text still needs permission and a named edition.
- Add brief quotations to an entry as `"quotes": [{ "text": "…", "source": { "author": "…", "title": "…", "url": "…" } }]`.
- Run `python3 tools/validate_data.py` before committing data. It fails on a missing `source`, non-http(s) URLs, public-domain claims with no named source, over-long quotes, or catechism text with no edition.

## Migrating to a database later

Pages never touch JSON directly. They only call `RE.data.list(type)`, `RE.data.get(type, id)`, `RE.data.all()`, `RE.data.quizzes()` in `assets/js/data.js`. To move to Supabase, Postgres behind an API, or similar:

1. Reimplement `load()` / `list()` / `get()` in `data.js` to call the new source, and keep the return shapes.
2. Optionally replace `RE.search.query` with a server-side full-text search.
3. Replace `localStorage` score tracking in `store.js` when accounts arrive.

No page, component or stylesheet needs to change.

## Not included (by design)

No custom domain, accounts, authentication, analytics, advertising or external services.

## Confessions (chapter-and-section documents)

Documents that are not question-and-answer (currently the Westminster Confession) use `"structure": "chapters"` in `data/catechisms.json` and a file `data/catechisms/<id>.json` shaped `{ "chapters": [{ n, numeral, title, sections: [{ n, text, proofs: [{ key, ref }] }] }] }`. Footnote letters appear in the text as `{a}` and must match the `proofs` keys (checked by `tools/validate_data.py`). They are read at `confession.html?id=<id>` and are included in site search.

## King James Version proof texts

`tools/add_kjv.py path/to/pg10.txt` (Project Gutenberg's public-domain KJV plain text) fills in the text of Scripture references in `data/catechisms/*.json`. It splits multi-passage references into one proof per passage, keeps footnote keys, and prints the references it could not match (whole-chapter references and typing slips). It only touches proofs whose `text` is empty, so it is safe to re-run after adding a new document.

## Directory list pages

Every directory page has a **List / Cards** toggle (remembered per page in the browser). Lists of more than 12 entries open as compact rows and show 40 at a time with "Show more". A collection can set `collapseBy` in `assets/js/config.js` (the podcasts do, by `organization`) to fold three or more entries from the same producer into one expandable group, for example all of Ligonier's podcasts. Setting `groupBy` (seminaries, colleges) still groups by theological posture with its explanatory notes.

## Topics

`topics.html` lists topic areas; `topics.html?t=biblical-counseling/ocd-and-scrupulosity` shows one topic, with its narrower topics above the resources in it. The tree lives in `data/topics.json` (up to three levels; add a child under any topic). An entry joins a topic through `topic_ids` (explicit paths) or through its existing subject labels, which `labels` in `topics.json` maps to paths, so podcasts, lectures and authors appear without extra tagging. A topic with no entries is hidden, and a parent topic shows everything beneath it.

A topic can list up to three **Start here** picks with `start_here` in `data/topics.json` (`type`, `id`, and a one-line `why`). A pick is shown only if that entry is actually in the topic, and the lists below it are collapsed unless the topic has eight resources or fewer.

`education.html` and `library.html` are redirect stubs to `browse.html` so old links keep working.

## Articles

Original articles live in `data/articles.json` (`sections` with `paragraphs`, `points` or a `table`), are listed at `articles.html` and read at `article.html?id=...`. They are searchable and can be tagged into topics with `topic_ids` like any other entry.


## SEO and pre-rendered pages

The site renders in the browser from JSON, which search engines and link previews handle poorly. `tools/build_seo.py` fixes that without changing how the site works:

```
python3 tools/build_seo.py           # regenerate after any content change
python3 tools/build_seo.py --bump    # also re-stamp script/style versions (when JS or CSS changed)
python3 tools/build_seo.py --check   # verify nothing is missing (validate_data.py runs this too)
```

It needs Node with Playwright installed globally and Chromium (`npm i -g playwright`; set `CHROMIUM=/path/to/chromium` if it is not at `/opt/pw-browsers/chromium`). It starts a local server, lets the site's own JavaScript render each page, and saves the result. It writes:

- a crawlable page at a clean URL for every entry (`resources/<id>/`, `schools/<id>/`, `articles/<id>/` …), topic (`topics/<path>/`), catechism (`catechisms/<id>/`), catechism question and confession chapter (`catechisms/<id>/<n>/`). Fisher's Catechism (about 3,800 questions) gets its document page only.
- a unique `<title>`, description, canonical URL, Open Graph and Twitter tags, and JSON-LD (WebSite, Organization, BreadcrumbList, plus Article, Book, Church, CollegeOrUniversity, PodcastSeries or Question as fits) on every page
- `sitemap.xml`, `sitemap.html`, `robots.txt`, `llms.txt`, `feed.xml` (Atom feed of articles), `404.html` and `assets/img/og-default.png`
- head tags on the hand-written pages (between `<!-- seo:start -->` and `<!-- seo:end -->`; do not edit inside those markers)

Placeholder and name-only entries are marked `noindex` and left out of the sitemap, so thin pages do not dilute the site. The old query-string pages (`entry.html?type=…`) still work but are `noindex`.

The canonical address is `siteUrl` in `assets/js/config.js` (currently the GitHub Pages address). When a custom domain is connected, change it and re-run the build. Note that search engines read `robots.txt` only at the root of a domain, so on a project address (`…github.io/<repo>/`) it is ignored; submit `sitemap.xml` in Google Search Console and Bing Webmaster Tools instead.

/* Studies — studies.html (the list) and study.html?id=hymnal-survey (one study). Studies live in data/studies.json. */
(function () {
  const STATUS = { open: ["Open", ""], closed: ["Closed", "tag-planned"], results: ["Results posted", "tag-posture"] };
  const statusTag = (s) => { const [label, cls] = STATUS[s] || STATUS.closed; return RE.ui.tag(label, cls); };
  const real = (v) => v && !RE.ui.isPH(v);

  /* Write-up blocks share the article shape: { heading, paragraphs, points, table }. */
  function section(s) {
    const { esc } = RE.ui;
    return `<section class="art-sec">${s.heading ? `<h2>${esc(s.heading)}</h2>` : ""}
      ${(s.paragraphs || []).map((p) => `<p class="prose">${esc(p)}</p>`).join("")}
      ${s.points ? `<ul class="art-points">${s.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
      ${s.table ? `<div class="art-table"><table><thead><tr>${s.table.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${s.table.rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join("")}</tr>`).join("")}</tbody></table></div>` : ""}</section>`;
  }

  /* The survey, built into the page. Answers are sent to the study's `endpoint`, a Google Apps Script web app
     (tools/survey-apps-script.gs) that saves each response as a row in a Google Sheet, one column per question title.
     The page thanks the person only once the script confirms the row was saved.
     Give a question (or a { type: "heading" }) `showIf: { key, values }` to show it only when question `key` has one of
     `values`. Hidden questions are disabled, so they are neither required nor sent. */
  function surveyForm(form) {
    const { esc } = RE.ui;
    const byKey = Object.fromEntries(form.questions.filter((x) => x.key).map((x) => [x.key, x]));
    const nameOf = (x, i) => `k-${x.key || i}`;
    const star = (x) => (x.required ? ' <span class="req" aria-hidden="true">*</span>' : "");
    const help = (x) => (x.help ? `<p class="muted survey-help">${esc(x.help)}</p>` : "");
    const cond = (x) => {
      if (!x.showIf || !byKey[x.showIf.key]) return "";
      return ` data-show-name="${esc(nameOf(byKey[x.showIf.key], form.questions.indexOf(byKey[x.showIf.key])))}" data-show-values="${esc(JSON.stringify(x.showIf.values))}" hidden`;
    };
    const q = (x, i) => {
      const id = `q${i}`, req = x.required ? " required" : "", name = esc(nameOf(x, i));
      if (x.type === "heading") return `<div class="survey-part"${cond(x)}><h3>${esc(x.label)}</h3>${help(x)}</div>`;
      if (x.type === "text" || x.type === "textarea") {
        const input = x.type === "text" ? `<input class="input" id="${id}" name="${name}"${req}>` : `<textarea class="input" id="${id}" name="${name}" rows="4"${req}></textarea>`;
        return `<div class="field survey-q"${cond(x)}><label for="${id}">${esc(x.label)}${star(x)}</label>${help(x)}${input}</div>`;
      }
      const opts = x.type === "scale" ? Array.from({ length: (x.max || 5) - (x.min || 1) + 1 }, (_, k) => String((x.min || 1) + k)) : x.options || [];
      const kind = x.type === "checkbox" ? "checkbox" : "radio";
      return `<fieldset class="survey-q${x.type === "scale" ? " survey-scale" : ""}"${x.required && kind === "checkbox" ? ' data-need-one="1"' : ""}${cond(x)}>
        <legend>${esc(x.label)}${star(x)}</legend>${help(x)}
        <div class="survey-opts">${opts.map((o) => `<label class="survey-opt"><input type="${kind}" name="${name}" value="${esc(o)}"${req && kind === "radio" ? " required" : ""}> <span>${esc(o)}</span></label>`).join("")}</div>
        ${x.type === "scale" && (x.minLabel || x.maxLabel) ? `<p class="muted survey-help survey-ends"><span>${esc(x.minLabel || "")}</span><span>${esc(x.maxLabel || "")}</span></p>` : ""}</fieldset>`;
    };
    return `<form class="survey-form" id="survey-form" novalidate>
      ${form.questions.map(q).join("")}
      <p class="survey-trap" aria-hidden="true"><label>Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label></p>
      <p class="notice error" id="survey-error" hidden></p>
      <div class="btn-row"><button class="btn btn-primary" type="submit">Send my answers</button></div>
      <p class="muted survey-help">Your answers are anonymous: no name, email or address is collected. They are saved to a spreadsheet kept by this site.</p>
    </form>`;
  }

  /* One response as { question title: answer }. Every title is sent, in survey order, so the sheet's columns follow the
     survey; hidden questions go blank; checkboxes join with commas. */
  function collect(el, form) {
    const fields = [], answers = {};
    form.questions.forEach((x, i) => {
      if (x.type === "heading") return;
      const inputs = [...el.querySelectorAll(`[name="${CSS.escape(`k-${x.key || i}`)}"]`)].filter((n) => !n.disabled);
      const v = inputs.filter((n) => (n.type === "radio" || n.type === "checkbox" ? n.checked : true)).map((n) => n.value.trim()).filter(Boolean).join(", ");
      fields.push(x.label); answers[x.label] = v;
    });
    return { fields, answers };
  }

  function wireForm(form, study) {
    const el = document.getElementById("survey-form");
    if (!el) return;
    /* Show or hide each branch from the answer it depends on; a hidden branch is disabled so it is skipped. */
    const branch = () => el.querySelectorAll("[data-show-name]").forEach((b) => {
      const picked = [...el.querySelectorAll(`input[name="${CSS.escape(b.dataset.showName)}"]:checked`)].map((i) => i.value);
      const show = JSON.parse(b.dataset.showValues).some((v) => picked.includes(v));
      b.hidden = !show;
      b.querySelectorAll("input, textarea").forEach((i) => { i.disabled = !show; });
    });
    branch();
    el.addEventListener("change", branch);
    el.addEventListener("submit", async (e) => {
      e.preventDefault();
      const err = document.getElementById("survey-error");
      const missing = [...el.querySelectorAll("[required]")].filter((i) => !i.disabled && !i.checkValidity()).concat(
        [...el.querySelectorAll('[data-need-one="1"]')].filter((f) => !f.hidden && !f.querySelector("input:checked")));
      if (missing.length) {
        err.textContent = "Please answer the questions marked with *."; err.hidden = false;
        (missing[0].focus ? missing[0] : missing[0].querySelector("input")).focus(); return;
      }
      err.hidden = true;
      const btn = el.querySelector("button[type=submit]"); btn.disabled = true; btn.textContent = "Sending…";
      try {
        /* Plain text, so the browser sends it straight to Apps Script without a preflight request. */
        const res = await fetch(form.endpoint, { method: "POST", body: JSON.stringify({ study, website: el.elements.website.value, ...collect(el, form) }) });
        const out = await res.json();
        if (!out.ok) throw new Error(out.error || "not saved");
        el.outerHTML = `<div class="notice"><strong>Thank you.</strong> Your answers were received.</div>`;
      } catch (x) {
        btn.disabled = false; btn.textContent = "Send my answers";
        err.textContent = "Your answers could not be saved. Check your connection and try again in a minute."; err.hidden = false;
      }
    });
  }

  /* RESULTS — read live from the response sheet, published as CSV (Google Sheets: File → Share → Publish to web → CSV).
     The page counts each question's answers by matching the sheet's column headers to the questions' labels and charts
     them. Individual answers are not listed; the full data is offered as a download. Counts, not percentages. */
  function parseCSV(text) {
    const rows = [[]]; let cell = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true;
      else if (c === ",") { rows[rows.length - 1].push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; rows[rows.length - 1].push(cell); cell = ""; rows.push([]); }
      else cell += c;
    }
    rows[rows.length - 1].push(cell);
    return rows.filter((r) => r.some((v) => v.trim() !== ""));
  }

  /* Charts. One hue (the site's gold), counts not percentages, the count at each bar's tip; every value also sits in
     the downloadable data. Hover or keyboard focus on a bar or cell shows its label and count. */
  const scaleOpts = (x) => Array.from({ length: (x.max || 5) - (x.min || 1) + 1 }, (_, k) => String((x.min || 1) + k));
  const optsOf = (x) => (x.type === "scale" ? scaleOpts(x) : x.options || []);
  const optLabel = (x, o) => (x.type === "scale" && o === scaleOpts(x)[0] && x.minLabel ? `${o} (${x.minLabel})`
    : x.type === "scale" && o === scaleOpts(x).slice(-1)[0] && x.maxLabel ? `${o} (${x.maxLabel})` : o);

  function barChart(x, values, answered, title) {
    const { esc } = RE.ui;
    const opts = optsOf(x).concat([...new Set(values.filter((v) => !optsOf(x).includes(v)))]);
    const counts = opts.map((o) => values.filter((v) => v === o).length);
    const max = Math.max(1, ...counts);
    return `<figure class="chart"><figcaption><span class="chart-title">${esc(title || x.label)}</span><span class="muted">${answered} answered</span></figcaption>
      <div class="bars">${opts.map((o, i) => `<div class="bar-row"><span class="bar-label">${esc(optLabel(x, o))}</span>
        <span class="bar-track"><span class="bar" tabindex="0" style="width:${(counts[i] / max) * 100}%" data-tip="${esc(optLabel(x, o))}: ${counts[i]} of ${answered}"></span><span class="bar-value">${counts[i]}</span></span></div>`).join("")}</div></figure>`;
  }

  /* A grid of counts: one row per answer to `rows`, one column per answer to `cols`; darker = more people. */
  function crossTab(c, qx, rowsOf) {
    const { esc } = RE.ui;
    const rq = qx[c.rows], cq = qx[c.cols];
    if (!rq || !cq) return "";
    const rOpts = optsOf(rq), cOpts = optsOf(cq);
    const grid = rOpts.map((r) => cOpts.map((cc) => rowsOf.filter((row) => row[c.rows] === r && row[c.cols] === cc).length));
    const total = grid.flat().reduce((a, b) => a + b, 0);
    const max = Math.max(1, ...grid.flat());
    return `<figure class="chart"><figcaption><span class="chart-title">${esc(c.title)}</span><span class="muted">${total} answered both</span></figcaption>
      ${c.note ? `<p class="muted chart-note">${esc(c.note)}</p>` : ""}
      <div class="art-table heat"><table><thead><tr><th scope="col"><span class="sr-only">${esc(rq.label)}</span></th>${cOpts.map((o) => `<th scope="col">${esc(optLabel(cq, o))}</th>`).join("")}</tr></thead>
      <tbody>${rOpts.map((r, i) => `<tr><th scope="row">${esc(optLabel(rq, r))}</th>${grid[i].map((n, j) => `<td tabindex="0"${c.diagonal && r === cOpts[j] ? ' class="match"' : ""} style="--heat:${n ? 12 + (n / max) * 88 : 0}%" data-tip="${esc(optLabel(rq, r))} → ${esc(optLabel(cq, cOpts[j]))}: ${n}">${n}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <p class="muted chart-axes">Rows: ${esc(rq.label)} · Columns: ${esc(cq.label)}</p></figure>`;
  }

  let tipEl;
  function wireTips(root) {
    if (!tipEl) { tipEl = document.createElement("div"); tipEl.className = "chart-tip"; tipEl.hidden = true; document.body.appendChild(tipEl); }
    const show = (t, x, y) => { tipEl.textContent = t.dataset.tip; tipEl.hidden = false; tipEl.style.left = `${x + 12}px`; tipEl.style.top = `${y + 12}px`; };
    root.addEventListener("pointermove", (e) => { const t = e.target.closest("[data-tip]"); if (t) show(t, e.clientX, e.clientY); else tipEl.hidden = true; });
    root.addEventListener("pointerleave", () => { tipEl.hidden = true; });
    root.addEventListener("focusin", (e) => { const t = e.target.closest("[data-tip]"); if (t) { const r = t.getBoundingClientRect(); show(t, r.left, r.bottom); } });
    root.addEventListener("focusout", () => { tipEl.hidden = true; });
  }

  async function loadResults(s) {
    const { esc } = RE.ui;
    const box = document.getElementById("study-results");
    if (!box) return;
    let rows;
    try {
      const res = await fetch(s.results_csv, { cache: "no-store" });
      if (!res.ok) throw new Error(res.status);
      rows = parseCSV(await res.text());
    } catch (e) {
      box.innerHTML = `<p class="muted">The results could not be loaded just now.${real(s.results_url) ? ` <a href="${esc(s.results_url)}" rel="noopener" target="_blank">Open the response sheet</a>.` : ""}</p>`; return;
    }
    const [head = [], ...data] = rows;
    const norm = (t) => String(t).trim().toLowerCase().replace(/\s+/g, " ");
    const qs = ((s.form || {}).questions || []).filter((x) => x.type !== "heading");
    qs.forEach((x) => { x._col = head.findIndex((h) => norm(h) === norm(x.label)); });
    const qx = Object.fromEntries(qs.filter((x) => x.key).map((x) => [x.key, x]));
    /* Each response as { key: answer } for the cross-tabs. */
    const byKey = data.map((r) => Object.fromEntries(qs.filter((x) => x.key && x._col >= 0).map((x) => [x.key, (r[x._col] || "").trim()])));
    const answersOf = (x) => data.map((r) => (r[x._col] || "").trim()).filter(Boolean);

    const compare = (s.charts || []).map((c) => {
      if (c.type === "bars") {
        const x = qx[c.key];
        if (!x || x._col < 0) return "";
        return `${barChart(x, answersOf(x), answersOf(x).length, c.title)}${c.note ? `<p class="muted chart-note">${esc(c.note)}</p>` : ""}`;
      }
      if (c.type === "pair") {
        const [a, b] = c.keys.map((k) => qx[k]);
        if (!a || !b || a._col < 0 || b._col < 0) return "";
        return `<div class="chart-pair"><p class="chart-title">${esc(c.title)}</p>${c.note ? `<p class="muted chart-note">${esc(c.note)}</p>` : ""}
          <div class="chart-pair-grid">${[a, b].map((x, i) => barChart(x, answersOf(x), answersOf(x).length, (c.labels || [])[i])).join("")}</div></div>`;
      }
      return crossTab(c, qx, byKey);
    }).join("");

    const each = qs.filter((x) => x._col >= 0 && x.type !== "text" && x.type !== "textarea").map((x) => {
      const a = answersOf(x);
      return barChart(x, x.type === "checkbox" ? a.flatMap((v) => v.split(/,\s*/)) : a, a.length);
    }).join("");

    /* Conclusions and the key comparisons lead; per-question charts fold away; individual answers are not listed on
       the page, but anyone can download the full data. */
    box.innerHTML = `<p class="result-total"><span class="result-n">${data.length}</span> response${data.length === 1 ? "" : "s"}</p>
      <p class="muted">Counts are shown rather than percentages while responses are few. Each chart says how many people answered, since some questions were shown to only one group.</p>
      ${compare ? `<h3>Key comparisons</h3>${compare}` : ""}
      ${each ? `<details class="result-more"><summary>See every question</summary><div class="chart-grid">${each}</div></details>` : ""}
      <p class="btn-row"><a class="btn" href="${esc(s.results_csv)}" download>Download all the data (CSV)</a></p>`;
    wireTips(box);
  }

  RE.pages.studies = function () {
    const { esc } = RE.ui;
    const cfg = RE.config.collections.studies;
    const root = document.getElementById("dir-root");
    RE.ui.run(root, async () => {
      const list = await RE.data.list("studies");
      const order = { open: 0, results: 1, closed: 2 };
      list.sort((a, b) => (order[a.status] ?? 3) - (order[b.status] ?? 3));
      root.innerHTML = `<div class="page-head"><div class="container">
          ${RE.ui.breadcrumb([{ label: "Home", href: "index.html" }, { label: cfg.label }])}
          <p class="label">Studies</p><h1>${esc(cfg.label)}</h1>
          <p class="prose">${esc(cfg.intro)}</p></div></div>
        <div class="container page-body">
          <div class="lrows">${list.map((s) => `<a class="lrow" href="${esc(RE.config.urlFor("studies", s))}">
            <span class="lrow-main"><span class="lrow-title">${esc(s.name)}</span>
              ${real(s.opened) ? `<span class="lrow-meta">Opened ${esc(s.opened)}${real(s.closes) ? ` · closes ${esc(s.closes)}` : ""}</span>` : ""}
              ${real(s.description) ? `<span class="lrow-desc">${esc(s.description)}</span>` : ""}</span>
            <span class="lrow-tags">${statusTag(s.status)}</span></a>`).join("") || `<p class="muted">No studies yet.</p>`}</div>
          <p class="muted" style="margin-top:24px">${esc(RE.config.disclaimer)}</p>
        </div>`;
    });
  };

  RE.pages.study = function () {
    const { esc, param } = RE.ui;
    const root = document.getElementById("cat-root");
    RE.ui.run(root, async () => {
      const s = await RE.data.get("studies", (window.RE_PARAMS || {}).id || param("id"));
      if (!s) { root.innerHTML = `<div class="notice error">Study not found. <a href="studies.html">All studies</a></div>`; return; }
      document.title = `${s.name} — ${RE.config.siteName}`;
      const open = s.status === "open";
      const take = open && s.form && s.form.endpoint && (s.form.questions || []).length
        ? `<section class="art-sec" id="survey"><h2>Take the survey</h2>${surveyForm(s.form)}</section>`
        : open && real(s.survey_url)
          ? `<section class="art-sec" id="survey"><h2>Take the survey</h2><p class="btn-row"><a class="btn btn-primary" href="${esc(s.survey_url)}" rel="noopener" target="_blank">Open the survey</a></p></section>`
          : open ? `<section class="art-sec" id="survey"><h2>Take the survey</h2><p class="muted">The survey link will be posted here shortly.</p></section>` : "";
      /* Live results show once the survey closes, or while it is open when `live_results` is true. */
      const live = real(s.results_csv) && (!open || s.live_results);
      const results = s.status === "results" || live
        ? `<section class="art-sec"><h2>Results</h2>${(s.results || []).length ? `<h3>Conclusions</h3>${s.results.map(section).join("")}` : ""}
            ${live ? `<div id="study-results"><p class="muted">Loading the results…</p></div>` : real(s.results_url) ? `<p class="btn-row"><a class="btn" href="${esc(s.results_url)}" rel="noopener" target="_blank">See the full results</a></p>` : ""}</section>`
        : s.status === "closed" ? `<div class="notice">This survey is closed. Results will be posted here.</div>` : "";
      const dates = [real(s.opened) && `Opened ${s.opened}`, real(s.closes) && `${open ? "Closes" : "Closed"} ${s.closes}`, real(s.author) && `By ${s.author}`].filter(Boolean).join(" · ");
      root.innerHTML = `${RE.ui.breadcrumb([{ label: "Home", href: "index.html" }, { label: "Studies", href: "studies.html" }, { label: s.name }])}
        <p class="label">Study</p><h1>${esc(s.name)}</h1>
        <p>${statusTag(s.status)}</p>
        ${real(s.description) ? `<p class="lead prose">${esc(s.description)}</p>` : ""}
        ${dates ? `<p class="muted">${esc(dates)}</p>` : ""}
        ${open && real(s.intro) ? `<p class="prose">${esc(s.intro)}</p>` : ""}
        ${take}${results}
        ${(s.sections || []).map(section).join("")}
        <p class="muted" style="margin-top:32px;font-size:.9rem">${esc(RE.config.disclaimer)}</p>`;
      if (open && s.form) wireForm(s.form, s.id);
      if (live) loadResults(s);
    });
  };

  RE.pages.contact = function () {
    const { esc } = RE.ui;
    const c = RE.config.contact || {};
    const ways = [
      real(c.formUrl) && `<p class="btn-row"><a class="btn btn-primary" href="${esc(c.formUrl)}" rel="noopener" target="_blank">Send a message</a></p>`,
      real(c.email) && `<p>Email: <a href="mailto:${esc(c.email)}">${esc(c.email)}</a></p>`,
    ].filter(Boolean);
    document.getElementById("contact-ways").innerHTML = ways.join("") || `<p class="muted">Contact details will be posted here shortly.</p>`;
  };
})();

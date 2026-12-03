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

  /* A branded survey form that sends its answers to a Google Form, so responses land in the form's linked Google Sheet.
     Google does not let the page read its reply, so a sent form is shown as received. */
  function surveyForm(form) {
    const { esc } = RE.ui;
    const q = (x, i) => {
      const id = `q${i}`, req = x.required ? " required" : "";
      const legend = `<legend>${esc(x.label)}${x.required ? ' <span class="req" aria-hidden="true">*</span>' : ""}</legend>${x.help ? `<p class="muted survey-help">${esc(x.help)}</p>` : ""}`;
      if (x.type === "text") return `<div class="field survey-q"><label for="${id}">${esc(x.label)}${x.required ? ' <span class="req" aria-hidden="true">*</span>' : ""}</label>${x.help ? `<p class="muted survey-help">${esc(x.help)}</p>` : ""}<input class="input" id="${id}" name="${esc(x.entry)}"${req}></div>`;
      if (x.type === "textarea") return `<div class="field survey-q"><label for="${id}">${esc(x.label)}${x.required ? ' <span class="req" aria-hidden="true">*</span>' : ""}</label>${x.help ? `<p class="muted survey-help">${esc(x.help)}</p>` : ""}<textarea class="input" id="${id}" name="${esc(x.entry)}" rows="4"${req}></textarea></div>`;
      const opts = x.type === "scale" ? Array.from({ length: (x.max || 5) - (x.min || 1) + 1 }, (_, k) => String((x.min || 1) + k)) : x.options || [];
      const kind = x.type === "checkbox" ? "checkbox" : "radio";
      return `<fieldset class="survey-q${x.type === "scale" ? " survey-scale" : ""}"${x.required && kind === "checkbox" ? ' data-need-one="1"' : ""}>${legend}
        <div class="survey-opts">${opts.map((o, k) => `<label class="survey-opt"><input type="${kind}" name="${esc(x.entry)}" value="${esc(o)}"${req && kind === "radio" ? " required" : ""}> <span>${esc(o)}</span></label>`).join("")}</div>
        ${x.type === "scale" && (x.minLabel || x.maxLabel) ? `<p class="muted survey-help survey-ends"><span>${esc(x.minLabel || "")}</span><span>${esc(x.maxLabel || "")}</span></p>` : ""}</fieldset>`;
    };
    return `<form class="survey-form" id="survey-form" novalidate>
      ${form.questions.map(q).join("")}
      <p class="notice error" id="survey-error" hidden></p>
      <div class="btn-row"><button class="btn btn-primary" type="submit">Send my answers</button></div>
      <p class="muted survey-help">Answers go to a Google Form owned by this site. No name or email is collected unless a question asks for it.</p>
    </form>`;
  }

  function wireForm(form) {
    const el = document.getElementById("survey-form");
    if (!el) return;
    el.addEventListener("submit", async (e) => {
      e.preventDefault();
      const err = document.getElementById("survey-error");
      const missing = [...el.querySelectorAll("[required]")].filter((i) => !i.checkValidity()).concat(
        [...el.querySelectorAll('[data-need-one="1"]')].filter((f) => !f.querySelector("input:checked")));
      if (missing.length) {
        err.textContent = "Please answer the questions marked with *."; err.hidden = false;
        (missing[0].focus ? missing[0] : missing[0].querySelector("input")).focus(); return;
      }
      err.hidden = true;
      const btn = el.querySelector("button[type=submit]"); btn.disabled = true; btn.textContent = "Sending…";
      try {
        await fetch(form.action, { method: "POST", mode: "no-cors", body: new URLSearchParams(new FormData(el)) });
        el.outerHTML = `<div class="notice"><strong>Thank you.</strong> Your answers were sent.</div>`;
      } catch (x) {
        btn.disabled = false; btn.textContent = "Send my answers";
        err.textContent = "Your answers could not be sent. Check your connection and try again."; err.hidden = false;
      }
    });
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
      const take = open && s.form && s.form.action && (s.form.questions || []).length
        ? `<section class="art-sec" id="survey"><h2>Take the survey</h2>${surveyForm(s.form)}</section>`
        : open && real(s.survey_url)
          ? `<section class="art-sec" id="survey"><h2>Take the survey</h2><p class="btn-row"><a class="btn btn-primary" href="${esc(s.survey_url)}" rel="noopener" target="_blank">Open the survey</a></p></section>`
          : open ? `<section class="art-sec" id="survey"><h2>Take the survey</h2><p class="muted">The survey link will be posted here shortly.</p></section>` : "";
      const results = s.status === "results"
        ? `<section class="art-sec"><h2>Results</h2>${(s.results || []).map(section).join("")}
            ${real(s.results_url) ? `<p class="btn-row"><a class="btn" href="${esc(s.results_url)}" rel="noopener" target="_blank">See the full results</a></p>` : ""}</section>`
        : s.status === "closed" ? `<div class="notice">This survey is closed. Results will be posted here.</div>` : "";
      const dates = [real(s.opened) && `Opened ${s.opened}`, real(s.closes) && `${open ? "Closes" : "Closed"} ${s.closes}`, real(s.author) && `By ${s.author}`].filter(Boolean).join(" · ");
      root.innerHTML = `${RE.ui.breadcrumb([{ label: "Home", href: "index.html" }, { label: "Studies", href: "studies.html" }, { label: s.name }])}
        <p class="label">Study</p><h1>${esc(s.name)}</h1>
        <p>${statusTag(s.status)}</p>
        ${real(s.description) ? `<p class="lead prose">${esc(s.description)}</p>` : ""}
        ${dates ? `<p class="muted">${esc(dates)}</p>` : ""}
        ${take}${results}
        ${(s.sections || []).map(section).join("")}
        <p class="muted" style="margin-top:32px;font-size:.9rem">${esc(RE.config.disclaimer)}</p>`;
      if (open && s.form) wireForm(s.form);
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

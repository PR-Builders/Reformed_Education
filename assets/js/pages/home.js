/* Home: the mission, a button to the current open study, and a smaller link to the standards. */
RE.pages.home = function () {
  const { esc } = RE.ui;
  const el = document.getElementById("home-study");
  RE.data.list("studies").then((list) => {
    const open = list.find((s) => s.status === "open");
    if (open) el.innerHTML = `<a class="btn btn-primary" href="${esc(RE.config.urlFor("studies", open))}">Take the current study: ${esc(open.name)}</a>
      <a class="btn" href="studies.html">All studies</a>`;
  }).catch(() => {});
};

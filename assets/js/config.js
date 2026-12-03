/* Site-wide configuration. Adding a new directory collection = one block in `collections`
   plus one JSON file in /data. Nothing else needs to change. */
(function () {
  const RE = (window.RE = window.RE || {});
  RE.pages = {};

  const PLACEHOLDER = "[Placeholder — information to be added]";

  const commonInstitution = [
    { key: "location", label: "Location" },
    { key: "tradition", label: "Tradition" },
    { key: "affiliation", label: "Denomination / Affiliation" },
    { key: "degree_programs", label: "Degree Programs", type: "list" },
    { key: "online_programs", label: "Online Programs" },
    { key: "residential_programs", label: "Residential Programs" },
    { key: "accreditation", label: "Accreditation" },
    { key: "tuition", label: "Tuition" },
    { key: "website", label: "Website", type: "url" },
    { key: "admissions_url", label: "Admissions", type: "url" },
  ];

  RE.config = {
    version: "202612031416",   // stamped by tools/bump_version.py; appended to data requests to avoid stale caches
    siteName: "Reformed Education",
    siteUrl: "https://reformededucation.org/",   // canonical address; tools/build_seo.py reads it
    tagline: "Informal studies of Reformed worship and the people it shapes.",
    mission: "We study how Reformed worship affects the people in the pews, and what serves our congregants best.",
    disclaimer: "These are informal studies by a congregant. They are not an official statement of any church, session or denomination.",
    /* Contact page. Fill in either or both; a blank value is left off the page. */
    contact: { email: "info@reformededucation.org", formUrl: "" },
    latinTagline: "Quaere et Disce",
    latinTranslation: "Seek and learn",
    dataPath: "data/",
    PLACEHOLDER,

    /* Primary navigation. An item may take `groups` to open a two-column menu. */
    nav: [
      { label: "Studies", href: "studies.html", keys: ["studies", "study"] },
      { label: "Standards", href: "catechisms.html", keys: ["catechisms", "catechism", "confession", "question"] },
      { label: "About", href: "about.html", keys: ["about"] },
      { label: "Contact", href: "contact.html", keys: ["contact"] },
    ],

    /* The old directory menu, kept for reference while those sections are hidden (see `hidden` below). */
    legacyNav: [
      { label: "Browse", href: "browse.html", keys: ["browse"], groups: [
        { title: "Study", items: [
          { label: "Seminaries", href: "seminaries.html", key: "seminaries", blurb: "Theological institutions that train pastors, teachers and scholars." },
          { label: "Colleges", href: "colleges.html", key: "colleges", blurb: "Undergraduate education, from confessional Reformed to broadly evangelical." },
          { label: "Christian schools", href: "schools.html", key: "schools", blurb: "Schools and school networks, distinguished by confessional emphasis." },
          { label: "Online courses", href: "courses.html", key: "courses", blurb: "Study Reformed theology and church history from anywhere." },
        ] },
        { title: "Churches", items: [
          { label: "Denominations", href: "denominations.html", key: "denominations", blurb: "Presbyterian and Reformed church bodies, with their standards and distinctives." },
          { label: "Notable churches", href: "churches.html", key: "churches", blurb: "Well-known conservative Presbyterian churches with sermons online." },
          { label: "Church officer training", href: "officers.html", key: "officers", blurb: "Training for elders, deacons and pastors." },
        ] },
        { title: "Read and listen", items: [
          { label: "Authors", href: "authors.html", key: "authors", blurb: "Reformed theologians and writers, filtered by topic and ease of reading." },
          { label: "Publishers", href: "publishers.html", key: "publishers", blurb: "Start with the publisher, then find the books." },
          { label: "Podcasts & audio", href: "podcasts.html", key: "podcasts", blurb: "Audio programs on theology, counseling, technology and more." },
          { label: "Lectures & video", href: "lectures.html", key: "lectures", blurb: "Lecture series and video teaching from seminaries and ministries." },
          { label: "Articles", href: "articles.html", key: "articles", blurb: "Short articles written for this site, such as Presbyterian and Reformed church government." },
          { label: "Resources", href: "resources.html", key: "resources", blurb: "Books, articles, organizations and other resources." },
        ] },
      ] },
      { label: "Topics", href: "topics.html", keys: ["topics"] },
      { label: "Catechisms", href: "catechisms.html", keys: ["catechisms", "catechism", "confession", "question"] },
      { label: "Family", href: "family.html", keys: ["family"] },
      { label: "Quizzes", href: "quizzes.html", keys: ["quizzes", "quiz"] },
    ],

    /* Directory collections. `file` is the JSON file in /data; `fields` drive the detail page;
       `filters` are keys that become dropdown facets on the list page. */
    collections: {
      studies: {
        file: "studies.json", label: "Studies", singular: "Study", page: "studies.html", detailPage: "study.html",
        intro: "Informal studies of Reformed worship and how it affects the people who gather for it. Each study runs a survey, then posts what it found.",
        cardMeta: ["status"], filters: [], defaultView: "list",
        fields: [
          { key: "status", label: "Status" }, { key: "opened", label: "Opened" }, { key: "closes", label: "Closes" },
          { key: "description", label: "Summary", type: "text" },
        ],
      },
      seminaries: {
        file: "seminaries.json", label: "Seminaries", singular: "Seminary", page: "seminaries.html",
        intro: "Theological seminaries and graduate schools of theology: confessional Reformed and Presbyterian seminaries first, then conservative and broader evangelical alternatives, and PC(USA) seminaries flagged so they are not mistaken for PCA- or OPC-aligned schools.",
        cardMeta: ["location", "doctrinal_posture"], filters: ["doctrinal_posture", "tradition", "delivery", "degrees"],
        groupBy: "doctrinal_posture",
        fields: [
          { key: "doctrinal_posture", label: "Theological posture" },
          { key: "location", label: "Location" },
          { key: "founded", label: "Founded" },
          { key: "tradition", label: "Tradition" },
          { key: "affiliation", label: "Denomination / Affiliation" },
          { key: "doctrinal_basis", label: "Doctrinal basis" },
          { key: "points_to_weigh", label: "Points to weigh", type: "list" },
          { key: "degrees", label: "Degrees", type: "list" },
          { key: "delivery", label: "Delivery", type: "list" },
          { key: "accreditation", label: "Accreditation" },
          { key: "tuition", label: "Tuition" },
          { key: "website", label: "Website", type: "url" },
          { key: "admissions_url", label: "Admissions", type: "url" },
          { key: "research_sources", label: "Sources consulted", type: "list" },
          { key: "description", label: "Description", type: "text" },
        ],
      },
      colleges: {
        file: "colleges.json", label: "Colleges", singular: "College", page: "colleges.html",
        intro: "Undergraduate colleges and universities. Reformed and Presbyterian colleges come first; families who want a conservative education that is not necessarily Reformed will find conservative and broadly evangelical colleges further down; PC(USA)-affiliated colleges are flagged.",
        cardMeta: ["location", "doctrinal_posture"], filters: ["doctrinal_posture", "tradition", "delivery"],
        groupBy: "doctrinal_posture",
        fields: [
          { key: "doctrinal_posture", label: "Theological posture" },
          { key: "location", label: "Location" },
          { key: "founded", label: "Founded" },
          { key: "tradition", label: "Tradition" },
          { key: "affiliation", label: "Denomination / Affiliation" },
          { key: "doctrinal_basis", label: "Doctrinal basis" },
          { key: "points_to_weigh", label: "Points to weigh", type: "list" },
          { key: "degree_programs", label: "Degree Programs", type: "list" },
          { key: "delivery", label: "Delivery", type: "list" },
          { key: "accreditation", label: "Accreditation" },
          { key: "tuition", label: "Tuition" },
          { key: "website", label: "Website", type: "url" },
          { key: "admissions_url", label: "Admissions", type: "url" },
          { key: "research_sources", label: "Sources consulted", type: "list" },
          { key: "description", label: "Description", type: "text" },
        ],
      },
      schools: {
        file: "schools.json", label: "Christian Schools", singular: "Christian School", page: "schools.html",
        intro: "Associations, networks and schools for children and families, distinguished by confessional emphasis. A Christian school is not necessarily a Reformed school; read each entry's doctrinal basis.",
        cardMeta: ["org_type", "location"], filters: ["emphasis", "org_type"],
        fields: [
          { key: "org_type", label: "Type" },
          { key: "emphasis", label: "Emphasis", type: "list" },
          { key: "location", label: "Location" },
          { key: "grades", label: "Grades Served" },
          { key: "founded", label: "Founded" },
          { key: "affiliation", label: "Denomination / Affiliation" },
          { key: "doctrinal_basis", label: "Doctrinal basis" },
          { key: "points_to_weigh", label: "Points to weigh", type: "list" },
          { key: "accreditation", label: "Accreditation" },
          { key: "tuition", label: "Tuition" },
          { key: "website", label: "Website", type: "url" },
          { key: "research_sources", label: "Sources consulted", type: "list" },
          { key: "description", label: "Description", type: "text" },
        ],
      },
      courses: {
        file: "courses.json", label: "Online Courses", singular: "Course Provider", page: "courses.html",
        intro: "Providers of courses in Reformed theology, church history, Scripture and related subjects, both credit-bearing seminary programs and non-credit lay teaching.",
        cardMeta: ["provider", "format"], filters: ["format", "level"],
        fields: [
          { key: "provider", label: "Provider" },
          { key: "format", label: "Format" },
          { key: "level", label: "Level" },
          { key: "subject", label: "Subject" },
          { key: "cost", label: "Cost" },
          { key: "doctrinal_basis", label: "Doctrinal basis" },
          { key: "points_to_weigh", label: "Points to weigh", type: "list" },
          { key: "website", label: "Website", type: "url" },
          { key: "research_sources", label: "Sources consulted", type: "list" },
          { key: "description", label: "Description", type: "text" },
        ],
      },
      resources: {
        file: "resources.json", label: "Educational Resources", singular: "Resource", page: "resources.html",
        intro: "Books, lectures, podcasts, study guides, games and other Reformed educational resources.",
        cardMeta: ["kind", "creator"], filters: ["kind"],
        fields: [
          { key: "kind", label: "Type" },
          { key: "creator", label: "Author / Creator" },
          { key: "publisher", label: "Publisher" },
          { key: "subject", label: "Subjects", type: "list" },
          { key: "audience", label: "Audience" },
          { key: "doctrinal_basis", label: "Doctrinal basis" }, { key: "points_to_weigh", label: "Points to weigh", type: "list" }, { key: "research_sources", label: "Sources consulted", type: "list" }, { key: "website", label: "Website", type: "url" },
          { key: "description", label: "Description", type: "text" },
        ],
      },
      publishers: {
        file: "publishers.json", label: "Publishers", singular: "Publisher", page: "publishers.html",
        intro: "Publishers of Reformed books, curricula and study materials. Start with the publisher, then find the books.",
        cardMeta: ["location", "doctrinal_posture"], filters: ["doctrinal_posture"],
        fields: [{ key: "doctrinal_posture", label: "Theological posture" }, { key: "location", label: "Location" }, { key: "tradition", label: "Tradition" }, { key: "website", label: "Website", type: "url" }, { key: "doctrinal_basis", label: "Doctrinal basis" }, { key: "points_to_weigh", label: "Points to weigh", type: "list" }, { key: "research_sources", label: "Sources consulted", type: "list" }, { key: "description", label: "Description", type: "text" }],
      },
      authors: {
        file: "authors.json", label: "Authors", singular: "Author", page: "authors.html",
        intro: "Reformed theologians and writers. Filter by topic, ease of reading and original language. Each profile will eventually gather an author's books, courses, lectures and articles.",
        cardMeta: ["dates", "tradition"], filters: ["topics", "reading_level", "original_language"],
        fields: [
          { key: "dates", label: "Lived" },
          { key: "tradition", label: "Tradition" },
          { key: "topics", label: "Topics", type: "list" },
          { key: "reading_level", label: "Ease of reading" },
          { key: "original_language", label: "Original language", type: "list" },
          { key: "reading_note", label: "Reading guide notes" },
          { key: "reading_sources", label: "Reading guides consulted", type: "list" },
          { key: "works", label: "Principal Works", type: "list" },
          { key: "website", label: "Website", type: "url" },
          { key: "description", label: "Description", type: "text" },
        ],
      },
      podcasts: {
        file: "podcasts.json", label: "Podcasts & Audio", singular: "Podcast", page: "podcasts.html",
        intro: "Podcasts and audio programs on Reformed theology, church life and history.",
        cardMeta: ["creator", "doctrinal_posture"], filters: ["subject", "doctrinal_posture"], collapseBy: "organization",
        fields: [{ key: "doctrinal_posture", label: "Theological posture" }, { key: "creator", label: "Host / Producer" }, { key: "organization", label: "Organization" }, { key: "subject", label: "Subjects", type: "list" }, { key: "website", label: "Website", type: "url" }, { key: "doctrinal_basis", label: "Doctrinal basis" }, { key: "notable_episodes", label: "Notable episodes", type: "list" }, { key: "points_to_weigh", label: "Points to weigh", type: "list" }, { key: "research_sources", label: "Sources consulted", type: "list" }, { key: "description", label: "Description", type: "text" }],
      },
      lectures: {
        file: "lectures.json", label: "Lectures & Video", singular: "Lecture Provider", page: "lectures.html",
        intro: "Lecture series and video teaching from seminaries and ministries.",
        cardMeta: ["provider"], filters: ["subject"],
        fields: [{ key: "provider", label: "Provider" }, { key: "subject", label: "Subjects", type: "list" }, { key: "website", label: "Website", type: "url" }, { key: "doctrinal_basis", label: "Doctrinal basis" }, { key: "points_to_weigh", label: "Points to weigh", type: "list" }, { key: "research_sources", label: "Sources consulted", type: "list" }, { key: "description", label: "Description", type: "text" }],
      },
      family: {
        file: "family.json", label: "Family & Children's Education", singular: "Family Resource", page: "family.html",
        intro: "Catechisms, curricula, family worship and other resources for parents and children.",
        cardMeta: ["kind", "provider"], filters: ["kind"],
        fields: [{ key: "kind", label: "Type" }, { key: "provider", label: "Provider" }, { key: "audience", label: "Audience" }, { key: "website", label: "Website", type: "url" }, { key: "doctrinal_basis", label: "Doctrinal basis" }, { key: "points_to_weigh", label: "Points to weigh", type: "list" }, { key: "research_sources", label: "Sources consulted", type: "list" }, { key: "description", label: "Description", type: "text" }],
      },
      officers: {
        file: "officers.json", label: "Church Officer Education", singular: "Officer Training", page: "officers.html",
        intro: "Training and resources for elders, deacons and pastors.",
        cardMeta: ["office"], filters: ["office"],
        fields: [{ key: "office", label: "Office", type: "list" }, { key: "provider", label: "Provider / Denomination" }, { key: "website", label: "Website", type: "url" }, { key: "doctrinal_basis", label: "Doctrinal basis" }, { key: "points_to_weigh", label: "Points to weigh", type: "list" }, { key: "research_sources", label: "Sources consulted", type: "list" }, { key: "description", label: "Description", type: "text" }],
      },
      denominations: {
        file: "denominations.json", label: "Denominations", singular: "Denomination", page: "denominations.html",
        intro: "Presbyterian and Reformed church bodies in North America, with their confessional standards, origins and distinctives. Grouped by how each holds its confession.",
        cardMeta: ["abbreviation", "tradition"], filters: ["tradition"], groupBy: "doctrinal_posture", defaultView: "list",
        classificationNotice: "Groupings are reformededucation.org's own classification, made from each denomination's published standards and the sources listed on its page. They describe, and do not endorse. Denominations change; confirm current statements and figures with the denomination.",
        postureNotes: {
          "Confessional Reformed": "Holds a Reformed confession (the Westminster Standards, the Three Forms of Unity or the 1689 Baptist Confession) as its standard.",
          "Reformed heritage": "Reformed or Presbyterian in heritage and confession, but its standards, practices or permitted range of views are broader; read each entry's points to weigh.",
          "Conservative evangelical": "Presbyterian or Reformed in confession but with added distinctives, such as fundamentalist separatism or a particular view of the end times, that set it apart from the confessional bodies above. Read its entry.",
          "Mainline (PC(USA))": "Historically Presbyterian but with changes to its standards and practice that separate it from the confessional bodies above. Read its entry.",
        },
        fields: [
          { key: "doctrinal_posture", label: "Theological posture" },
          { key: "abbreviation", label: "Abbreviation" },
          { key: "tradition", label: "Tradition" },
          { key: "founded", label: "Founded" },
          { key: "standards", label: "Confessional standards" },
          { key: "polity", label: "Polity" },
          { key: "size", label: "Size (as reported)" },
          { key: "distinctives", label: "What it believes and practices", type: "list", optional: true },
          { key: "women_in_office", label: "Women in church office", optional: true },
          { key: "doctrinal_basis", label: "Doctrinal basis" },
          { key: "points_to_weigh", label: "Points to weigh", type: "list" },
          { key: "research_sources", label: "Sources consulted", type: "list" },
          { key: "website", label: "Website", type: "url" },
          { key: "description", label: "Description", type: "text" },
        ],
      },
      articles: {
        file: "articles.json", label: "Articles", singular: "Article", page: "articles.html", detailPage: "article.html",
        intro: "Short articles written for this site, explaining Reformed and Presbyterian practice and pointing to the sources.",
        cardMeta: ["author", "date"], filters: [], defaultView: "list",
        fields: [
          { key: "author", label: "Author" }, { key: "date", label: "Written" },
          { key: "research_sources", label: "Sources", type: "list" },
          { key: "description", label: "Summary", type: "text" },
        ],
      },
      churches: {
        file: "churches.json", label: "Notable Churches", singular: "Church", page: "churches.html",
        intro: "Well-known conservative Presbyterian churches with sermons online. Pastors change, so confirm the current pastor and beliefs on each church's own site.",
        cardMeta: ["location", "denomination"], filters: ["denomination"], defaultView: "list",
        classificationNotice: "Groupings are reformededucation.org's own classification of each church's denomination, made from the sources listed on its page. They describe, and do not endorse. Churches change; confirm current details with the church.",
        fields: [
          { key: "doctrinal_posture", label: "Theological posture" },
          { key: "denomination", label: "Denomination" },
          { key: "location", label: "Location" },
          { key: "founded", label: "Founded" },
          { key: "pastors", label: "Pastors" },
          { key: "standards", label: "Confessional standards" },
          { key: "sermons", label: "Sermons", type: "url" },
          { key: "doctrinal_basis", label: "Doctrinal basis" },
          { key: "points_to_weigh", label: "Points to weigh", type: "list" },
          { key: "research_sources", label: "Sources consulted", type: "list" },
          { key: "website", label: "Website", type: "url" },
          { key: "description", label: "Description", type: "text" },
        ],
      },
      catechisms: {
        file: "catechisms.json", label: "Catechisms", singular: "Catechism", page: "catechisms.html",
        intro: "Catechisms and confessions, with tools for study and memorization.",
        cardMeta: ["kind"], filters: [], detailPage: "catechism.html",
        fields: [],
      },
    },

    /* Explanations shown above each group on grouped directory pages (colleges, seminaries). */
    postureNotes: {
      "Confessional Reformed": "Trustees and faculty are documented as subscribing to a Reformed confession (the Westminster Standards, the Three Forms of Unity or similar).",
      "Reformed heritage": "Reformed or Presbyterian identity or denominational ties, but faculty subscription to a confession was not documented in the sources reviewed, or the school's positions are broader or publicly contested. Read each entry's points to weigh.",
      "Conservative evangelical": "Not necessarily Reformed. Doctrinally conservative Baptist, fundamentalist and non-denominational schools with statements of faith on inerrancy and creation. They differ from the Westminster Standards on matters such as baptism, church government and eschatology. A good fit for families seeking a conservative education that is not strictly Reformed.",
      "Broadly evangelical": "Evangelical schools with an inerrancy-based statement of faith but broader communities of faculty and students. Positions on gender roles, origins and sexuality vary by school; check each entry.",
      "Mainline (PC(USA))": "Affiliated with the Presbyterian Church (U.S.A.), which since 2011 permits ordination of openly gay and lesbian officers and since 2015 defines marriage as between two persons. Listed so readers can recognize Presbyterian-named schools that are not aligned with the PCA or OPC.",
    },
    /* Posture notes for collections that are not schools (podcasts, resources, publishers, lectures...). */
    genericPostureNotes: {
      "Confessional Reformed": "Holds a Reformed confession (the Westminster Standards, the Three Forms of Unity or the 1689 Baptist Confession) as its standard.",
      "Reformed heritage": "Reformed in heritage or emphasis, but its confessional commitment is broader, not stated or not checked; read the points to weigh.",
      "Conservative evangelical": "Theologically conservative but not confessionally Reformed. It may differ from Reformed churches on baptism, church government or the end times.",
      "Broadly evangelical": "Evangelical, with broader positions than the confessional groups; check the points to weigh.",
      "Mainline (PC(USA))": "Associated with the Presbyterian Church (U.S.A.), which since 2011 permits ordination of openly gay and lesbian officers and since 2015 defines marriage as between two persons.",
    },
    classificationNotice: "Groupings are reformededucation.org's own classification, made from each school's published statements and the sources listed on its page. They describe, and do not endorse. Institutions change; confirm current statements with the school.",

    /* Top-level categories shown as large cards on the home and Education pages. */
    categories: [
      { key: "seminaries", numeral: "I", label: "Seminaries", href: "seminaries.html", blurb: "Theological institutions that train pastors, teachers and scholars." },
      { key: "colleges", numeral: "II", label: "Colleges", href: "colleges.html", blurb: "Undergraduate education with a confessional Reformed emphasis." },
      { key: "schools", numeral: "III", label: "Christian Schools", href: "schools.html", blurb: "Schools and school networks, distinguished by confessional emphasis." },
      { key: "courses", numeral: "IV", label: "Online Courses", href: "courses.html", blurb: "Study Reformed theology and church history from anywhere." },
      { key: "catechisms", numeral: "V", label: "Catechisms", href: "catechisms.html", blurb: "Confessions, catechisms and creeds, with study tools." },
      { key: "library", numeral: "VI", label: "Books, podcasts and lectures", href: "browse.html#read", blurb: "Publishers, authors, podcasts, lectures and other resources." },
      { key: "family", numeral: "VII", label: "Family & Children", href: "family.html", blurb: "Resources for parents: catechisms, curricula and family worship." },
      { key: "officers", numeral: "VIII", label: "Church Officer Education", href: "officers.html", blurb: "Training for elders, deacons and pastors." },
      { key: "quizzes", numeral: "IX", label: "Quizzes", href: "quizzes.html", blurb: "Test your knowledge of Scripture, doctrine and church history." },
    ],

    /* "Where can I…?" pathways for the home and Education pages. */
    pathways: [
      { q: "Where can I study Reformed theology?", links: [["Seminaries", "seminaries.html"], ["Colleges", "colleges.html"], ["Online Courses", "courses.html"]] },
      { q: "What Reformed seminaries and colleges exist?", links: [["Seminaries", "seminaries.html"], ["Colleges", "colleges.html"]] },
      { q: "What Christian schools have a confessional emphasis?", links: [["Christian Schools", "schools.html"]] },
      { q: "Where can I learn the Westminster Shorter Catechism?", links: [["Browse the catechism", "catechism.html?id=wsc"], ["Flashcards", "catechism.html?id=wsc&mode=flashcards"], ["Memorize", "catechism.html?id=wsc&mode=memorize"]] },
      { q: "What resources are there for children and families?", links: [["Family & Children", "family.html"], ["Educational Resources", "resources.html"], ["Christian Schools", "schools.html"]] },
      { q: "What books, lectures and podcasts are available?", links: [["Publishers", "publishers.html"], ["Podcasts", "podcasts.html"], ["Lectures", "lectures.html"]] },
      { q: "Which authors should I read?", links: [["Authors", "authors.html"], ["Publishers", "publishers.html"]] },
      { q: "How do I prepare to serve as an elder, deacon or pastor?", links: [["Church Officer Education", "officers.html"]] },
    ],

    /* Citation style — one consistent set of fields for every source on the site.
       Entry data: { source: { title, author, organization, url, date, edition, translation,
       copyright_status, copyright, license, notes } }. Missing copyright/notes fall back to `citationDefaults`. */
    citationDefaults: {
      copyright: "Copyright retained by original publisher.",
      notes: "Resource indexed for educational and directory purposes.",
    },
    copyrightStatuses: {
      retained: "Copyright retained",
      "public-domain": "Public domain",
      licensed: "Open license",
      unknown: "Status to be confirmed",
    },

    /* Clean, crawlable URLs. Each has a pre-rendered page made by tools/build_seo.py; the old query-string pages still work. */
    urls: {
      entry: (type, id) => `${type === "catechisms" ? "catechisms" : type}/${encodeURIComponent(id)}/`,
      topic: (path) => `topics/${String(path).split("/").map(encodeURIComponent).join("/")}/`,
      catechism: (id) => `catechisms/${encodeURIComponent(id)}/`,
      item: (id, n) => `catechisms/${encodeURIComponent(id)}/${encodeURIComponent(n)}/`, /* a question or a chapter */
    },

    /* Turn a legacy query-string link (as kept in data files) into its clean URL; anything else is returned unchanged. */
    cleanHref(h) {
      const m = /^(entry|article|study|question|confession|catechism|topics)\.html\?(.*)$/.exec(h || "");
      if (!m) return h;
      const q = new URLSearchParams(m[2]), u = RE.config.urls;
      if (m[1] === "entry" && q.get("type") && q.get("id")) return u.entry(q.get("type"), q.get("id"));
      if (m[1] === "article" && q.get("id")) return u.entry("articles", q.get("id"));
      if (m[1] === "study" && q.get("id")) return u.entry("studies", q.get("id"));
      if (m[1] === "question" && q.get("id") && q.get("q")) return u.item(q.get("id"), q.get("q"));
      if (m[1] === "confession" && q.get("id")) return q.get("ch") ? u.item(q.get("id"), q.get("ch")) : u.catechism(q.get("id"));
      if (m[1] === "catechism" && q.get("id") && !q.get("mode")) return u.catechism(q.get("id"));
      if (m[1] === "topics" && q.get("t")) return u.topic(q.get("t"));
      return h;
    },

    /* URL of the page that shows one entry. */
    urlFor(type, entry) { return RE.config.urls.entry(type, entry.id); },
  };

  /* Sections kept online for old links but left out of the menu, home page, search, sitemap and search engines.
     Remove a key here to bring that section back. */
  RE.config.hidden = ["seminaries", "colleges", "schools", "courses", "denominations", "churches", "officers", "authors",
    "publishers", "podcasts", "lectures", "resources", "family", "articles", "topics", "quizzes"];
  Object.keys(RE.config.collections).forEach((k) => { if (RE.config.hidden.includes(k)) RE.config.collections[k].hidden = true; });
})();

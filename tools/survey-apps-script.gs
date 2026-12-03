/**
 * Reformed Education — survey receiver (Google Apps Script).
 *
 * Stores each survey sent from reformededucation.org as one row in this Google Sheet, on a tab named after the study
 * (for example "hymnal-survey"). The first row holds the question titles; new questions get new columns automatically.
 *
 * Setup (once):
 *   1. Create a Google Sheet. Extensions → Apps Script. Replace the editor's contents with this file. Save.
 *   2. Deploy → New deployment → type "Web app". Execute as: Me. Who has access: Anyone. Deploy, and allow access.
 *   3. Copy the web app URL (it ends in /exec) into the study's form.endpoint in data/studies.json.
 *   4. For results: File → Share → Publish to web → choose the study's tab → Comma-separated values (.csv) → Publish.
 *      Put that link in the study's results_csv.
 * After editing this script, use Deploy → Manage deployments → Edit → Version: New version, so the URL stays the same.
 */

/* Studies this sheet accepts. Add a study's id here before its survey opens. */
const STUDIES = ["hymnal-survey"];
const MAX_FIELDS = 60;       // questions per submission
const MAX_LENGTH = 2000;     // characters per answer
const MAX_PER_MINUTE = 30;   // submissions per minute, across everyone, to blunt floods

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (body.website) return reply({ ok: true });   // honeypot: a field people never see, filled only by bots
    if (STUDIES.indexOf(body.study) < 0) return reply({ ok: false, error: "unknown study" });
    const fields = Array.isArray(body.fields) ? body.fields.slice(0, MAX_FIELDS).map(clean) : [];
    const answers = body.answers && typeof body.answers === "object" ? body.answers : {};
    if (!fields.length) return reply({ ok: false, error: "no answers" });
    if (!underLimit()) return reply({ ok: false, error: "busy, try again in a minute" });

    lock.waitLock(10000);
    const book = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = book.getSheetByName(body.study) || book.insertSheet(body.study);
    let header = sheet.getLastColumn() ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String) : [];
    if (!header.length) header = ["Timestamp"];
    const missing = fields.filter((f) => header.indexOf(f) < 0);
    if (missing.length || sheet.getLastRow() === 0) {
      header = header.concat(missing);
      sheet.getRange(1, 1, 1, header.length).setValues([header]).setFontWeight("bold");
      sheet.setFrozenRows(1);
    }
    const row = header.map((h, i) => (i === 0 ? new Date() : safe(answers[h])));
    sheet.appendRow(row);
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: "could not save" });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

/* A quick check that the deployment is live: open the /exec URL in a browser. */
function doGet() { return reply({ ok: true, service: "Reformed Education survey receiver" }); }

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function clean(v) { return String(v == null ? "" : v).slice(0, 300).trim(); }

/* Keep answers as plain text: a leading = + - @ would otherwise be read by Sheets as a formula. */
function safe(v) {
  const s = String(v == null ? "" : v).slice(0, MAX_LENGTH);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function underLimit() {
  const cache = CacheService.getScriptCache();
  const key = "n" + Math.floor(Date.now() / 60000);
  const n = Number(cache.get(key) || 0) + 1;
  cache.put(key, String(n), 120);
  return n <= MAX_PER_MINUTE;
}

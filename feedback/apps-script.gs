/**
 * Knomee Agent prototype: feedback collector for Google Sheets.
 *
 * Paste this whole file into Extensions → Apps Script of a Google Sheet,
 * run `setupSheet` once, then deploy as a Web app.
 * Step-by-step guide: guides/feedback-setup.md
 *
 * Every thumbs up/down, comment, question, settings change and survey answer
 * from the demo arrives here as one row, in its own tab.
 */

// Tab name + the columns it gets ([field sent by the demo, column header]).
const TABS = {
  start: {
    name: "People",
    cols: [["localTime", "When"], ["name", "Name"], ["role", "Role"], ["firm", "Firm"], ["platform", "Tools"], ["session", "Session"]],
  },
  verdict: {
    name: "Ratings",
    cols: [["localTime", "When"], ["name", "Name"], ["role", "Role"], ["firm", "Firm"], ["moment", "Moment"], ["item", "Message"], ["verdict", "Verdict"], ["note", "Why"], ["platform", "Tools"], ["session", "Session"]],
  },
  comment: {
    name: "Comments",
    cols: [["localTime", "When"], ["name", "Name"], ["role", "Role"], ["firm", "Firm"], ["moment", "Moment"], ["comment", "Comment"], ["target", "Clicked on"], ["position", "Pin position"], ["platform", "Tools"], ["session", "Session"]],
  },
  question: {
    name: "Questions asked",
    cols: [["localTime", "When"], ["name", "Name"], ["role", "Role"], ["moment", "Moment"], ["question", "Question"], ["answered", "Prototype could answer?"], ["intent", "Matched topic"], ["session", "Session"]],
  },
  wrapup: {
    name: "Wrap-up",
    cols: [["localTime", "When"], ["name", "Name"], ["role", "Role"], ["firm", "Firm"], ["top1", "Top insight #1"], ["top2", "Top insight #2"], ["top3", "Top insight #3"], ["channels", "Where"], ["frequency", "How often"], ["best", "Most valuable moment"], ["likely", "Likely to use weekly (0-10)"], ["missing", "What's missing"], ["pilot", "Pilot?"], ["platform", "Tools"], ["session", "Session"]],
  },
  setup: {
    name: "Preferences",
    cols: [["localTime", "When"], ["name", "Name"], ["role", "Role"], ["type", "From"], ["goal", "Goal"], ["top3", "Top 3 (setup chat)"], ["change", "Change"], ["priorities", "Priority order"], ["off", "Switched off"], ["threshold", "KQ bar"], ["realtime", "Real-time"], ["delivery", "Delivery (setup chat)"], ["briefTime", "Brief time"], ["weekly", "Weekly recap"], ["writeBack", "Log to HubSpot"], ["handoff", "Salesforce setup"], ["firmPlaybook", "Firm playbook"], ["session", "Session"]],
  },
  action: {
    name: "Clicks",
    cols: [["localTime", "When"], ["name", "Name"], ["moment", "Moment"], ["action", "Action"], ["detail", "Detail"], ["platform", "Tools"], ["session", "Session"]],
  },
};
TABS.settings = TABS.setup; // settings changes go to the same "Preferences" tab
TABS.name = TABS.start;     // the name a person types once also lands in "People"

/** Run this once from the editor: creates every tab with its headers. */
function setupSheet() {
  Object.keys(TABS).forEach(function (type) { getTab_(TABS[type]); });
}

/** The demo sends feedback here. */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);
    const cfg = TABS[data.type];
    if (!cfg) return json_({ ok: false, error: "unknown type" });
    const sheet = getTab_(cfg);
    sheet.appendRow(cfg.cols.map(function (c) { return clean_(data[c[0]]); }));
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Opening the Web app URL in a browser shows this, which is handy to test the deployment. */
function doGet() {
  return ContentService.createTextOutput("Knomee Agent feedback endpoint is running.");
}

function getTab_(cfg) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(cfg.name);
  if (!sheet) {
    sheet = ss.insertSheet(cfg.name);
    sheet.appendRow(cfg.cols.map(function (c) { return c[1]; }));
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, cfg.cols.length).setFontWeight("bold").setBackground("#efebfd");
  }
  return sheet;
}

// Keep cells safe and small: no formulas from the outside world, max 2,000 characters.
function clean_(v) {
  if (v === undefined || v === null) return "";
  let s = String(v).slice(0, 2000);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

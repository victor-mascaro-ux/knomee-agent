/* ------------------------------------------------------------------
   Knomee Agent prototype: settings you are expected to edit.
   ------------------------------------------------------------------ */
window.KA = window.KA || {};

KA.CONFIG = {
  // 1) FEEDBACK → GOOGLE SHEETS
  //    Paste the "Web app URL" you get after deploying feedback/apps-script.gs
  //    (see guides/feedback-setup.md). Leave empty and feedback is kept in the
  //    viewer's browser only.
  sheetUrl: "",

  // 2) LIVE AI (later)
  //    When a server endpoint exists that forwards questions to Claude, put its
  //    URL here. Leave empty to use the scripted agent (no keys, no cost).
  liveAiEndpoint: "",

  // 3) DEMO PERSONA (fictional)
  advisor: { first: "Jordan", full: "Jordan Lee, CFP®" },
  firm: "Cedar & Pine Wealth",

  // Shown in the top bar so nobody mistakes this for a real product.
  label: "Prototype · fictional demo data",
};

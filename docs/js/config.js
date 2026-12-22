/* ------------------------------------------------------------------
   Knomee Agent prototype: settings you are expected to edit.
   ------------------------------------------------------------------ */
window.KA = window.KA || {};

KA.CONFIG = {
  // 1) FEEDBACK → GOOGLE SHEETS
  //    Paste the "Web app URL" you get after deploying feedback/apps-script.gs
  //    (see guides/feedback-setup.md). Leave empty and feedback is kept in the
  //    viewer's browser only.
  sheetUrl: "https://script.google.com/macros/s/AKfycbz_PzNuSUin8dTEJjmm3WJaO3i2fuHlAP9ae4KxkuGIOcy_Idb7do6O89_gHM5-xAStsA/exec",

  // 2) LIVE AI (later)
  //    When a server endpoint exists that forwards questions to Claude, put its
  //    URL here. Leave empty to use the scripted agent (no keys, no cost).
  liveAiEndpoint: "",

  // 3) DEMO PERSONA (fictional)
  advisor: { first: "Alex", full: "Alex Advisor, CFP®", email: "alex.advisor@acmeadvisors.com" },
  firm: "Acme Advisors",

  // Shown in the top bar so nobody mistakes this for a real product.
  label: "Demo data",
};

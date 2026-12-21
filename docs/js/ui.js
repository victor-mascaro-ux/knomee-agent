/* ------------------------------------------------------------------
   Small HTML helpers the agent's answers are built from (chat.js).
   They render in the chat app's own message style.
   ------------------------------------------------------------------ */
window.KA = window.KA || {};

(function () {
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const SRC = { knomee: "Knomee", hubspot: "HubSpot", salesforce: "Salesforce", calendar: "Calendar", jump: "Jump", toolkit: "Acme toolkit", texting: "Business texting", notes: "Meeting notes", enrich: "Profile data", rules: "Your rules" };

  const U = (KA.ui = {
    esc,
    SRC,
    platform: () => (KA.state && KA.state.platform) || "ms",
    names: () =>
      U.platform() === "ms"
        ? { chat: "Teams", mail: "Outlook", cal: "Outlook calendar" }
        : { chat: "Slack", mail: "Gmail", cal: "Google Calendar" },
    /* Product tiers: 70–100 Ready Now, 40–69 Considering, 0–39 Nurture */
    tier: (n) => (n >= 70 ? 1 : n >= 40 ? 2 : 3),
    chip: (src, text) => `<span class="src ${src}">${esc(text || SRC[src] || src)}</span>`,
    kq: (n, provisional) => `<span class="kqb t${U.tier(n)}" title="Knomee Quotient: readiness to work with an advisor (0–100)">${provisional ? "~" : ""}${n}</span>`,
    actions: (list) =>
      list && list.length
        ? `<div class="sk-btns">${list.map((a) => `<button type="button" class="${a.primary ? "pri" : ""}" data-act="${esc(a.act)}" data-arg="${esc(a.arg || "")}">${esc(a.label)}</button>`).join("")}</div>`
        : "",
    card: ({ title, html, actions }) => `<div class="sk-att"><div><h4>${title}</h4>${html}${U.actions(actions)}</div></div>`,
  });
})();

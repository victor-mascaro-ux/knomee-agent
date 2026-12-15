/* ------------------------------------------------------------------
   Simulated "surfaces": the places the agent shows up. These are rough,
   logo-free sketches of Teams/Slack, Outlook/Gmail, HubSpot and Salesforce
   so advisors can react to WHERE the insight appears.
   ------------------------------------------------------------------ */
window.KA = window.KA || {};

(function () {
  const S = (KA.ui = KA.ui || {});

  S.esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const esc = S.esc;

  S.platform = () => (KA.state && KA.state.platform) || "ms";
  S.names = () =>
    S.platform() === "ms"
      ? { chat: "Microsoft Teams", mail: "Outlook", cal: "Outlook Calendar", suite: "Microsoft 365" }
      : { chat: "Slack", mail: "Gmail", cal: "Google Calendar", suite: "Google Workspace + Slack" };

  /* Provenance chips: which system each fact came from */
  const SRC = { knomee: "Knomee", hubspot: "HubSpot", salesforce: "Salesforce", calendar: "Calendar", enrich: "Profile data" };
  S.chip = (src, text) => `<span class="chip ${src}">${esc(text || SRC[src])}</span>`;
  S.legend = (srcs) => `<div class="legend">${srcs.map((s) => S.chip(s)).join("")}</div>`;
  S.kq = (n, provisional) => `<span class="kq t${S.tier(n)}" title="Knomee Quotient: readiness to work with an advisor (0–100)">${provisional ? "~" : ""}${n}</span>`;

  /* KQ tiers, as in the design system: 1 = ready now (at or above the advisor's bar), 2 = considering, 3 = nurture */
  S.tier = (n) => (n >= ((KA.state && KA.state.settings && KA.state.settings.threshold) || 80) ? 1 : n >= 60 ? 2 : 3);

  S.label = (text) => `<div class="surface-label">${esc(text)} · simulated</div>`;

  S.avatar = (who) => {
    if (who === "agent") return `<div class="av av-agent kav" style="--s:32px">${KA.icon("kmark")}</div>`;
    const initial = esc((KA.CONFIG.advisor.first || "J")[0]);
    return `<div class="av" style="width:32px;height:32px;border-radius:50%;background:#d9e3f5;color:#284b8f;display:grid;place-items:center;font-weight:700">${initial}</div>`;
  };

  /* One chat message. html is trusted (built by us); user text must be escaped by the caller. */
  S.msg = (who, html, time) => {
    const ms = S.platform() === "ms";
    if (who === "me") {
      const head = ms ? "" : `<div class="who"><b>${esc(KA.CONFIG.advisor.first)}</b>${esc(time || "")}</div>`;
      return `<div class="msg me">${ms ? "" : S.avatar("me")}<div>${head}<div class="body">${html}</div></div></div>`;
    }
    const badge = ms ? "" : `<span class="app-badge">APP</span>`;
    return `<div class="msg">${S.avatar("agent")}<div><div class="who"><b>Knomee Agent</b>${badge}${esc(time || "")}</div><div class="body">${html}</div></div></div>`;
  };

  /* Card = Adaptive Card (Teams) / Block Kit message (Slack) */
  S.card = ({ title, html, actions }) =>
    `<div class="card">${title ? `<h4>${title}</h4>` : ""}${html || ""}${actions && actions.length ? S.actions(actions) : ""}</div>`;
  S.actions = (list) =>
    `<div class="actions">${list
      .map((a) => `<button class="act${a.primary ? " primary" : ""}" data-act="${esc(a.act)}" ${a.arg ? `data-arg="${esc(a.arg)}"` : ""}>${esc(a.label)}</button>`)
      .join("")}</div>`;

  /* Chat window chrome */
  S.chat = ({ id, title, sub, messages, composer, tall, auto }) => {
    const ms = S.platform() === "ms";
    const list = ms
      ? `<h4>Chat</h4>
         <div class="item sel"><div class="av kav" style="--s:24px">${KA.icon("kmark")}</div>Knomee Agent</div>
         <div class="item"><div class="av" style="background:#e0d7f5;color:#4a33b0">OP</div>Operations team</div>
         <div class="item"><div class="av" style="background:#d7ebf5;color:#1a5a7a">MK</div>Marketing</div>
         <div class="item"><div class="av" style="background:#f5e3d7;color:#7a3f1a">AS</div>Associate advisors</div>`
      : `<h4>${esc(KA.CONFIG.firm)}</h4>
         <div class="sect">Channels</div>
         <div class="item"># general</div><div class="item"># new-business</div><div class="item"># client-service</div>
         <div class="sect">Apps</div>
         <div class="item sel"><span class="kav" style="--s:22px;border-radius:5px">${KA.icon("kmark")}</span>Knomee Agent</div>`;
    return `${S.label(S.names().chat)}
      <div class="surface"><div class="chat${tall ? " tall" : ""}${auto ? " auto" : ""}">
        <div class="apps"><i></i><i class="on"></i><i></i><i></i><i></i></div>
        <div class="list">${list}</div>
        <div class="pane">
          <div class="pane-head">${S.avatar("agent")}<div><b>${esc(title || "Knomee Agent")}</b><div class="small muted">${esc(sub || (ms ? "App · Chat" : "App · Direct message"))}</div></div></div>
          <div class="msgs" id="${esc(id || "msgs")}">${messages || ""}</div>
          ${composer ? `<div class="composer" data-composer="${esc(id || "msgs")}"></div>` : ""}
        </div>
      </div></div>`;
  };

  /* Email window chrome */
  S.email = ({ subject, time, body, to }) => {
    const ms = S.platform() === "ms";
    const folders = ms
      ? `<div class="sel">Inbox <span class="muted">3</span></div><div>Drafts</div><div>Sent Items</div><div>Archive</div>`
      : `<div class="sel">Inbox <span class="muted">3</span></div><div>Starred</div><div>Sent</div><div>Drafts</div>`;
    return `${S.label(S.names().mail)}
      <div class="surface"><div class="mail">
        <div class="top"><b>${ms ? "Outlook" : "Mail"}</b><div class="search">Search</div></div>
        <div class="folders">${folders}</div>
        <div class="read">
          <div class="subj">${subject}</div>
          <div class="from"><div class="kav" style="--s:36px">${KA.icon("kmark")}</div><div><b>Knomee Agent</b> <span class="muted">&lt;agent@knomee.com&gt;</span><div class="meta">To: ${esc(to || KA.CONFIG.advisor.full)} · ${esc(time)}</div></div></div>
          <div class="letter">${body}</div>
        </div>
      </div></div>`;
  };

  /* HubSpot-like record (prospect phase) */
  S.hubspot = ({ title, stageIdx, won, left, main }) => {
    const stages = ["New", "Engaged", "Qualified", "Meeting", "Proposal", "Won"];
    return `${S.label("HubSpot")}
      <div class="surface crm-hs">
        <div class="bar-top"><span>CRM</span><span style="opacity:.7">Contacts</span><span style="opacity:.7">Deals</span><span style="margin-left:auto;opacity:.7">Prospect phase</span></div>
        <div class="body">
          <div class="left">${left}</div>
          <div class="main"><b style="font-size:16px">${title}</b>
            <div class="hs-stage">${stages.map((s, i) => `<span class="${i <= stageIdx ? (won && i === stages.length - 1 ? "won" : "on") : ""}" title="${s}"></span>`).join("")}</div>
            ${main}</div>
        </div>
      </div>`;
  };

  /* Salesforce-like household record (client phase) */
  S.salesforce = ({ name, fields, left, right }) =>
    `${S.label("Salesforce")}
      <div class="surface crm-sf">
        <div class="bar-top"><b style="color:#0176d3">Wealth</b><span class="nav">Households</span><span>Clients</span><span>Tasks</span></div>
        <div class="hl"><div class="ic">HH</div><div><div class="small muted">Household</div><b style="font-size:17px">${esc(name)}</b></div>
          <div class="hl-fields">${fields.map(([k, v]) => `<div><span class="muted">${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}</div></div>
        <div class="cols"><div>${left}</div><div>${right}</div></div>
      </div>`;

  /* Typing indicator */
  S.typing = () => `<div class="msg" data-typing>${S.avatar("agent")}<div><div class="typing"><span></span><span></span><span></span></div></div></div>`;
})();

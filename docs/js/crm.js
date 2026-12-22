/* ------------------------------------------------------------------
   The advisor's CRM, simulated: HubSpot for prospects (deals board,
   contact record, email composer) and Salesforce for clients
   (households). The Knomee agent works inside both: it writes the
   Knomee card, logs activity and sets up households.
   Fictional data only.
   ------------------------------------------------------------------ */
window.KA = window.KA || {};

(function () {
  const E = KA.engine, U = KA.ui, esc = U.esc, I = KA.icon;
  const DAY = 864e5;
  const T0 = new Date(2026, 10, 30, 7, 20); // the story starts Monday, Nov 30, 2026
  const ago = (n) => new Date(T0.getTime() - n * DAY + (n ? 10.5 * 36e5 - 7.33 * 36e5 : 0));
  const now = () => (KA.state && KA.state.now) || T0;
  const fDate = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const fShort = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const fTime = (d) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const fMonth = (d) => d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const dollars = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const initials = (name) => name.split(" ").map((w) => w[0]).slice(0, 2).join("");
  const ADVISOR = () => KA.CONFIG.advisor.full.replace(/,.*$/, "");
  const mailOf = (name) => name.toLowerCase().replace(/[^a-z ]/g, "").replace(/ /g, ".") + "@email.com"; // as in knomee-demo

  /* An email the agent is about to send: the same card as a text, with a mail icon, her address,
     the subject, the opening and the check-in button, and the advisor's address under it */
  const emailCard = (name, subject, body) => {
    const parts = body.split("\n\n").filter((x) => !/^\[/.test(x));
    return `<div class="sms mail"><div class="sms-h">${G.mail}<span>To <b>${esc(name)}</b> · ${esc(mailOf(name))}</span></div>
      <div class="em-b"><b class="em-s">${esc(subject)}</b><span>${esc(parts[0] || "")}</span><span>${esc(parts[1] || "")}</span>${/\[Start/.test(body) ? `<span class="em-cta">Start Your Check-In →</span>` : ""}</div>
      <div class="sms-f">From ${esc(KA.CONFIG.advisor.email)}</div></div>`;
  };

  /* Small inline glyphs for CRM chrome (generic, not vendor logos) */
  const G = {
    hs: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="15" cy="13" r="5.2" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M15 7.8V3.6M12 3.6h6M10.6 9.6 5 5.2" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="4.4" cy="4.6" r="2" fill="currentColor"/></svg>`,
    sf: `<svg viewBox="0 0 32 22" aria-hidden="true"><path fill="currentColor" d="M13.3 2.4A5.6 5.6 0 0 1 17.4.6a5.7 5.7 0 0 1 5 2.9 6.9 6.9 0 0 1 2.8-.6 7 7 0 0 1 0 14 7 7 0 0 1-1.4-.1 5.1 5.1 0 0 1-6.7 2.1 5.8 5.8 0 0 1-10.8-.3A5.3 5.3 0 0 1 1.3 9.8a5.4 5.4 0 0 1 2.6-4.6A6.2 6.2 0 0 1 13.3 2.4Z"/></svg>`,
    search: `<svg viewBox="0 0 20 20" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="8.6" cy="8.6" r="5.6"/><path d="m13 13 4.4 4.4"/></g></svg>`,
    note: `<svg viewBox="0 0 20 20" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4 3h9l3 3v11H4z"/><path d="M7 8h6M7 11h6M7 14h3" stroke-linecap="round"/></g></svg>`,
    mail: `<svg viewBox="0 0 20 20" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="2.5" y="4.5" width="15" height="11" rx="1.8"/><path d="m3 5.5 7 5.2 7-5.2"/></g></svg>`,
    call: `<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="M5 2.8h3l1.4 3.6-1.9 1.2a9 9 0 0 0 4.9 4.9l1.2-1.9 3.6 1.4v3c0 .8-.6 1.4-1.4 1.4A13.6 13.6 0 0 1 3.6 4.2c0-.8.6-1.4 1.4-1.4z"/></svg>`,
    task: `<svg viewBox="0 0 20 20" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="14" height="14" rx="2.5"/><path d="m6.6 10.2 2.3 2.3 4.6-4.9"/></g></svg>`,
    meet: `<svg viewBox="0 0 20 20" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="2.8" y="4" width="14.4" height="13" rx="2.4"/><path d="M2.8 8.2h14.4M6.6 2.4v3.2M13.4 2.4v3.2"/></g></svg>`,
    user: `<svg viewBox="0 0 20 20" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="10" cy="7" r="3.4"/><path d="M3.6 17.2a6.4 6.4 0 0 1 12.8 0"/></g></svg>`,
    reply: `<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="M8 5 3 10l5 5M3.5 10H12a5 5 0 0 1 5 5v1"/></svg>`,
    home: `<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="M3 9.5 10 3.5l7 6V17h-4.6v-4.4H7.6V17H3z"/></svg>`,
    waffle: `<svg viewBox="0 0 20 20" aria-hidden="true"><g fill="currentColor">${[4, 10, 16].map((x) => [4, 10, 16].map((y) => `<circle cx="${x}" cy="${y}" r="1.7"/>`).join("")).join("")}</g></svg>`,
    bell: `<svg viewBox="0 0 20 20" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M5.2 13.6V9a4.8 4.8 0 0 1 9.6 0v4.6l1.4 1.6H3.8z"/><path d="M8.2 17.4a1.9 1.9 0 0 0 3.6 0"/></g></svg>`,
    chev: `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    x: `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="m3 3 6 6M9 3 3 9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    sms: `<svg viewBox="0 0 20 20" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="5.5" y="2.5" width="9" height="15" rx="2"/><path d="M8.6 14.6h2.8" stroke-linecap="round"/></g></svg>`,
    lock: `<svg viewBox="0 0 16 16" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5"/><path d="M5.5 7V5.2a2.5 2.5 0 0 1 5 0V7"/></g></svg>`,
  };

  /* ---------------- State ------------------------------------------- */
  const STAGES = ["New lead", "Contacted", "Meeting", "Proposal", "Closed won"];
  const HS_STAGE = { "New lead": "New lead", Contacted: "Attempted contact", Meeting: "Meeting booked", Proposal: "Proposal sent", "Closed won": "Closed won" };
  /* Everything below is seeded by seed(), so Back can put the CRM back as it was */
  const deals = [];
  const DEALS = () => [
    ["mitchell", "Sarah Mitchell", "sarah", "New lead", 21],
    ["abbot", "Anna Abbot", "anna", "New lead", 40],
    ["murphy", "Janet Murphy", "janet", "New lead", 60],
    ["rossi", "Emma Rossi", "emma", "Contacted", 18],
    ["dean", "Dean household", "barbara", "Contacted", 30],
    ["ray", "Jorday Ray", "jorday", "Proposal", 7],
  ].map(([id, name, pid, stage, closeIn]) => {
    const p = E.person(pid);
    // met: meetings held so far (Jorday had an intro and the legacy-plan meeting)
    return { id, name, pid, stage, shown: stage, met: id === "ray" ? 2 : 0, amount: p.crm.investable, created: ago(p.crm.createdDaysAgo), close: new Date(T0.getTime() + closeIn * DAY), closed: null };
  });
  const deal = (id) => deals.find((d) => d.id === id);
  const dealOf = (pid) => deals.find((d) => d.pid === pid || E.person(pid).household === E.person(d.pid).household);

  /* What Knomee knows right now (Sarah hasn't started her check-in when the story starts) */
  const KN = {}, FEED = {}, SF = { list: [], rec: {} };
  function seed() {
    deals.length = 0; deals.push(...DEALS());
    [KN, FEED, SF.rec].forEach((o) => Object.keys(o).forEach((k) => delete o[k]));
    KA.DATA.prospects.forEach((p) => (KN[p.id] = { kq: p.knomee.progress === 5 || p.knomee.provisional ? p.knomee.kq : null, progress: p.knomee.progress, provisional: !!p.knomee.provisional }));

    /* HubSpot activity, seeded from the CRM data */
    KA.DATA.prospects.forEach((p) => {
      const c = p.crm, k = p.knomee, f = (FEED[p.id] = []);
      f.push({ t: ago(c.createdDaysAgo), kind: "created", title: "Contact created", body: "Source: " + c.source + (c.referredBy ? " · " + c.referredBy.replace(/ \(.*\)/, "") : "") });
      if (k.progress === 5 && k.completedDaysAgo > 0) f.push({ t: ago(k.completedDaysAgo), kind: "knomee", title: "Finished the check-in · KQ " + k.kq, body: k.niche });
      if (k.progress > 0 && k.progress < 5) f.push({ t: ago(k.stalledDaysAgo || 3), kind: "knomee", title: "Check-in " + k.progress + "/5", body: "Stopped at “" + (k.stalledAt || "") + "”" });
      if (!k.progress && k.invitedDaysAgo) f.push({ t: ago(k.invitedDaysAgo), kind: "email", title: "Check-in invite sent", body: "Not started yet", by: ADVISOR() });
      c.notes.forEach((n, i) => f.push({ t: ago(Math.max(1, (c.lastTouchDaysAgo || c.createdDaysAgo) + i)), kind: "note", title: "Note", by: ADVISOR(), body: n }));
    });
    FEED.sarah.push({ t: ago(5), kind: "meet", title: "Webinar attended", body: "“Working less, on your terms” · 52 min" });
    FEED.jorday.push({ t: ago(16), kind: "meet", title: "Meeting · Legacy plan", by: ADVISOR(), body: "60 min · in person" });

    /* Salesforce households (clients). Existing ones, plus those the agent sets up. */
    SF.list = [
        { id: "watson", name: "Watson Household", status: "Active", aum: 1850000, since: "Mar 2025", owner: "Alex Advisor" },
        { id: "lindqvist", name: "Lindqvist Household", status: "Active", aum: 1450000, since: "Jun 2024", owner: "Alex Advisor" },
        { id: "moreau", name: "Moreau Household", status: "Active", aum: 980000, since: "Sep 2025", owner: "Alex Advisor" },
        { id: "nakamura", name: "Nakamura Household", status: "Active", aum: 2300000, since: "Jan 2023", owner: "Alex Advisor" },
    ];
    /* Existing client households, read from the client data (the Watsons) */
    KA.DATA.clients.forEach((c) => {
      SF.rec[c.id] = {
        hh: c.id, name: c.name, aum: c.aum, status: "Active", knomeeUrl: c.knomeeUrl,
        fields: [["Household name", c.name], ["Client since", c.since], ["Source", c.source], ["Next review", c.review], ["Review cadence", "Annual + mid-year"], ["Advisor", ADVISOR()]],
        members: c.members.map((m) => ({ id: m.id, n: m.name, r: m.role, kr: m.kr, mood: m.mood, last: m.lastCheckIn })),
        tasks: [{ t: "Annual review: " + c.review, from: "Review calendar" }],
        acts: c.acts.map((a) => Object.assign({}, a)),
        kn: {
          members: c.members.map((m) => ({ id: m.id, name: m.name, mood: m.mood, score: m.kr, kind: "KR" })),
          top: c.top,
          highlights: [["Core Values", "values"], ["Joy &amp; Motivation", "motivation"], ["Biggest Concern", "worry"]].map(([t, k]) => [t, c.members.map((m) => [m.name, m[k]])]),
          goals: c.goals, similar: c.similar, differ: c.differ, sensitive: c.sensitive,
          foot: "Knomee Family Playbook",
        },
      };
    });
  }
  seed();

  const view = { app: "hs", page: "board", pid: null, hh: null };
  let root, app, addr, composeEl = null;

  /* ---------------- Shell ------------------------------------------- */
  function mount(el) {
    root = el;
    root.innerHTML = `
      <div class="mail-bar crm-bar">
        <span class="mail-dots"><i></i><i></i><i data-max="crm" title="Maximize"></i></span>
        <div class="btabs" role="tablist" aria-label="Browser tabs">
          <button type="button" class="btab" role="tab" data-tab="hs"><span class="fav fav-hs">${G.hs}</span><span class="t">Deals | HubSpot</span></button>
          <button type="button" class="btab" role="tab" data-tab="sf"><span class="fav fav-sf">${G.sf}</span><span class="t">Households | Salesforce</span></button>
        </div>
        <div class="mail-title addr">${G.lock}<span data-addr></span></div>
      </div>
      <div class="win-body"><div class="crm-app"></div><div class="web-pages" hidden></div></div>`;
    app = root.querySelector(".crm-app");
    pages = root.querySelector(".web-pages");
    addr = root.querySelector("[data-addr]");
    root.querySelector(".btabs").addEventListener("click", (e) => {
      const x = e.target.closest("[data-wclose]");
      if (x) { e.stopPropagation(); return webClose(x.dataset.wclose); }
      const w = e.target.closest("[data-wtab]");
      if (w) return webShow(w.dataset.wtab);
      const b = e.target.closest("[data-tab]");
      if (b) b.dataset.tab === "hs" ? (view.pid ? open(view.pid) : board()) : view.hh && SF.rec[view.hh] ? sfOpen(view.hh) : sfList();
    });
    root.addEventListener("click", onClick);
    root.addEventListener("click", (e) => { const sm = e.target.closest(".kn-fold > summary"); if (sm) knOpen[sm.parentElement.dataset.fold] = !sm.parentElement.open; });
    root.addEventListener("toggle", (e) => { const d = e.target; if (d.dataset && d.dataset.fold) knOpen[d.dataset.fold] = d.open; }, true);
    /* Links to Knomee and the toolkit open as tabs in this browser, not in a real new tab */
    document.addEventListener("click", (e) => {
      const a = e.target.closest('.win a[href^="http"]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      webOpen(a.href, a.dataset.title || titleOf(a));
    });
    board();
  }

  /* ---------------- Knomee pages, as tabs in the same browser ------- */
  const WEB = []; // { id, url, title }
  let pages, webSeq = 0, before = "hs";
  const titleOf = (a) => {
    const t = a.textContent.replace(/↗/g, "").replace(/^\s*Open (in )?/, "").trim();
    if (t && t !== "Knomee") return t;
    const seg = decodeURIComponent((a.href.split("#")[1] || "").split("/").pop() || "");
    return seg ? seg.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "Knomee";
  };
  function webTabs() {
    root.querySelectorAll("[data-wtab]").forEach((b) => b.remove());
    root.querySelector(".btabs").insertAdjacentHTML("beforeend", WEB.map((w) => `<button type="button" class="btab web" role="tab" data-wtab="${w.id}" title="${esc(w.title)}"><span class="fav fav-kn">${KNIC}</span><span class="t">${esc(w.title)}</span><span class="x" data-wclose="${w.id}" role="button" aria-label="Close ${esc(w.title)}">${I("close", { size: 11 })}</span></button>`).join(""));
  }
  function webOpen(url, title) {
    let w = WEB.find((x) => x.url === url);
    if (!w) {
      w = { id: "w" + ++webSeq, url, title: title + " | Knomee" };
      WEB.push(w);
      pages.insertAdjacentHTML("beforeend", `<iframe class="web-frame" data-web="${w.id}" src="${esc(url)}" title="${esc(w.title)}" loading="eager"></iframe>`);
      webTabs();
    }
    webShow(w.id);
    const desk = root.closest(".desk");
    if (desk) desk.classList.remove("max-chat");
    root.classList.remove("live"); void root.offsetWidth; root.classList.add("live");
    if (root.getBoundingClientRect().top > innerHeight || root.getBoundingClientRect().bottom < 0) root.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function webShow(id) {
    if (view.app !== "web") before = view.app;
    view.app = "web"; view.web = id;
    const w = WEB.find((x) => x.id === id);
    addr.textContent = w.url.replace(/^https?:\/\//, "");
    setTabs();
  }
  function webClose(id) {
    const i = WEB.findIndex((x) => x.id === id);
    if (i < 0) return;
    WEB.splice(i, 1);
    pages.querySelector(`[data-web="${id}"]`).remove();
    webTabs();
    if (view.app === "web" && view.web === id) {
      const next = WEB[i] || WEB[i - 1];
      if (next) webShow(next.id);
      else root.querySelector(`[data-tab="${before}"]`).click();
    } else setTabs();
  }
  /* When the story works in the CRM, its tab comes back to the front; Knomee tabs stay open */
  function front() {
    if (view.app !== "web") return;
    root.querySelector(`[data-tab="${before}"]`).click();
  }

  function onClick(e) {
    const t = e.target.closest("[data-hs],[data-open],[data-sfopen]");
    if (!t) return;
    if (t.dataset.hs === "board") board();
    else if (t.dataset.open) open(t.dataset.open);
    else if (t.dataset.sfopen && SF.rec[t.dataset.sfopen]) sfOpen(t.dataset.sfopen);
  }

  function setTabs() {
    const web = view.app === "web";
    app.hidden = web; pages.hidden = !web;
    pages.querySelectorAll("[data-web]").forEach((f) => (f.hidden = !(web && f.dataset.web === view.web)));
    root.querySelectorAll("[data-tab],[data-wtab]").forEach((b) => {
      const on = b.dataset.tab ? b.dataset.tab === view.app : web && b.dataset.wtab === view.web;
      b.classList.toggle("on", on); b.setAttribute("aria-selected", on);
    });
    const hsT = root.querySelector('[data-tab="hs"] .t'), sfT = root.querySelector('[data-tab="sf"] .t');
    hsT.textContent = (view.app === "hs" && view.page === "contact" ? E.person(view.pid).name : "Deals") + " | HubSpot";
    sfT.textContent = (view.hh && SF.rec[view.hh] ? SF.rec[view.hh].name : "Households") + " | Salesforce";
  }

  function paint(html, cls, url) {
    /* An open email draft stays docked across HubSpot pages, like HubSpot's own */
    const draft = composeEl;
    if (draft) draft.remove();
    app.className = "crm-app " + cls;
    app.innerHTML = html;
    if (draft) { const hs = app.querySelector(".hs"); if (hs) hs.appendChild(draft); }
    app.firstElementChild && app.firstElementChild.classList.add("page-in");
    addr.textContent = url;
    setTabs();
  }

  /* ---------------- HubSpot chrome ---------------------------------- */
  const hsNav = (on) => `<nav class="hs-nav"><span class="hs-logo">${G.hs}</span>
      ${["Contacts", "Deals", "Marketing", "Reports"].map((n) => `<span class="hs-ni${n === on ? " on" : ""}">${n} ${G.chev}</span>`).join("")}
      <span class="grow"></span><span class="hs-ic">${G.search}</span><span class="hs-ic">${G.bell}</span><span class="hs-me">AA</span></nav>`;

  /* ---------------- Deals board ------------------------------------- */
  function stats() {
    const won = deals.filter((d) => d.stage === "Closed won");
    const days = won.map((d) => Math.round((d.closed - d.created) / DAY));
    return {
      won: won.length, amount: won.reduce((s, d) => s + d.amount, 0),
      avgDays: days.length ? Math.round(days.reduce((a, b) => a + b, 0) / days.length) : null,
      avgMet: won.length ? Math.round((won.reduce((a, d) => a + d.met, 0) / won.length) * 10) / 10 : null,
      open: deals.filter((d) => d.stage !== "Closed won").reduce((s, d) => s + d.amount, 0),
      wonNames: won.map((d) => d.name),
    };
  }

  const kqChip = (d) => {
    const k = KN[d.pid];
    if (!k.kq) return `<span class="kq-chip wip" data-kqchip="${d.id}">${I("kmark", { size: 11 })} ${k.progress ? k.progress + "/5" : "No check-in"}</span>`;
    return `<span class="kq-chip t${U.tier(k.kq)}" data-kqchip="${d.id}">${I("kmark", { size: 11 })} KQ ${k.provisional ? "~" : ""}${k.kq}</span>`;
  };
  const cardHTML = (d) => `<article class="hs-card${d.shown === "Closed won" ? " won" : ""}" data-deal="${d.id}" data-open="${d.pid}" tabindex="0">
      <div class="nm">${esc(d.name)}</div>
      <div class="amt">Amount: ${dollars(d.amount)}</div>
      <div class="meta">${d.closed ? "Closed: " + fShort(d.closed) : "Close date: " + fShort(d.close)}</div>
      <div class="ft"><span class="hs-av-s">${initials(E.person(d.pid).name)}</span>${kqChip(d)}</div>
    </article>`;
  const colTotal = (s) => deals.filter((d) => d.shown === s).reduce((a, d) => a + d.amount, 0);

  function kpisHTML() {
    const s = stats();
    return `<div class="hs-kpi" data-kpi="won"><small>Closed won · December</small><b>${s.won}</b><span class="sub">${s.won ? dollars(s.amount) : "$0"}</span></div>
      <div class="hs-kpi" data-kpi="days"><small>Avg. days to close</small><b>${s.avgDays == null ? "–" : s.avgDays}</b><span class="sub">From first contact</span></div>
      <div class="hs-kpi" data-kpi="open"><small>Open pipeline</small><b>${dollars(s.open)}</b><span class="sub">${deals.filter((d) => d.stage !== "Closed won").length} deals</span></div>`;
  }

  function board() {
    view.app = "hs"; view.page = "board"; view.pid = null;
    paint(`<div class="hs">${hsNav("Deals")}
      <div class="hs-page">
        <div class="hs-head"><h1>Deals</h1><span class="hs-pipe">Wealth pipeline ${G.chev}</span><span class="grow"></span><span class="hs-btn sec">Board ${G.chev}</span><span class="hs-btn">Create deal</span></div>
        <div class="hs-kpis">${kpisHTML()}</div>
        <div class="hs-board">${STAGES.map((s) => `<section class="hs-col" data-stage="${s}">
            <h3><span>${s}</span><span class="n">${deals.filter((d) => d.shown === s).length}</span></h3>
            <div class="hs-cards">${deals.filter((d) => d.shown === s).map(cardHTML).join("")}</div>
            <div class="tot">Total: ${dollars(colTotal(s))}</div>
          </section>`).join("")}</div>
      </div></div>`, "is-hs", "app.hubspot.com/contacts/deals/board?pipeline=wealth");
    // Deals that changed stage while the advisor was elsewhere move now, so the change is visible.
    const moved = deals.filter((d) => d.shown !== d.stage);
    if (moved.length) { if (KA.fast) flip(moved); else { const g = KA.gen; setTimeout(() => g === KA.gen && flip(moved), 650); } }
  }

  /* FLIP: move cards to their new column, animating every card that shifts */
  function flip(list) {
    if (view.page !== "board") { list.forEach((d) => (d.shown = d.stage)); return; }
    const cards = [...app.querySelectorAll(".hs-card")];
    const first = new Map(cards.map((c) => [c, c.getBoundingClientRect()]));
    list.forEach((d) => {
      d.shown = d.stage;
      const card = app.querySelector(`[data-deal="${d.id}"]`);
      const col = app.querySelector(`.hs-col[data-stage="${d.stage}"] .hs-cards`);
      if (card && col) {
        col.prepend(card); card.classList.toggle("won", d.stage === "Closed won");
        if (d.closed) card.querySelector(".meta").textContent = "Closed: " + fShort(d.closed);
      }
    });
    if (!KA.fast) cards.forEach((c) => {
      const a = first.get(c), b = c.getBoundingClientRect();
      const dx = a.left - b.left, dy = a.top - b.top;
      if (!dx && !dy) return;
      c.style.transition = "none"; c.style.transform = `translate(${dx}px, ${dy}px)`;
      c.getBoundingClientRect();
      c.style.transition = "transform .75s cubic-bezier(.2,.8,.2,1)"; c.style.transform = "";
      c.addEventListener("transitionend", () => (c.style.transition = ""), { once: true });
    });
    if (!KA.fast) list.forEach((d) => { const c = app.querySelector(`[data-deal="${d.id}"]`); if (c) { c.classList.remove("flash"); void c.offsetWidth; c.classList.add("flash"); } });
    STAGES.forEach((s) => {
      const col = app.querySelector(`.hs-col[data-stage="${s}"]`);
      if (!col) return;
      col.querySelector(".n").textContent = deals.filter((d) => d.shown === s).length;
      col.querySelector(".tot").textContent = "Total: " + dollars(colTotal(s));
    });
    refreshKpis();
  }

  function refreshKpis() {
    const k = app.querySelector(".hs-kpis");
    if (!k) return;
    const before = k.textContent;
    k.innerHTML = kpisHTML();
    if (before.replace(/\s/g, "") !== k.textContent.replace(/\s/g, "")) k.querySelectorAll(".hs-kpi").forEach((x) => x.classList.add("bump"));
  }

  function moveDeal(id, stage) {
    const d = deal(id);
    if (!d || d.stage === stage) return;
    d.stage = stage;
    if (stage === "Closed won") d.closed = new Date(now());
    // keep the data the agent reads in step with the CRM
    E.members(E.person(d.pid).household).forEach((p) => {
      p.crm.stage = HS_STAGE[stage];
      if (stage === "Meeting") p.crm.meeting = p.crm.meeting || { inDays: 3, time: "12:30 PM", title: "Intro meeting" };
      if (stage === "Closed won") { p.crm.lifecycle = "Customer"; p.crm.closedToday = true; }
      p.crm.lastTouchDaysAgo = 0;
    });
    if (view.page === "board") flip([d]);
    const st = app.querySelector(`[data-dstage="${id}"]`);
    if (st) { st.innerHTML = stagePips(d); st.classList.remove("upd"); void st.offsetWidth; st.classList.add("upd"); }
  }

  /* ---------------- Contact record ---------------------------------- */
  const KNIC = I("kmark", { size: 13 });
  const evIcon = { created: G.user, note: G.note, email: G.mail, reply: G.reply, meet: G.meet, task: G.task, knomee: KNIC, call: G.call, text: G.sms, textin: G.reply };

  function evHTML(ev, isNew) {
    const byK = ev.by === "Knomee";
    return `<div class="hs-ev k-${ev.kind}${ev.kind === "knomee" || byK ? " by-k" : ""}${isNew ? " new" : ""}">
      <div class="h"><span class="evi">${evIcon[ev.kind] || G.note}</span><b>${esc(ev.title)}</b>${ev.by ? `<span class="by">${byK ? KNIC + " Logged by Knomee" : "by " + esc(ev.by)}</span>` : ""}<time>${fShort(ev.t)}${ev.kind !== "created" ? ", " + fTime(ev.t) : ""}</time></div>
      ${ev.subject ? `<div class="subj">${esc(ev.subject)}</div>` : ""}
      ${ev.body ? `<p>${esc(ev.body)}</p>` : ""}
      ${ev.tasks ? `<ul class="hs-tasks">${ev.tasks.map((t) => `<li>${G.task}<span>${esc(t.t)}</span><time>Due ${esc(t.due)}</time></li>`).join("")}</ul>` : ""}
    </div>`;
  }

  function feedHTML(pid) {
    const list = [...FEED[pid]].sort((a, b) => b.t - a.t);
    let month = "";
    return list.map((ev) => {
      const m = fMonth(ev.t), head = m !== month ? `<div class="hs-month">${m}</div>` : "";
      month = m;
      return head + evHTML(ev);
    }).join("");
  }

  const stagePips = (d) => `<span class="pips">${STAGES.map((s, i) => `<i class="${STAGES.indexOf(d.stage) >= i ? "on" : ""}"></i>`).join("")}</span><b>${esc(d.stage)}</b>`;

  /* ---------------- Knomee cards (modelled on Knomee's own profile pages)
     HubSpot shows the prospect view (purple): Knomee Quotient, Top Action,
     Key Highlights, Goals, Life Events. Salesforce shows the client view
     (ocean): check-in, Knomee Relationship, Top Action, Highlights, Goals. */
  const PROFILE = {
    sarah: { values: "Security, independence, simplicity, and connection", motivation: "Time with her husband and cultural experiences like theater", worry: "Preparing for future health outcomes for herself and Vic", top: "“Worked since 13, ready for adventures”; lead with Future You vision.", clientTop: "Build the wind-down plan around her Future You: near family, traveling, staying active.", sensitive: ["Enjoying what she has earned", "Make the trips and the theater a planned line, so spending feels earned, not guilty."], stages: [4, 4, 3] },
    emma: { values: "Family, security and control", motivation: "Supporting her family", worry: "Her father's care, on top of everything else", top: "Urgent personal circumstances (caregiving); call to discuss home & estate plan.", stages: [3, 4] },
    jorday: { values: "Family, legacy and independence", motivation: "The grandchildren", worry: "What they built not outlasting them", top: "Family legacy is their stated #1 life goal; lead with generational wealth.", stages: [4] },
    barbara: { values: "Comfort and simplicity", motivation: "Enjoying the moment", worry: "Days that still aren't her own", top: "Hobby goal disconnected from financial vision; needs goal reframe session.", stages: [2] },
    sophie: { values: "Independence and choice", motivation: "Seeing the world", worry: "Life getting complicated first", top: "Travel urgency but self-directed; send value-add travel planning content.", stages: [3] },
    janet: { values: "Status and security", motivation: "Feeling it's enough", worry: "Never feeling ahead", top: "Financial reward only; thin Future You; send financial education series.", stages: [2] },
  };
  const ADVENTURES = ["Financial Joy", "Confidence", "Future You", "Outlook", "Goals"];
  const TTM = ["Pre-Contemplation", "Contemplation", "Preparation", "Action", "Maintenance"];
  const P_TIER = ["", "Tier 1 · Ready Now", "Tier 2 · Considering", "Tier 3 · Nurture"];
  const C_TIER = (kr) => (kr >= 70 ? "Tier 1 · Engaged" : kr >= 40 ? "Tier 2 · Attention" : "Tier 3 · Reconnect");
  const stageBars = (n) => `<span class="kn-bars" title="Readiness: ${TTM[n - 1]}">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? "on b" + i : ""}" style="height:${3 + i * 2}px"></i>`).join("")}</span>`;
  const breakdown = (rows) => `<dl class="kn-break">${rows.map(([l, v]) => `<div><dt>${l}</dt><dd><span><i style="width:${v}%"></i></span><b>${v}</b></dd></div>`).join("")}</dl>`;
  const highlights = (h) => knFold("Key Highlights", `<dl class="kn-hl">
      ${h.values ? `<dt>Core Values</dt><dd>${esc(h.values)}</dd>` : ""}${h.motivation ? `<dt>Joy &amp; Motivation</dt><dd>${esc(h.motivation)}</dd>` : ""}${h.worry ? `<dt>Biggest Concern</dt><dd>${esc(h.worry)}</dd>` : ""}</dl>`);
  const goalList = (goals, stages, tags) => knFold("Goals", `<ul class="kn-goals">${goals.map((g, i) => `<li><span class="g">${tags && tags[i] ? `<em class="kn-tag ${tags[i].toLowerCase()}">${tags[i]}</em>` : ""}${esc(g.t)}</span>${stageBars((stages && stages[i]) || 2)}</li>`).join("")}</ul>`, { peek: goals.length + "" });
  const kmHead = (role) => `<header>${I("kmark", { size: 16 })}<b>Knomee</b><span class="kn-role">${role}</span></header>`;

  /* knomee-demo's Prospect Readiness, folded so the card stays short */
  /* Every section of HubSpot's Knomee card is an accordion: Top Action, Key Highlights and Goals
     start open, the rest closed. What the viewer opens or closes stays so when the card redraws. */
  const KN_OPEN = ["Top Action", "Key Highlights", "Goals"];
  const knOpen = {};
  const knFold = (title, inner, o = {}) => {
    const open = title in knOpen ? knOpen[title] : KN_OPEN.includes(title);
    return `<details class="kn-sec kn-fold ${o.cls || ""}" data-fold="${esc(title)}"${open ? " open" : ""}><summary><h5>${esc(title)}</h5>${o.peek ? `<span class="peek">${esc(o.peek)}</span>` : ""}<span class="chev">${I("chevronDown", { size: 11 })}</span></summary><div class="kn-fold-b">${inner}</div></details>`;
  };
  const knDrv = (list, cls) => list.map(([t, b]) => `<div class="kn-drv ${cls}"><b>${esc(t)}</b><span>${esc(b)}</span></div>`).join("");
  const knReady = (r) =>
    knFold("How Quickly Will This Prospect Move?", `<p class="kn-vel">${esc(r.velocity.verdict)}</p><ul class="kn-list vel">${r.velocity.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`) +
    knFold("Motivators", knDrv(r.motivators, "mot"), { peek: r.motivators.length + "" }) +
    knFold("Apprehensions", knDrv(r.apprehensions, "app"), { peek: r.apprehensions.length + "" });

  function knCard(pid) {
    const p = E.person(pid), k = KN[pid], kn = p.knomee, pr = PROFILE[pid] || {};
    const done = Math.max(0, Math.min(5, k.progress || 0));
    const advs = `<ol class="kn-adv">${ADVENTURES.map((a, i) => `<li class="${i < done ? "on" : i === done ? "at" : ""}">${a}</li>`).join("")}</ol>`;
    if (!k.kq) {
      return `<section class="kn-card" data-kncard="${pid}">${kmHead("Prospect")}<div class="kn-body">
        <div class="kn-q"><small>Knomee Quotient</small><div><b class="none">–</b><span>${done ? "Check-in " + done + "/5" : "Check-in not started"}</span></div></div>${done ? advs : ""}</div></section>`;
    }
    const tier = U.tier(k.kq), full = done >= 5;
    const ev = (kn.lifeEvents || [])[0];
    const fid = p.knomeeUrl ? `<a class="kn-open" href="${esc(p.knomeeUrl)}" target="_blank" rel="noopener">Open Financial ID ↗</a>` : `<span class="kn-open">Open Financial ID ↗</span>`;
    return `<section class="kn-card" data-kncard="${pid}">${kmHead("Prospect")}<div class="kn-body">
      <div class="kn-q t${tier}"><small>Knomee Quotient</small><div><b>${k.provisional ? "~" : ""}<span data-count="${k.kq}">${k.kq}</span></b><span>${P_TIER[tier]}</span></div></div>
      ${breakdown([["Intent", kn.intent], ["Clarity", kn.clarity], ["Receptivity", kn.receptivity]])}
      ${full ? "" : advs}
      ${full && pr.top ? knFold("Top Action", `<p>${esc(pr.top)}</p>`, { cls: "kn-top" }) : ""}
      ${highlights(full ? pr : { motivation: pr.motivation, worry: pr.worry })}
      ${goalList(kn.goals.slice(0, 2), pr.stages)}
      ${full && kn.readiness ? knReady(kn.readiness) : ""}
      ${ev ? knFold("Life Events", `<p class="kn-ev">${esc(ev.e)}</p>`, { peek: kn.lifeEvents.length + "" }) : ""}
      ${fid}
    </div></section>`;
  }

  /* The household view (after Knomee's Watson Family page): each member's
     check-in and score, one household Top Action, highlights side by side,
     shared goals with tags, and where they agree, differ and what is sensitive. */
  const face = (mood) => `<svg class="kn-face" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="${mood === "Neutral" ? "#ffd84d" : "#affc41"}"/><circle cx="8.6" cy="10" r="1.3" fill="#0f4a3a"/><circle cx="15.4" cy="10" r="1.3" fill="#0f4a3a"/>${mood === "Neutral" ? '<path d="M8 15.4h8" stroke="#0f4a3a" stroke-width="1.6" stroke-linecap="round"/>' : '<path d="M7.6 14.2c1.1 1.6 2.6 2.4 4.4 2.4s3.3-.8 4.4-2.4" fill="none" stroke="#0f4a3a" stroke-width="1.6" stroke-linecap="round"/>'}</svg>`;
  const av = (name) => `<span class="kn-av" title="${esc(name)}">${initials(name)}</span>`;
  const memHTML = (m) => `<div class="kn-mem" data-knmem="${esc(m.id)}">${av(m.name)}<div><b>${esc(m.name)}</b><small>${face(m.mood)}${esc(m.mood)} · ${m.kind === "KR" ? C_TIER(m.score) : esc(m.tier || "")}</small></div>${m.score ? `<span class="kn-kr"><b data-count="${m.score}">${m.score}</b><small>${m.kind}</small></span>` : ""}</div>`;
  function sfKnCard(r) {
    const h = r.kn;
    const mems = h.members.map(memHTML).concat((h.pending || []).map((m) => `<div class="kn-mem pending">${av(m.n)}<div><b>${esc(m.n)}</b><small>${esc(m.note)}</small></div></div>`)).join("");
    const hl = h.highlights.map(([t, rows]) => { const x = rows.filter(([, v]) => v).map(([n, v]) => `<div class="kn-who">${av(n)}<span>${esc(v)}</span></div>`).join(""); return x ? `<dt>${t}</dt><dd>${x}</dd>` : ""; }).join("");
    const goalRows = h.goals.slice(0, 4).map((g) => `<li><span class="kn-avs">${g.who.map(av).join("")}</span><span class="g">${g.tag ? `<em class="kn-tag ${g.tag.toLowerCase()}">${g.tag}</em>` : ""}${esc(g.t)}</span>${stageBars(g.stage || 2)}</li>`).join("");
    const list = (title, items, cls) => items && items.length ? `<div class="kn-sec"><h5>${title}</h5><ul class="kn-list ${cls}">${items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>` : "";
    const parts = [
      `<div class="kn-mems">${mems}</div>`,
      `<div class="kn-sec kn-top"><h5>Top Action</h5><p>${esc(h.top || "")}</p></div>`,
      hl ? `<div class="kn-sec"><h5>Key Highlights</h5><dl class="kn-hl">${hl}</dl></div>` : "",
      `<div class="kn-sec"><h5>Goals</h5><ul class="kn-goals">${goalRows}</ul></div>`,
      list("Similarities", h.similar, "sim"),
      list("Differences", h.differ, "dif"),
      h.sensitive ? `<div class="kn-sec"><h5>Sensitive Topics</h5><p class="kn-sens"><b>${esc(h.sensitive[0])}</b>${esc(h.sensitive[1])}</p></div>` : "",
      h.foot ? `<a class="kn-from" href="${esc(r.knomeeUrl || "#")}" target="_blank" rel="noopener">Open ${esc(h.foot)} ↗</a>` : `<p class="kn-from">From HubSpot: ${r.carried} notes, emails and meetings</p>`,
    ].filter(Boolean);
    return `<div class="sf-card sf-kn" style="--i:6" data-sfkn="${r.hh}">${kmHead("Household")}<div class="kn-body">${parts.map((x, i) => x.replace(/^<(\w+) class="/, `<$1 style="--i:${7 + i * 1.6}" class="`)).join("")}</div></div>`;
  }

  function open(pid) {
    const p = E.person(pid), c = p.crm, k = KN[pid], d = dealOf(pid);
    view.app = "hs"; view.page = "contact"; view.pid = pid;
    paint(`<div class="hs">${hsNav("Contacts")}
      <div class="hs-page"><div class="hs-rec">
        <aside class="hs-left">
          <button type="button" class="hs-back" data-hs="board">‹ Deals</button>
          <div class="hs-who"><div class="hs-av">${initials(p.name)}</div><h2>${esc(p.name)}</h2><p>${esc(p.occupation)}</p><a>${esc(mailOf(p.name))}</a></div>
          <div class="hs-acts">${[["Note", G.note], ["Email", G.mail], ["Call", G.call], ["Task", G.task], ["Meeting", G.meet]].map(([l, g]) => `<span><i>${g}</i>${l}</span>`).join("")}</div>
          <div class="hs-props"><h4>About this contact ${G.chev}</h4><dl>
            <dt>Lifecycle stage</dt><dd>${esc(c.lifecycle)}</dd>
            <dt>Lead source</dt><dd>${esc(c.source)}</dd>
            <dt>Contact owner</dt><dd>${esc(ADVISOR())}</dd>
            <dt>Knomee KQ</dt><dd data-kqprop="${pid}">${k.kq ? (k.provisional ? "~" : "") + k.kq : "–"}</dd>
            <dt>Est. investable</dt><dd>${dollars(c.investable)}</dd>
            ${p.phone ? `<dt>Mobile</dt><dd>${esc(p.phone)} <span class="hs-ok">OK to text</span></dd>` : ""}
            <dt>Household</dt><dd>${esc(p.householdNote || "–")}</dd>
          </dl></div>
        </aside>
        <main class="hs-mid">
          <div class="hs-tabs"><span class="on">Activity</span><span>Notes</span><span>Emails</span><span>Calls</span><span>Tasks</span><span>Meetings</span></div>
          <div class="hs-feed" data-feed="${pid}">${feedHTML(pid)}</div>
        </main>
        <aside class="hs-right">
          ${d ? `<section class="hs-sc"><header>Deals (1) ${G.chev}</header><div class="bd"><a data-hs="board">${esc(d.name)}</a><div>Amount: ${dollars(d.amount)}</div><div class="stg" data-dstage="${d.id}">${stagePips(d)}</div></div></section>` : ""}
          ${knCard(pid)}
        </aside>
      </div></div></div>`, "is-hs", `app.hubspot.com/contacts/record/0-1/${p.name.toLowerCase().replace(/ /g, "-")}`);
  }

  function addEvent(pid, ev) {
    ev = Object.assign({ t: new Date(now()) }, ev);
    FEED[pid].push(ev);
    const box = view.page === "contact" && view.pid === pid && app.querySelector(`[data-feed="${pid}"]`);
    if (box) {
      const m = fMonth(ev.t);
      const first = box.querySelector(".hs-month");
      const html = (first && first.textContent === m ? "" : `<div class="hs-month">${m}</div>`) + evHTML(ev, true);
      if (first && first.textContent === m) first.insertAdjacentHTML("afterend", html); else box.insertAdjacentHTML("afterbegin", html);
      box.closest(".hs-page").scrollTo({ top: 0, behavior: "smooth" });
    }
    return ev;
  }

  /* Knomee result arrives: the card, the KQ property and the board chip update */
  function setKQ(pid, kq, progress) {
    Object.assign(KN[pid], { kq, progress: progress || 5, provisional: (progress || 5) < 5 });
    E.person(pid).knomee.kq = kq;
    E.person(pid).knomee.progress = progress || 5;
    if (progress === 5 || !progress) { E.person(pid).knomee.provisional = false; E.person(pid).knomee.completedDaysAgo = 0; }
    app.querySelectorAll(`[data-kncard="${pid}"]`).forEach((el) => {
      el.outerHTML = knCard(pid);
      const fresh = app.querySelector(`[data-kncard="${pid}"]`);
      fresh.classList.add("updated");
      countUp(fresh.querySelector("[data-count]"));
    });
    app.querySelectorAll(`[data-kqprop="${pid}"]`).forEach((el) => { el.textContent = kq; flash(el); });
    const d = dealOf(pid);
    if (d) app.querySelectorAll(`[data-kqchip="${d.id}"]`).forEach((el) => { el.outerHTML = kqChip(d); const n = app.querySelector(`[data-kqchip="${d.id}"]`); flash(n); n.closest(".hs-card") && flash(n.closest(".hs-card")); });
  }

  const flash = (el) => { if (!el) return; el.classList.remove("upd"); void el.offsetWidth; el.classList.add("upd"); };
  function countUp(el) {
    if (!el) return;
    if (KA.fast) { el.textContent = el.dataset.count; return; }
    const to = +el.dataset.count, t0 = performance.now(), dur = 900;
    const step = (t) => { const x = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - x, 3))); if (x < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  /* ---------------- Email composer (inside HubSpot) ------------------ */
  function compose(pid, draft) {
    front();
    if (view.page !== "contact" || view.pid !== pid) open(pid);
    closeCompose(true);
    const p = E.person(pid);
    composeEl = document.createElement("div");
    composeEl.className = "hs-compose";
    composeEl.innerHTML = `<header><b>Email</b><span class="grow"></span><span class="x">${G.x}</span></header>
      <div class="cf"><span class="lb">To</span><span class="to">${esc(p.name)}<small>${esc(mailOf(p.name))}</small></span></div>
      <div class="cf"><span class="lb">Subject</span><span class="subj">${esc(draft.subject)}</span></div>
      <div class="kn-badge">${I("kmark", { size: 13 })} Drafted by Knomee</div>
      <div class="cbody" aria-live="off"></div>
      <footer><button type="button" class="hs-send" disabled>Send</button><span class="hs-btn sec">Templates</span><span class="grow"></span><span class="muted">Track opens</span></footer>`;
    app.querySelector(".hs").appendChild(composeEl);
    const body = composeEl.querySelector(".cbody"), send = composeEl.querySelector(".hs-send");
    const el = composeEl;
    /* While the story waits on this draft, ✕ minimizes it instead of discarding it */
    el.querySelector(".x").addEventListener("click", (e) => { e.stopPropagation(); if (send.classList.contains("cue")) el.classList.add("min"); else closeCompose(); });
    el.querySelector("header").addEventListener("click", () => el.classList.remove("min"));
    const text = draft.body;
    const typed = new Promise((res) => {
      if (KA.fast) { body.innerHTML = esc(text); send.disabled = false; return res(); }
      let i = 0;
      const tick = () => {
        if (composeEl !== el) return res();
        i = Math.min(text.length, i + 6 + Math.floor(Math.random() * 6));
        body.innerHTML = esc(text.slice(0, i)) + (i < text.length ? '<i class="caret"></i>' : "");
        body.scrollTop = body.scrollHeight;
        if (i < text.length) setTimeout(tick, 16); else { send.disabled = false; res(); }
      };
      setTimeout(tick, 350);
    });
    return { el: composeEl, send, typed };
  }
  function closeCompose(instant) {
    if (!composeEl) return;
    const el = composeEl; composeEl = null;
    if (instant) el.remove(); else { el.classList.add("out"); setTimeout(() => el.remove(), 260); }
  }

  /* ---------------- Salesforce -------------------------------------- */
  const sfNav = () => `<div class="sf-top"><span class="sf-logo">${G.sf}</span><span class="sf-search">${G.search} Search...</span><span class="grow"></span><span class="sf-ic">${G.bell}</span><span class="sf-me">AA</span></div>
    <div class="sf-appnav"><span class="sf-waffle">${G.waffle}</span><b>Wealth Management</b>${["Home", "Households", "Contacts", "Tasks", "Reports"].map((t) => `<span class="${t === "Households" ? "on" : ""}">${t}</span>`).join("")}</div>`;

  function sfList(highlight) {
    view.app = "sf"; view.page = "sf-list";
    paint(`<div class="sf">${sfNav()}<div class="sf-page">
      <div class="sf-card sf-lv"><div class="sf-lvh"><span class="sf-obj">${G.home}</span><div><small>Households</small><h1>Recently Viewed ${G.chev}</h1></div><span class="grow"></span><span class="sf-btn">New</span></div>
      <table class="sf-table"><thead><tr><th>Household name</th><th>Status</th><th>Total AUM</th><th>Client since</th><th>Advisor</th></tr></thead>
      <tbody>${SF.list.map((h) => `<tr class="${h.id === highlight ? "new" : ""}" data-sfopen="${h.id}"><td><a>${esc(h.name)}</a></td><td><span class="sf-pill ${h.status === "Onboarding" ? "onb" : ""}">${esc(h.status)}</span></td><td>${dollars(h.aum)}</td><td>${esc(h.since)}</td><td>${esc(h.owner)}</td></tr>`).join("")}</tbody></table></div>
    </div></div>`, "is-sf", "acme.lightning.force.com/lightning/o/Household/list");
  }

  const sfAct = (a, isNew) => `<li class="${isNew ? "new" : ""}"><span class="sf-aic">${a.kind === "text" || a.kind === "textin" ? G.sms : a.kind === "knomee" ? KNIC : a.kind === "meet" ? G.meet : G.mail}</span><span><b>${esc(a.title)}</b>${a.body ? `<small>${esc(a.body)}</small>` : ""}</span><time>${esc(a.d)}</time></li>`;
  function sfRecHTML(r) {
    const field = (l, v, i) => `<div class="sf-f" style="--i:${i}"><span>${l}</span><b class="sf-v">${v}</b></div>`;
    const pill = r.status === "Onboarding" ? '<span class="sf-pill onb">Onboarding</span>' : '<span class="sf-pill">Active</span>';
    return `<div class="sf">${sfNav()}<div class="sf-page">
      <div class="sf-card sf-hl"><div class="sf-hlh"><span class="sf-obj">${G.home}</span><div><small>Household</small><h1>${esc(r.name)}</h1></div><span class="grow"></span><span class="sf-btn">Follow</span><span class="sf-btn">Edit</span></div>
        <div class="sf-hlf">${field("Primary member", esc(r.members[0].n), 0)}${field(r.status === "Onboarding" ? "Total AUM (incoming)" : "Total AUM", dollars(r.aum), 1)}${field("Status", pill, 2)}${field("Advisor", esc(ADVISOR()), 3)}</div></div>
      <div class="sf-grid">
        <div class="sf-card sf-main">
          <div class="sf-tabs"><span class="on">Details</span><span>Related</span><span>Activity</span></div>
          <div class="sf-fields">${r.fields.map(([l, v], i) => field(esc(l), esc(v), 4 + i)).join("")}</div>
          <h3 class="sf-rl">Members (${r.members.length})</h3>
          <div class="sf-members">${r.members.map((m, i) => `<div class="sf-mem" style="--i:${10 + i}" data-sfmem="${esc(m.id || "")}"><span class="sf-av">${initials(m.n)}</span><div><b>${esc(m.n)}</b><small>${memLine(m)}</small></div></div>`).join("")}</div>
          <h3 class="sf-rl">Open tasks (${r.tasks.length})</h3>
          <ul class="sf-tasks">${r.tasks.map((t, i) => `<li style="--i:${12 + i}"><span class="cb"></span><span>${esc(t.t)}</span><small>${esc(t.from)}</small></li>`).join("")}</ul>
          <h3 class="sf-rl">Activity</h3>
          <ul class="sf-acts" data-sfacts="${r.hh}">${r.acts.map((a) => sfAct(a)).join("")}</ul>
        </div>
        ${sfKnCard(r)}
      </div>
    </div></div>`;
  }
  const memLine = (m) => esc(m.r) + (m.kr ? " · KR " + m.kr + (m.last ? " · last check-in " + esc(m.last) : "") : m.kq ? " · KQ " + m.kq : " · " + esc(m.note || "Not on Knomee yet"));

  function sfOpen(hh, filling) {
    const r = SF.rec[hh];
    view.app = "sf"; view.page = "sf-rec"; view.hh = hh;
    paint(sfRecHTML(r), "is-sf" + (filling ? " filling" : ""), "acme.lightning.force.com/lightning/r/Household/" + hh + "/view");
    if (filling && !KA.fast) { const g = KA.gen; setTimeout(() => g === KA.gen && app.querySelectorAll(".sf-kn [data-count]").forEach(countUp), 1500); }
  }

  /* Salesforce activity the agent logs (texts, emails, check-ins) */
  function sfLog(hh, a) {
    const r = SF.rec[hh];
    a = Object.assign({ d: fShort(now()) + ", " + fTime(now()) }, a);
    r.acts.unshift(a);
    const box = view.page === "sf-rec" && view.hh === hh && app.querySelector(`[data-sfacts="${hh}"]`);
    if (box) { box.insertAdjacentHTML("afterbegin", sfAct(a, true)); box.firstElementChild.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
  }

  /* A member checks in: mood and score change on the household card */
  function setMember(hh, id, patch) {
    const r = SF.rec[hh], km = r.kn.members.find((m) => m.id === id), mm = r.members.find((m) => m.id === id);
    if (patch.kr) { km.score = patch.kr; mm.kr = patch.kr; }
    if (patch.mood) km.mood = mm.mood = patch.mood;
    if (patch.last) mm.last = patch.last;
    if (view.page !== "sf-rec" || view.hh !== hh) return;
    const el = app.querySelector(`[data-knmem="${id}"]`);
    if (el) { el.outerHTML = memHTML(km); const n = app.querySelector(`[data-knmem="${id}"]`); flash(n); countUp(n.querySelector("[data-count]")); }
    const sm = app.querySelector(`[data-sfmem="${id}"] small`);
    if (sm) { sm.innerHTML = memLine(mm); flash(sm.closest(".sf-mem")); }
  }

  /* A won deal set up quietly (handoff on its own) */
  function sfAdd(hh, name, amount) {
    if (SF.list.some((h) => h.id === hh)) return;
    SF.list.unshift({ id: hh, name, status: "Onboarding", aum: amount, since: fShort(now()) + ", 2026", owner: ADVISOR() });
  }

  /* The agent sets up a household from Knomee + HubSpot. Returns when the record has filled. */
  function sfCreate(hh, extraTasks) {
    const m = E.members(hh), lead = m.reduce((a, b) => ((b.knomee.kq || 0) > (a.knomee.kq || 0) ? b : a)), d = deals.find((x) => E.person(x.pid).household === hh);
    const members = m.map((p, i) => ({ id: p.id, n: p.name, r: i ? "Spouse" : "Primary", kq: p.knomee.kq }));
    if (lead.partner) members.push({ id: "", n: lead.partner.name, r: "Spouse", note: lead.partner.note });
    const carried = m.reduce((s, p) => s + FEED[p.id].filter((e) => e.kind !== "created").length, 0);
    const tasks = (extraTasks || []).concat([{ t: "Open accounts and send e-sign package", from: "Firm checklist" }, { t: "Welcome call", from: "Firm checklist" }]);
    const days = Math.round((now() - d.created) / DAY), pr = PROFILE[lead.id] || {};
    SF.rec[hh] = {
      hh, name: lead.name.split(" ").slice(-1)[0] + " Household", aum: d.amount, status: "Onboarding", carried, tasks, members,
      knomeeUrl: lead.knomeeUrl,
      fields: [["Household name", lead.name.split(" ").slice(-1)[0] + " Household"], ["Client since", fDate(now())], ["Source", lead.crm.source], ["Converted from", "HubSpot deal · " + d.name], ["Days to close", days + " days"], ["Review cadence", "Quarterly"]],
      acts: [{ d: fShort(now()), title: "Household created from HubSpot", body: carried + " notes, emails and meetings carried over", kind: "knomee" }],
      kn: {
        members: m.map((p) => ({ id: p.id, name: p.name, mood: "Great", score: p.knomee.kq, kind: "KQ", tier: "New client" })),
        pending: lead.partner ? [{ n: lead.partner.name, note: "Invite to his own check-in" }] : [],
        top: pr.clientTop || pr.top,
        highlights: [["Core Values", "values"], ["Joy &amp; Motivation", "motivation"], ["Biggest Concern", "worry"]].map(([t, k]) => [t, m.map((p) => [p.name, (PROFILE[p.id] || {})[k]])]),
        goals: lead.knomee.goals.map((g, i) => ({ t: g.t, who: [lead.name], stage: (pr.stages || [])[i] || 2 })),
        sensitive: pr.sensitive,
      },
    };
    SF.list.unshift({ id: hh, name: SF.rec[hh].name, status: "Onboarding", aum: d.amount, since: fShort(now()) + ", 2026", owner: ADVISOR() });
    return new Promise((res) => {
      sfList(hh);
      if (KA.fast) { sfOpen(hh, true); return res(); }
      const g = KA.gen;
      setTimeout(() => {
        if (g !== KA.gen) return;
        sfOpen(hh, true);
        setTimeout(res, 2600);
      }, 1100);
    });
  }

  /* Back: the CRM as it was when the story started */
  function reset() {
    closeCompose(true);
    seed();
    for (const k in knOpen) delete knOpen[k];
    Object.assign(view, { app: "hs", page: "board", pid: null, hh: null, web: null });
    board();
  }

  const meet = (id) => { const d = deal(id); if (d) d.met++; };

  KA.crm = {
    reset, meet, webOpen, front, emailCard, mailOf, mount, board, open, addEvent, setKQ, moveDeal, compose, closeCompose, sfList, sfOpen, sfCreate, sfLog, sfAdd, setMember, stats,
    deal, dealOf, view, KN, G, fTime, fShort, dollars,
    hasEvent: (pid, kind) => FEED[pid].some((e) => e.kind === kind),
    profile: (pid) => PROFILE[pid] || {},
    flipPending: () => view.page === "board" && flip(deals.filter((d) => d.shown !== d.stage)),
  };
})();

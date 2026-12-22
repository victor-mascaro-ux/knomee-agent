/* ------------------------------------------------------------------
   The advisor's work chat, simulated: Microsoft Teams or Slack, with the
   Knomee app in it. Messages, the agent's live work trace, a real
   composer (scripted answers for now) and the app's Settings tab.
   ------------------------------------------------------------------ */
window.KA = window.KA || {};

(function () {
  const U = KA.ui, esc = U.esc, I = KA.icon;
  const SKI = {
    back: "M15 18l-6-6 6-6", fwd: "M9 18l6-6-6-6", hist: "M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 7v5l3 2",
    search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.35-4.35", help: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01",
    home: "M3 10l9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", dms: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
    bell: "M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0", files: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6",
    cal: "M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM16 2v4M8 2v4M3 10h18", teams: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
    apps: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z", hash: "M4 9h16M4 15h16M10 3 8 21M16 3l-2 18", down: "M6 9l6 6 6-6",
    compose: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z", plus: "M12 5v14M5 12h14", send: "M22 2 11 13M22 2l-7 20-4-9-9-4z",
    at: "M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", smile: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01",
    clip: "M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48",
    up: "M7 10v12M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z",
    dn: "M17 14V2M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z",
    check: "M20 6 9 17l-5-5", chev: "M6 9l6 6 6-6",
  };
  const ski = (k, cls) => `<svg class="i${cls ? " " + cls : ""}" viewBox="0 0 24 24" aria-hidden="true"><path d="${SKI[k]}"/></svg>`;

  const ms = () => KA.state.platform === "ms";
  let root, msgs, lastDay = "", pane = "msgs";
  const fTime = (d) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const fDay = (d) => d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  /* ---------------- Frame ------------------------------------------- */
  function frame() {
    const T = ms();
    const nav = T
      ? [["bell", "Activity"], ["dms", "Chat", true], ["teams", "Teams"], ["cal", "Calendar"], ["apps", "Apps"]]
      : [["home", "Home"], ["dms", "DMs", true], ["bell", "Activity"], ["files", "Files"]];
    const side = T
      ? `<div class="sk-side-h"><b>Chat ${ski("down")}</b>${ski("compose")}</div>
         <div class="sk-list"><span class="sk-sec-h">Pinned</span>
           <div class="sk-it on">${kav()}<span>Knomee</span></div>
           <span class="sk-sec-h">Recent</span>
           <div class="sk-it"><span class="pav" style="--c:#c4314b">JR</span><span>Jordan Reyes (Ops)</span></div>
           <div class="sk-it"><span class="pav" style="--c:#0f6cbd">SP</span><span>Sam Patel (Onboarding)</span></div>
           <div class="sk-it"><span class="pav" style="--c:#8764b8">AA</span><span>Acme Advisors · Wealth team</span></div></div>`
      : `<div class="sk-side-h"><b>Acme Advisors ${ski("down")}</b>${ski("compose")}</div>
         <div class="sk-find">${ski("search")}<span>Find</span></div>
         <div class="sk-list"><span class="sk-sec-h">Channels</span>
           <div class="sk-it ch">${ski("hash")}<span>advisors</span></div>
           <div class="sk-it ch">${ski("hash")}<span>onboarding</span></div>
           <div class="sk-it ch">${ski("hash")}<span>general</span></div>
           <span class="sk-sec-h">Apps</span>
           <div class="sk-it on">${kav()}<span>Knomee</span></div>
           <span class="sk-sec-h">Direct messages</span>
           <div class="sk-it"><span class="pav" style="--c:#2bac76">JR</span><span>Jordan Reyes</span></div>
           <div class="sk-it"><span class="pav" style="--c:#e8912d">SP</span><span>Sam Patel</span></div></div>`;
    return `<div class="sk${T ? " teams" : ""}">
      <div class="sk-top">
        <div class="sk-top-l"><span class="mail-dots"><i></i><i></i><i data-max="chat" title="Maximize"></i></span><span class="sp"></span>${T ? "" : ski("back") + ski("fwd") + ski("hist")}</div>
        <div class="sk-search">${ski("search")}<span>Search${T ? "" : " Acme Advisors"}</span></div>
        <div class="sk-top-r">${ski("help")}</div>
      </div>
      <div class="sk-body">
        <div class="sk-rail">${T ? "" : `<div class="sk-ws letter">A</div>`}</div>
        <div class="sk-win">
          <div class="sk-nav">${nav.map(([k, l, on]) => `<div class="n${on ? " on" : ""}"><span class="t">${ski(k)}</span>${l}</div>`).join("")}<span class="grow"></span><div class="sk-me">AA</div></div>
          <div class="sk-side">${side}</div>
          <div class="sk-main">
            <div class="sk-mh"><h2>${kav()}Knomee${T ? "" : '<span class="app">APP</span>'}</h2></div>
            <div class="sk-tabs" role="tablist">
              <button type="button" role="tab" data-pane="msgs" aria-selected="true">${T ? "Chat" : "Messages"}</button>
              <button type="button" role="tab" data-pane="set" aria-selected="false">Settings</button>
            </div>
            <div class="sk-pane sk-msgs" data-p="msgs" role="log" aria-live="polite"></div>
            <div class="sk-pane" data-p="set" hidden></div>
            <div class="sk-foot">
              <div class="sk-suggest"></div>
              <div class="sk-comp"><form>${ski("plus", "plus")}<input aria-label="Message Knomee" placeholder="Message Knomee" autocomplete="off"><button class="sendb" type="submit" aria-label="Send">${ski("send")}</button></form></div>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  }
  const kav = () => `<span class="kav">${I("kmark", { size: 14 })}</span>`;

  function mount(el) {
    root = el;
    root.innerHTML = `<div class="win-body">${frame()}</div>`;
    const slot = root.querySelector('[data-p="msgs"]');
    // Keep the conversation (and any button waiting for a click) when the theme changes
    if (msgs) { slot.replaceWith(msgs); msgs.querySelectorAll(".sk-m").forEach((m) => (m.style.animation = "none")); }
    else { msgs = slot; msgs.addEventListener("click", onAct); }
    msgs.scrollTop = msgs.scrollHeight;
    root.querySelectorAll("[data-pane]").forEach((b) => b.addEventListener("click", () => show(b.dataset.pane)));
    const form = root.querySelector(".sk-comp form"), input = form.querySelector("input");
    form.addEventListener("submit", (e) => { e.preventDefault(); const v = input.value.trim(); if (v) { input.value = ""; ask(v); } });
    root.querySelector(".sk-suggest").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) ask(b.textContent); });
    suggest(KA.work._sugg || []);
    show(pane);
  }

  function show(p) {
    pane = p;
    root.querySelectorAll("[data-pane]").forEach((b) => b.setAttribute("aria-selected", b.dataset.pane === p));
    root.querySelectorAll("[data-p]").forEach((x) => (x.hidden = x.dataset.p !== p));
    root.querySelector(".sk-foot").hidden = p !== "msgs";
    if (p === "set") renderSettings();
  }

  /* ---------------- Messages ---------------------------------------- */
  function dayDivider() {
    const d = fDay(KA.state.now);
    if (d === lastDay) return;
    lastDay = d;
    msgs.insertAdjacentHTML("beforeend", `<div class="sk-div"><span>${esc(d)}</span></div>`);
  }

  function bubble(who, html) {
    const me = who === "me";
    const el = document.createElement("div");
    el.className = "sk-m" + (me ? " me" : "");
    el.innerHTML = `<div class="sk-av${me ? "" : " bot"}">${me ? "AA" : I("kmark", { size: 22 })}</div>
      <div class="body"><div class="sk-meta"><b>${me ? "Alex Advisor" : "Knomee"}</b>${me || ms() ? "" : '<span class="app">APP</span>'}<time>${fTime(KA.state.now)}</time></div>${html}</div>`;
    return el;
  }

  function scroll() { msgs.scrollTo({ top: msgs.scrollHeight, behavior: "smooth" }); }

  /* The agent posts: a short live trace of what it reads, then the message */
  function agent(html, opt = {}) {
    show("msgs");
    dayDivider();
    const src = opt.reads || [];
    const el = bubble("agent", src.length ? `<div class="work running"><span class="spin-dot"></span><span class="wt">Reading ${U.SRC[src[0]]}</span></div><div class="msg-body" hidden></div>` : `<div class="msg-body"></div>`);
    msgs.appendChild(el);
    scroll();
    const body = el.querySelector(".msg-body");
    const done = new Promise((res) => {
      const finish = () => {
        const w = el.querySelector(".work");
        if (w) w.outerHTML = `<div class="work">${src.map((s) => U.chip(s)).join("")}</div>`;
        body.hidden = false;
        body.innerHTML = html + (opt.rate ? rateHTML(opt.rate) : "");
        scroll();
        res(el);
      };
      if (!src.length || KA.fast) return finish();
      let i = 0;
      const step = () => {
        i++;
        if (i >= src.length) return setTimeout(finish, 380);
        const wt = el.querySelector(".wt");
        if (wt) wt.textContent = "Reading " + U.SRC[src[i]];
        setTimeout(step, 420);
      };
      setTimeout(step, 520);
    });
    return done;
  }

  function me(text) {
    show("msgs");
    dayDivider();
    msgs.appendChild(bubble("me", `<p>${esc(text)}</p>`));
    scroll();
  }

  /* Append a line to an existing agent message (a follow-up in place) */
  function addTo(el, html) {
    const b = el.querySelector(".msg-body");
    b.insertAdjacentHTML("beforeend", html);
    scroll();
  }

  /* Thumbs on agent messages: each one is a feedback row */
  const rateHTML = (id) => `<div class="rate" data-rate="${esc(id)}"><button type="button" aria-pressed="false" data-v="up" aria-label="Helpful">${ski("up")}</button><button type="button" aria-pressed="false" data-v="down" aria-label="Not helpful">${ski("dn")}</button></div>`;

  function onAct(e) {
    const r = e.target.closest(".rate button");
    if (r) {
      const box = r.closest(".rate"), was = r.getAttribute("aria-pressed") === "true";
      box.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", "false"));
      r.setAttribute("aria-pressed", String(!was));
      if (!was) KA.fb.send("verdict", { verdict: r.dataset.v === "up" ? "Helpful" : "Not helpful", item: box.dataset.rate });
      return;
    }
    const b = e.target.closest("button[data-act]");
    if (!b || b.disabled) return;
    const { act, arg } = b.dataset;
    if (act === "open") KA.crm.open(arg);
    else if (act === "board") KA.crm.board();
    else if (act === "ask") ask(arg);
    else if (act === "sf") KA.crm.sfOpen(arg);
    else if (act === "draft") KA.crm.compose(arg, KA.drafts.build(arg));
  }

  /* Mark a story button as done (and lock its siblings) */
  function done(btn, label) {
    if (!btn) return;
    const row = btn.closest(".sk-btns");
    row && row.querySelectorAll("button").forEach((b) => { if (b !== btn && b.dataset.act === "story") b.disabled = true; });
    btn.classList.add("done"); btn.disabled = true;
    btn.innerHTML = ski("check") + esc(label || btn.textContent);
  }

  /* ---------------- Free text: ask the agent ------------------------ */
  function ask(text) {
    me(text);
    let res;
    try { res = KA.chat.answer(text); } catch (e) { res = { id: "error", html: "<p>Sorry, I couldn't do that one.</p>" }; }
    KA.fb.send("question", { question: text, answered: res.id === "unanswered" ? "no" : "yes", intent: res.id });
    agent(res.html, { reads: res.id === "unanswered" ? [] : ["knomee", "hubspot"], rate: "answer:" + res.id });
  }

  function suggest(list) {
    KA.work._sugg = list;
    const box = root && root.querySelector(".sk-suggest");
    if (box) box.innerHTML = list.map((q) => `<button type="button">${esc(q)}</button>`).join("");
  }

  /* Desktop notification from Teams / Slack */
  function notify(title, text) {
    const box = document.querySelector(".notifs");
    if (!box || KA.fast) return;
    const n = document.createElement("button");
    n.type = "button"; n.className = "notif";
    n.innerHTML = `<div class="notif-hd"><span class="ws">${ms() ? `<b class="tm">T</b>` : `<b class="sl">#</b>`}</span>${ms() ? "Microsoft Teams" : "Slack"}<span class="x">···</span></div>
      <div class="notif-bd"><span class="notif-av">${I("kmark", { size: 26 })}</span><span><b>${esc(title)}</b><span>${esc(text)}</span></span></div>`;
    n.addEventListener("click", () => { n.remove(); show("msgs"); scroll(); });
    box.appendChild(n);
    setTimeout(() => { n.classList.add("leaving"); setTimeout(() => n.remove(), 300); }, 5200);
  }

  /* ---------------- Settings tab ------------------------------------ */
  const PRIO = [
    ["ready", "Who's ready to call"], ["checkin", "Check-ins before meetings"], ["follow", "Follow-ups after meetings"], ["household", "Household reviews"],
    ["cold", "Leads gone quiet"], ["convert", "Meetings to sign"], ["handoff", "New clients in Salesforce"],
  ];
  function renderSettings() {
    const s = KA.state.settings, box = root.querySelector('[data-p="set"]');
    const order = s.priorities.filter((id) => PRIO.some(([p]) => p === id));
    const seg = (key, opts) => `<div class="ag-seg" data-seg="${key}">${opts.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${s[key] === v}">${l}</button>`).join("")}</div>`;
    box.innerHTML = `<div class="ag-set">
      <div class="ag-row"><div><b>Flag first</b></div><span></span>
        <ol class="ag-prio">${order.map((id, i) => `<li class="${s.off.includes(id) ? "off" : ""}"><span class="n">${i + 1}</span><span>${esc(PRIO.find(([p]) => p === id)[1])}</span>
          <span class="mv"><button type="button" data-mv="-1" data-id="${id}" ${i ? "" : "disabled"} aria-label="Move up">${I("chevronUp", { size: 12 })}</button><button type="button" data-mv="1" data-id="${id}" ${i < order.length - 1 ? "" : "disabled"} aria-label="Move down">${I("chevronDown", { size: 12 })}</button></span>
          <label class="switch"><input type="checkbox" data-on="${id}" ${s.off.includes(id) ? "" : "checked"} aria-label="${esc(PRIO.find(([p]) => p === id)[1])}"><span></span></label></li>`).join("")}</ol></div>
      <div class="ag-row"><div><b>Ready to call at</b><small>Knomee Quotient</small></div><div><input type="range" min="50" max="95" step="1" value="${s.threshold}" data-th aria-label="Ready at KQ"> <output>${s.threshold}</output></div></div>
      <div class="ag-row"><div><b>Real-time alerts</b></div><label class="switch"><input type="checkbox" data-rt ${s.realtime ? "checked" : ""} aria-label="Real-time alerts"><span></span></label></div>
      <div class="ag-row"><div><b>Check-in invites</b></div>${seg("invite", [["text", "By text"], ["email", "By email"]])}</div>
      <div class="ag-row"><div><b>Meeting notes from Jump to HubSpot</b></div>${seg("writeBack", [["ask", "I approve first"], ["auto", "Save without asking"]])}</div>
      <div class="ag-row"><div><b>New clients in Salesforce</b></div>${seg("handoff", [["ask", "I approve first"], ["auto", "Set up without asking"]])}</div>
    </div>`;
    const save = (what) => { KA.fb.send("settings", { change: what, threshold: s.threshold, realtime: s.realtime, writeBack: s.writeBack, handoff: s.handoff, delivery: s.invite, priorities: s.priorities.filter((x) => !s.off.includes(x)).join(" > ") }); KA.toast("Saved"); };
    box.querySelectorAll("[data-mv]").forEach((b) => b.addEventListener("click", () => {
      const id = b.dataset.id, i = s.priorities.indexOf(id), j = i + +b.dataset.mv;
      const ord = s.priorities.filter((x) => PRIO.some(([p]) => p === x));
      const a = ord.indexOf(id), c = a + +b.dataset.mv;
      if (c < 0 || c >= ord.length) return;
      [ord[a], ord[c]] = [ord[c], ord[a]];
      s.priorities = ord.concat(s.priorities.filter((x) => !ord.includes(x)));
      void i; void j;
      renderSettings(); save("priority order");
    }));
    box.querySelectorAll("[data-on]").forEach((c) => c.addEventListener("change", () => { const id = c.dataset.on; s.off = c.checked ? s.off.filter((x) => x !== id) : [...s.off, id]; renderSettings(); save("priority on/off"); }));
    const th = box.querySelector("[data-th]");
    th.addEventListener("input", () => { s.threshold = +th.value; th.nextElementSibling.textContent = th.value; });
    th.addEventListener("change", () => save("threshold"));
    box.querySelector("[data-rt]").addEventListener("change", (e) => { s.realtime = e.target.checked; save("real-time"); });
    box.querySelectorAll("[data-seg] button").forEach((b) => b.addEventListener("click", () => { s[b.parentElement.dataset.seg] = b.dataset.v; renderSettings(); save(b.parentElement.dataset.seg); }));
  }

  /* Back: an empty conversation, as when the story started */
  function reset() {
    if (msgs) msgs.innerHTML = "";
    lastDay = "";
    const n = document.querySelector(".notifs");
    if (n) n.innerHTML = "";
    if (root) show("msgs");
  }

  KA.work = { reset, mount, agent, me, addTo, ask, suggest, notify, done, show, ski, rerender: () => root && mount(root), settings: () => pane === "set" && renderSettings() };
})();

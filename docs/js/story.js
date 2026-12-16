/* ------------------------------------------------------------------
   The story: two weeks of an advisor's work, played forward on a clock.
   Nothing explains itself. The product does the work in the advisor's
   CRM and chat, and the CRM's own numbers show the result.

   Controls (menu bar): restart, autoplay, next and a one-line status
   (hover it for the next step); Teams/Slack, comment, feedback.
   Keyboard: → next, Space autoplay, C comment, ? next step.
   ------------------------------------------------------------------ */
window.KA = window.KA || {};

(function () {
  const W = KA.work, C = KA.crm, U = KA.ui, E = KA.engine, esc = U.esc, I = KA.icon, LS = KA.fb.LS;
  const $ = (s) => document.querySelector(s);

  const S = (KA.state = {
    platform: LS.get("ka_platform", "ms"),
    settings: Object.assign({}, KA.DEFAULT_SETTINGS, { threshold: 70, writeBack: "ask", handoff: "ask", priorities: ["ready", "convert", "household", "cold", "meeting", "activation", "handoff"], off: [] }),
    now: new Date(2026, 10, 30, 7, 18),
    auto: false, // never autoplay on load: Space or ▶ turns it on
    moment: "start",
    count: { drafts: 0, logged: 0, households: 0, briefs: 0 },
  });
  const at = (m, d, h, min) => new Date(2026, m, d, h, min);

  /* ---------------- Shell helpers ----------------------------------- */
  KA.toast = (text) => {
    const t = $("#toast");
    t.textContent = text; t.classList.add("show");
    clearTimeout(KA.toast._t); KA.toast._t = setTimeout(() => t.classList.remove("show"), 2200);
  };
  KA.modal = (html, after) => {
    const back = $("#modal-back"), box = back.querySelector(".modal");
    box.innerHTML = html; back.classList.add("open");
    box.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", KA.closeModal));
    after && after(box);
  };
  KA.closeModal = () => $("#modal-back").classList.remove("open");

  const clock = () => {
    const d = S.now;
    $("#clock .t").innerHTML = '<span class="d">' + d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) + ' · </span>' + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  };

  const SKIP = "Time skips ahead.";
  /* Time-lapse to the next moment */
  function lapse(to, ms) {
    const from = S.now.getTime(), end = to.getTime();
    ms = ms || Math.min(2600, 900 + ((end - from) / 36e5) * 22);
    $("#clock").classList.add("ff"); $(".os").classList.add("lapse");
    S.lapsing = true; guide.refresh();
    return new Promise((res) => {
      const t0 = performance.now();
      const f = (t) => {
        const x = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - x, 3);
        S.now = new Date(Math.floor((from + (end - from) * e) / 6e4) * 6e4);
        clock();
        if (x < 1) requestAnimationFrame(f);
        else { S.now = new Date(end); clock(); $("#clock").classList.remove("ff"); $(".os").classList.remove("lapse"); S.lapsing = false; if (S.nowOver === SKIP) S.nowOver = null; guide.refresh(); res(); }
      };
      requestAnimationFrame(f);
    });
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const live = (which) => {
    const w = $(`.win[data-app="${which}"]`);
    w.classList.remove("live"); void w.offsetWidth; w.classList.add("live");
  };

  /* ---------------- Waiting for the presenter ----------------------- */
  let pend = null;
  const nextBtn = () => $("#btn-next");
  function schedule() {
    if (!pend) return;
    clearTimeout(pend.timer);
    if (S.auto) pend.timer = setTimeout(() => pend && pend.fire(), pend.delay);
  }
  /* Resolve when `el` (or any button in `scope`) is clicked; Next/autoplay clicks `el` */
  function arm(el, delay, opt = {}) {
    return new Promise((res) => {
      const scope = opt.scope || el;
      el.classList.add("cue");
      const onClick = (e) => {
        const b = opt.scope ? e.target.closest("button") : el;
        if (!b || (opt.scope && !scope.contains(b)) || b.disabled) return;
        cleanup(); res(b);
      };
      const cleanup = () => { el.classList.remove("cue"); scope.removeEventListener("click", onClick); if (pend) clearTimeout(pend.timer); pend = null; nextBtn().classList.remove("ready"); guide.refresh(); };
      scope.addEventListener("click", onClick);
      pend = {
        delay, el, hint: opt.hint || (opt.scope ? "Pick one" : ""),
        fire: async () => {
          if (!pend) return;
          clearTimeout(pend.timer);
          const p = pend; pend = null;
          if (opt.before) await opt.before();
          el.classList.add("pressing");
          void p;
          setTimeout(() => { el.classList.remove("pressing"); el.click(); }, 260);
        },
      };
      nextBtn().classList.add("ready");
      schedule(); guide.refresh();
    });
  }
  /* Resolve after a reading pause (autoplay) or on Next. `now` says what just happened. */
  function hold(delay, now) {
    if (now) S.nowOver = now;
    return new Promise((res) => {
      pend = { delay, hold: true, fire: () => { clearTimeout(pend && pend.timer); pend = null; nextBtn().classList.remove("ready"); guide.refresh(); res(); } };
      nextBtn().classList.add("ready");
      schedule(); guide.refresh();
    });
  }

  /* ---------------- Agent message helpers -------------------------- */
  const btns = (list) => `<div class="sk-btns">${list.map((b) => `<button type="button" class="${b.pri ? "pri" : ""}" data-act="${b.act || "story"}" data-arg="${esc(b.arg || "")}" data-k="${esc(b.k || "")}">${esc(b.label)}</button>`).join("")}</div>`;
  const facts = (rows) => `<dl class="facts">${rows.map(([t, d]) => `<dt>${esc(t)}</dt><dd>${d}</dd>`).join("")}</dl>`;
  const card = (title, inner) => `<div class="sk-att"><div>${title ? `<h4>${title}</h4>` : ""}${inner}</div></div>`;
  const say = (html, o) => { live("chat"); return W.agent(html, o); };
  const q = (s) => `“${esc(s)}”`;

  async function draftAndSend(pid, btn, label) {
    W.done(btn, label || "Drafted");
    live("crm");
    const draft = KA.drafts.build(pid);
    const c = C.compose(pid, draft);
    await c.typed;
    await arm(c.send, 2600);
    C.closeCompose();
    C.addEvent(pid, { kind: "email", title: "Email sent", subject: draft.subject, body: draft.body.split("\n").filter(Boolean)[1].slice(0, 140) + "…", by: "Alex Advisor" });
    S.count.drafts++;
    return draft;
  }

  /* ---------------- The beats --------------------------------------- */
  const BEATS = [
    {
      id: "setup", name: "Setup", now: "You're Alex, an advisor, setting up Knomee.", instant: true,
      async run() {
        await lapse(at(10, 30, 7, 25), 700);
        await say(`<p>Good morning, Alex. I'm set up for Acme Advisors.</p>
          <div class="conn">${["knomee", "hubspot", "salesforce", "calendar"].map((s, i) => `<span class="src ${s}" style="--i:${i}">${esc(U.SRC[s])}<svg class="ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></span>`).join("")}</div>`);
        await sleep(1700);
        const picks = [["ready", "Who's ready to call"], ["convert", "Time to convert"], ["household", "Household comparison"], ["cold", "Going cold"], ["meeting", "Meeting prep"]];
        const m = await say(`<p>What should I flag first?</p><div class="pick-row">${picks.map(([id, l]) => `<button type="button" class="pick" data-pick="${id}" aria-pressed="false"><span class="no"></span>${esc(l)}</button>`).join("")}</div>${btns([{ k: "save", label: "Save", pri: true }])}`);
        const order = [];
        const paint = () => m.querySelectorAll("[data-pick]").forEach((b) => { const i = order.indexOf(b.dataset.pick); b.setAttribute("aria-pressed", i >= 0); b.querySelector(".no").textContent = i >= 0 ? i + 1 : ""; });
        m.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => {
          const id = b.dataset.pick, i = order.indexOf(id);
          if (i >= 0) order.splice(i, 1); else if (order.length < 3) order.push(id);
          paint();
        }));
        const save = m.querySelector('[data-k="save"]');
        await arm(save, 4200, {
          hint: "Pick 3, then Save",
          before: async () => {
            if (order.length) return;
            for (const id of ["ready", "household", "convert"]) { m.querySelector(`[data-pick="${id}"]`).click(); await sleep(380); }
          },
        });
        if (!order.length) order.push("ready", "convert", "household");
        S.settings.priorities = order.concat(S.settings.priorities.filter((x) => !order.includes(x)));
        m.querySelectorAll("[data-pick]").forEach((b) => (b.disabled = true));
        W.done(save, "Saved");
        KA.fb.send("settings", { change: "setup: flag first", priorities: order.join(" > ") });
        W.settings();
        await sleep(600);
        const m2 = await say(`<p>When I log to HubSpot:</p>${btns([{ k: "auto", label: "Just do it" }, { k: "ask", label: "Ask me first", pri: true }])}`);
        const ask = m2.querySelector('[data-k="ask"]');
        const b = await arm(ask, 3600, { scope: m2.querySelector(".sk-btns") });
        S.settings.writeBack = b.dataset.k;
        W.done(b, b.textContent);
        KA.fb.send("settings", { change: "setup: write-back", writeBack: b.dataset.k });
        W.settings();
      },
    },
    {
      id: "marcus-ready", name: "Marcus finishes Knomee", now: "Marcus just finished Knomee.",
      async run() {
        await sleep(500);
        await lapse(at(10, 30, 8, 55));
        live("crm");
        C.setKQ("marcus", 91, 5);
        C.addEvent("marcus", { kind: "knomee", title: "Finished Knomee · KQ 91", body: "Confident Delegator" });
        W.notify("Knomee", "Marcus Bell finished Knomee. KQ 91, ready now.");
        await sleep(900);
        const m = await say(`<p><b>Marcus Bell</b> just finished Knomee. ${U.kq(91)}</p>` + card("Marcus Bell · Anesthesiologist",
          facts([["In their words", q("I'm good at my job, not at this. I want someone to just own it.")], ["Money in motion", "2 old 401(k)s, about $900K"], ["Referred by", "The Wallaces, clients for 4 years"]]) +
          btns([{ k: "draft", label: "Draft intro email", pri: true }, { act: "open", arg: "marcus", label: "Open in HubSpot" }])), { reads: ["knomee", "hubspot"], rate: "marcus-ready" });
        const b = m.querySelector('[data-k="draft"]');
        await arm(b, 6500);
        await draftAndSend("marcus", b);
        C.moveDeal("bell", "Contacted");
      },
    },
    {
      id: "marcus-reply", name: "Marcus replies", now: "Marcus replied.",
      async run() {
        await sleep(900);
        await lapse(at(10, 30, 11, 40));
        live("crm");
        C.addEvent("marcus", { kind: "reply", title: "Email reply · Marcus Bell", subject: "Re: Great to e-meet you", body: "Thursday 12:30 works. Jamie will join us." });
        await sleep(700);
        const m = await say(`<p><b>Marcus replied:</b> ${q("Thursday 12:30 works. Jamie will join us.")}</p>${btns([{ k: "book", label: "Book it, invite Jamie to Knomee", pri: true }, { k: "book-only", label: "Just book it" }])}`, { reads: ["hubspot", "calendar"] });
        const b = await arm(m.querySelector('[data-k="book"]'), 5200, { scope: m.querySelector(".sk-btns") });
        W.done(b, b.dataset.k === "book" ? "Booked, Jamie invited" : "Booked");
        live("crm");
        C.addEvent("marcus", { kind: "meet", title: "Meeting booked · Thu, Dec 3, 12:30 PM", body: "Marcus & Jamie Bell · 60 min · Zoom", by: "Knomee" });
        if (b.dataset.k === "book") C.addEvent("marcus", { kind: "email", title: "Knomee invite sent · Jamie Bell", subject: "Planning as a couple", body: "Jamie's own Knomee link, so you both come to Thursday's meeting ready.", by: "Knomee" });
        S.count.logged += b.dataset.k === "book" ? 2 : 1;
        C.moveDeal("bell", "Meeting");
        W.addTo(m, `<div class="cal-chip">${I("calendar", { size: 15 })}<b>Thu, Dec 3 · 12:30 PM</b><span>Marcus & Jamie Bell</span></div>`);
        await hold(3800, b.dataset.k === "book" ? "Bells booked for Thursday. Jamie invited." : "Bells booked for Thursday.");
      },
    },
    {
      id: "aisha-cold", name: "Aisha going cold", now: "Aisha is going cold.",
      async run() {
        await lapse(at(11, 1, 9, 5));
        live("crm"); C.board();
        await sleep(2300);
        const m = await say(`<p><b>Aisha Okafor</b> hasn't heard from you in 19 days. ${U.kq(78)}</p>` + card("", facts([["You promised", "The lake-house analysis"], ["They want", "A lake house in Door County"]]) + btns([{ k: "draft", label: "Review draft", pri: true }, { act: "open", arg: "aisha", label: "Open in HubSpot" }])), { reads: ["hubspot", "knomee"], rate: "aisha-cold" });
        const b = m.querySelector('[data-k="draft"]');
        await arm(b, 6000);
        await draftAndSend("aisha", b, "Reviewed");
        C.moveDeal("okafor", "Proposal");
        await sleep(1200);
      },
    },
    {
      id: "hannah-nudge", name: "Hannah's unfinished Adventure", now: "Hannah stopped Knomee halfway.",
      async run() {
        await lapse(at(11, 2, 15, 0));
        const m = await say(`<p><b>Hannah Kim</b> stopped Knomee at “Future You” 9 days ago. ${U.kq(64, true)}</p>${btns([{ k: "draft", label: "Preview nudge", pri: true }, { act: "open", arg: "hannah", label: "Open in HubSpot" }])}`, { reads: ["knomee", "hubspot"], rate: "hannah-nudge" });
        const b = m.querySelector('[data-k="draft"]');
        await arm(b, 5200);
        await draftAndSend("hannah", b, "Previewed");
        await sleep(1000);
      },
    },
    {
      id: "hannah-done", name: "Hannah finishes", now: "Hannah finished and booked.",
      async run() {
        await lapse(at(11, 3, 9, 15));
        live("crm");
        C.setKQ("hannah", 71, 5);
        C.addEvent("hannah", { kind: "knomee", title: "Finished Knomee · KQ 71", body: "Lifestyle Designer" });
        C.addEvent("hannah", { kind: "meet", title: "Meeting booked · Mon, Dec 7, 4:00 PM", body: "Booked from the Knomee results page" });
        C.moveDeal("kim", "Meeting");
        W.notify("Knomee", "Hannah Kim finished Knomee and booked a call.");
        await say(`<p><b>Hannah Kim</b> finished Knomee ${U.kq(71)} and booked Monday, 4:00 PM.</p>`, { reads: ["knomee", "calendar"] });
        await hold(4200);
      },
    },
    {
      id: "marcus-brief", name: "Brief before the Bell meeting", now: "Bell meeting in 30 minutes.",
      async run() {
        await lapse(at(11, 3, 12, 0));
        C.open("marcus");
        const m = await say(`<p><b>Marcus & Jamie Bell</b> at 12:30.</p>` + card(`${I("calendar", { size: 15 })} Your brief`, facts([
          ["Open with", q("What would you like completely off your plate?")],
          ["Offer", "Handle the 401(k) rollover, end to end"],
          ["Show", "One picture: college and retirement, funded together"],
          ["Avoid", "Portfolio jargon"],
          ["Jamie", "Knomee 3/5, in progress"],
        ]) + btns([{ act: "open", arg: "marcus", label: "Open in HubSpot" }])), { reads: ["knomee", "hubspot", "calendar"], rate: "marcus-brief" });
        S.count.briefs++;
        void m;
        await hold(8000);
      },
    },
    {
      id: "marcus-notes", name: "Meeting notes logged", now: "Bell meeting done.",
      async run() {
        await lapse(at(11, 3, 13, 40));
        const note = "Wants it handled end to end. Rollover first. Jamie's priority: the kids' college. Next: one-page plan, then proposal.";
        const tasks = [{ t: "Send 401(k) rollover paperwork", due: "Fri, Dec 4" }, { t: "One-page plan: college + retirement", due: "Tue, Dec 8" }, { t: "Remind Jamie to finish Knomee", due: "Mon, Dec 7" }];
        const log = () => {
          live("crm");
          if (C.view.pid !== "marcus") C.open("marcus");
          C.addEvent("marcus", { kind: "note", title: "Meeting note · Bell intro", body: note, by: "Knomee" });
          setTimeout(() => C.addEvent("marcus", { kind: "task", title: "3 tasks created", tasks, by: "Knomee" }), 500);
          S.count.logged += 4;
          C.moveDeal("bell", "Proposal");
        };
        const preview = card("Bell intro · notes", `<p>${esc(note)}</p><ul class="todo">${tasks.map((t) => `<li>${esc(t.t)} <span class="muted">${esc(t.due)}</span></li>`).join("")}</ul>`);
        if (S.settings.writeBack === "auto") {
          await say(`<p>Logged your Bell meeting in HubSpot: 1 note, 3 tasks.</p>` + preview, { reads: ["notes", "hubspot"] });
          log();
          await hold(5000, "Bell notes logged in HubSpot.");
          return;
        }
        const m = await say(`<p>Your notes from the Bell meeting, ready for HubSpot:</p>` + preview + btns([{ k: "log", label: "Log to HubSpot", pri: true }, { k: "always", label: "Always log these" }]), { reads: ["notes", "hubspot"] });
        const b = await arm(m.querySelector('[data-k="log"]'), 5800, { scope: m.querySelectorAll(".sk-btns")[0] });
        if (b.dataset.k === "always") { S.settings.writeBack = "auto"; W.settings(); KA.fb.send("settings", { change: "write-back from chat", writeBack: "auto" }); }
        W.done(b, "Logged");
        log();
        await sleep(2200);
      },
    },
    {
      id: "raman-compare", name: "Raman household comparison", now: "Ramans at 11: Priya vs. Dev.",
      async run() {
        await lapse(at(11, 4, 10, 0));
        live("crm"); C.board();
        await sleep(2000);
        const c = E.compareHousehold("raman");
        const rows = c.rows.filter((r) => /KQ|risk|Work optional/.test(r.dim));
        const table = `<table class="data"><thead><tr><th></th><th>Priya</th><th>Dev</th><th></th></tr></thead><tbody>${rows.map((r) => `<tr><td class="dim">${esc(r.dim.replace("Readiness (KQ)", "KQ"))}</td><td>${esc(r.a)}</td><td>${esc(r.b)}</td><td>${r.agree ? '<span class="tag good">aligned</span>' : '<span class="tag warn">differs</span>'}</td></tr>`).join("")}</tbody></table>`;
        await say(`<p><b>Raman household</b> at 11:00. Both did Knomee.</p>` + card("", table + facts([["Priya wants", "Work optional by 45"], ["Dev wants", "The family protected first"], ["Both want", "Kids' education, fully funded"], ["Open with", q("What is the acquisition money for?") + " Dev first."]]) + btns([{ act: "open", arg: "priya", label: "Open in HubSpot" }])), { reads: ["knomee", "hubspot"], rate: "raman-compare" });
        S.count.briefs++;
        await hold(9000);
      },
    },
    {
      id: "week-two", name: "The pipeline moves", now: "A week goes by.",
      async run() {
        if (C.view.page !== "board") { C.board(); await sleep(900); }
        await lapse(at(11, 4, 14, 0));
        C.addEvent("priya", { kind: "email", title: "Proposal sent", subject: "Your plan: protection first, then work-optional", by: "Alex Advisor" });
        C.moveDeal("raman", "Proposal");
        await sleep(1500);
        await lapse(at(11, 7, 9, 0));
        C.moveDeal("osei", "Meeting");
        await sleep(1300);
        await lapse(at(11, 9, 13, 12));
      },
    },
    {
      id: "bell-signed", name: "The Bells sign", now: "The Bells signed.", instant: true,
      async run() {
        if (C.view.page !== "board") { C.board(); await sleep(900); }
        live("crm");
        C.moveDeal("bell", "Closed won");
        W.notify("Knomee", "The Bells signed. $2.4M.");
        await sleep(1600);
        const days = Math.round((S.now - C.deal("bell").created) / 864e5);
        const m = await say(`<p><b>The Bells signed.</b> $2.4M, ${days} days from first contact.</p><p>Set up their household in Salesforce?</p>${btns([{ k: "sf", label: "Set up in Salesforce", pri: true }, { k: "always", label: "Always do this" }])}`, { reads: ["hubspot", "knomee"], rate: "bell-handoff" });
        const b = await arm(m.querySelector('[data-k="sf"]'), 5600, { scope: m.querySelector(".sk-btns") });
        if (b.dataset.k === "always") { S.settings.handoff = "auto"; W.settings(); KA.fb.send("settings", { change: "handoff from chat", handoff: "auto" }); }
        W.done(b, b.dataset.k === "always" ? "Always" : "Setting up");
        live("crm");
        await C.sfCreate("bell", [{ t: "Roll over 2 old 401(k)s (about $900K)", from: "HubSpot task" }, { t: "One-page plan: college + retirement", from: "HubSpot task" }, { t: "Jamie: finish Knomee", from: "HubSpot task" }]);
        S.count.households++;
        W.addTo(m, btns([{ act: "sf", arg: "bell", label: "Open Bell Household" }]));
        await hold(5200, "Bell household set up in Salesforce.");
      },
    },
    {
      id: "okafor-signed", name: "Aisha signs", now: "Aisha signed.",
      async run() { await signed("okafor", at(11, 10, 10, 20), "Aisha Okafor signed.", [{ t: "Lake-house plan: down payment timeline", from: "HubSpot task" }]); },
    },
    {
      id: "raman-signed", name: "The Ramans sign", now: "The Ramans signed.",
      async run() { await signed("raman", at(11, 11, 9, 40), "The Ramans signed.", [{ t: "Insurance review before the acquisition closes", from: "HubSpot task" }, { t: "Plan for the acquisition proceeds", from: "Knomee" }]); },
    },
    {
      id: "recap", name: "Weekly recap", now: "Two weeks, done.",
      async run() {
        await lapse(at(11, 11, 16, 0));
        live("crm"); C.board();
        await sleep(1800);
        const st = C.stats(), s = S.settings, n = S.count;
        const next = {
          ready: () => { const r = E.readyToCall(); return r.length ? ["Ready to call", r.slice(0, 2).map((h) => `${esc(h.name)} ${U.kq(h.p.knomee.kq)}`).join(" ")] : null; },
          convert: () => ["Time to convert", `${st.avgDays} days, down from 52`],
          household: () => { const c = E.compareHousehold("marino"); return c ? ["Households", `Marinos: aligned on ${c.agreeCount} of ${c.rows.length}`] : null; },
          cold: () => ["Going cold", "Nobody"],
          meeting: () => ["Meetings", "Daniel Osei, Tue 10:00"],
        };
        const rows = s.priorities.filter((id) => !s.off.includes(id) && next[id]).slice(0, 3).map((id) => next[id]()).filter(Boolean);
        const m = await say(`<p>Your two weeks.</p>` + card("", `<div class="recap">
            <div><b>${st.won}</b><small>new clients</small></div>
            <div><b>${E.money(st.amount)}</b><small>new assets</small></div>
            <div><b>${st.avgDays}</b><small>days to close <s>52</s></small></div></div>
          <div class="did">${[[n.drafts, "emails drafted"], [n.logged, "notes, tasks and meetings logged"], [n.households, "households set up in Salesforce"], [n.briefs, "meeting briefs"]].map(([k, l]) => `<span><b>${k}</b> ${l}</span>`).join("")}</div>
          ${facts(rows.map(([a, b]) => [a, b]))}` + btns([{ k: "fb", label: "Give feedback", pri: true }])), { reads: ["hubspot", "salesforce", "knomee"], rate: "recap" });
        const b = m.querySelector('[data-k="fb"]');
        b.addEventListener("click", () => KA.feedback.open(b));
        S.fbBtn = b;
      },
    },
  ];

  async function signed(hh, when, line, tasks) {
    await lapse(when);
    if (C.view.page !== "board") { C.board(); await sleep(900); }
    live("crm");
    C.moveDeal(hh, "Closed won");
    const d = C.deal(hh), days = Math.round((S.now - d.created) / 864e5);
    W.notify("Knomee", line + " " + E.money(d.amount) + ".");
    await sleep(1600);
    const head = `<p><b>${esc(line)}</b> ${E.money(d.amount)}, ${days} days from first contact.</p>`;
    let m;
    if (S.settings.handoff === "auto") {
      m = await say(head + `<p>Setting up their household in Salesforce.</p>`, { reads: ["hubspot", "knomee"] });
      live("crm");
      await C.sfCreate(hh, tasks);
    } else {
      m = await say(head + btns([{ k: "sf", label: "Set up in Salesforce", pri: true }, { k: "always", label: "Always do this" }]), { reads: ["hubspot", "knomee"] });
      const b = await arm(m.querySelector('[data-k="sf"]'), 5000, { scope: m.querySelector(".sk-btns") });
      if (b.dataset.k === "always") { S.settings.handoff = "auto"; W.settings(); }
      W.done(b, "Set up");
      live("crm");
      await C.sfCreate(hh, tasks);
    }
    S.count.households++;
    W.addTo(m, btns([{ act: "sf", arg: hh, label: "Open " + (hh === "okafor" ? "Okafor" : "Raman") + " Household" }]));
    await hold(3800, (hh === "okafor" ? "Okafor" : "Raman") + " household set up in Salesforce.");
  }

  /* ---------------- Step line: what's happening; hover opens it into a box with the next step */
  const guide = (() => {
    const line = () => $("#step");
    let timer = 0;
    const where = (el) => el.closest('.win[data-app="chat"]') ? (S.platform === "ms" ? "Teams" : "Slack") : el.closest(".sf") ? "Salesforce" : "HubSpot";
    const touch = () => !matchMedia("(hover: hover)").matches;
    const nextKey = () => (touch() ? `Tap <svg class="ki" viewBox="0 0 16 16" aria-label="Next"><path d="M3 2.8v10.4L10.5 8z" fill="currentColor"/><rect x="11.4" y="3" width="2" height="10" rx=".8" fill="currentColor"/></svg>` : `Press <kbd>→</kbd>`) + " to skip ahead";
    function text() {
      const beat = BEATS[S.beat] || BEATS[0], now = S.nowOver || beat.now;
      if (S.done && S.fbBtn && !KA.feedback.sent()) return ["That's the story.", `Click <b>Give feedback</b> in ${S.platform === "ms" ? "Teams" : "Slack"}`];
      if (S.done) return ["That's the story.", `<b>Restart</b>, or try ${S.platform === "ms" ? "Slack" : "Teams"}`];
      if (S.lapsing) return [SKIP, "Just watch"];
      if (S.auto) return [now, "Just watch"];
      if (pend && pend.el) return [now, pend.hint ? `${esc(pend.hint)} in ${where(pend.el)}` : `Click <b>${esc(pend.el.textContent.trim())}</b> in ${where(pend.el)}`];
      if (pend) return [now, nextKey()];
      return [now, "Just watch"];
    }
    function paint() {
      const [now, nx] = text(), l = line();
      l.querySelector(".now").textContent = now;
      l.querySelector(".nx").innerHTML = `<span>${nx}</span>`;
    }
    function hide() { clearTimeout(timer); line().classList.remove("open"); }
    function toggle() {
      const l = line(); clearTimeout(timer);
      if (l.classList.toggle("open")) timer = setTimeout(hide, 6000);
    }
    function wire() {
      line().addEventListener("click", (e) => { e.stopPropagation(); if (touch()) toggle(); });
      document.addEventListener("click", (e) => { if (!e.target.closest("#step")) hide(); });
    }
    return { wire, hide, toggle, refresh: paint };
  })();

  /* ---------------- Runner ------------------------------------------ */
  async function run() {
    for (let i = 0; i < BEATS.length; i++) {
      /* Until a beat's clock jump lands, say so rather than give its news away */
      S.beat = i; S.moment = BEATS[i].id; S.nowOver = BEATS[i].instant ? null : SKIP; guide.refresh();
      $(".os-prog span").style.width = (i / (BEATS.length - 1)) * 100 + "%";
      KA.fb.renderPins && KA.fb.renderPins();
      try { await BEATS[i].run(); } catch (e) { console.error(e); }
    }
    $(".os-prog span").style.width = "100%";
    S.done = true; guide.refresh();
    nextBtn().disabled = true;
    $("#btn-restart").classList.add("ready");
    if (S.fbBtn && !KA.feedback.sent()) {
      S.fbBtn.classList.add("cue");
      setTimeout(() => KA.tour && KA.tour.point(S.fbBtn, "Feedback", "Click <b>Give feedback</b>. Two minutes.", "ka_toured_fb"), 900);
    }
  }
  KA.story = { names: Object.fromEntries(BEATS.map((b) => [b.id, b.name])), next: () => pend && pend.fire(), refresh: () => guide.refresh() };

  /* ---------------- Controls ---------------------------------------- */
  function setPlatform(p) {
    S.platform = p; LS.set("ka_platform", p);
    document.querySelectorAll("[data-platform]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.platform === p));
    W.rerender();
    KA.feedback.repaint();
    guide.refresh();
  }
  function setAuto(on) {
    S.auto = on;
    const b = $("#btn-play");
    b.setAttribute("aria-pressed", on);
    b.innerHTML = on ? `<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="3" width="3" height="10" rx="1" fill="currentColor"/><rect x="9.5" y="3" width="3" height="10" rx="1" fill="currentColor"/></svg>` : `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.8v10.4L13 8z" fill="currentColor"/></svg>`;
    b.title = on ? "Pause autoplay (Space)" : "Autoplay (Space)";
    $("#clock").classList.toggle("paused", !on);
    if (on) schedule(); else if (pend) clearTimeout(pend.timer);
    guide.refresh();
  }

  function boot() {
    clock();
    C.mount($('.win[data-app="crm"]'));
    W.mount($('.win[data-app="chat"]'));
    W.suggest(["Who should I call next?", "Compare the Marinos", "How fast am I converting?"]);
    document.querySelectorAll("[data-platform]").forEach((b) => b.addEventListener("click", () => setPlatform(b.dataset.platform)));
    setPlatform(S.platform);
    setAuto(S.auto);
    $("#btn-play").addEventListener("click", () => setAuto(!S.auto));
    $("#btn-next").addEventListener("click", () => pend && pend.fire());
    $("#btn-restart").addEventListener("click", () => {
      try { sessionStorage.setItem("ka_replay_tour", "1"); } catch (e) { /* private mode */ }
      location.reload();
    });
    guide.wire();
    $("#btn-comment").addEventListener("click", () => KA.fb.toggleMode());
    $("#btn-comments").addEventListener("click", () => KA.fb.openDrawer());
    $("#drawer [data-x]").addEventListener("click", () => $("#drawer").classList.remove("open"));
    $("#drawer").addEventListener("click", (e) => { if (e.target.closest('[data-act="export"]')) KA.fb.exportCSV(); });
    $("#modal-back").addEventListener("click", (e) => { if (e.target.id === "modal-back") KA.closeModal(); });
    $("#desk").addEventListener("click", KA.fb.handleStageClick, true);

    /* Maximize a window: the green dot, or double-click its title bar */
    const desk = $("#desk");
    const max = (w) => { const cls = "max-" + w; const on = !desk.classList.contains(cls); desk.classList.remove("max-crm", "max-chat"); if (on) desk.classList.add(cls); };
    desk.addEventListener("click", (e) => { const d = e.target.closest("[data-max]"); if (d) max(d.dataset.max); });
    desk.addEventListener("dblclick", (e) => { const bar = e.target.closest(".crm-bar, .sk-top"); if (bar && !e.target.closest("button")) max(bar.classList.contains("crm-bar") ? "crm" : "chat"); });

    document.addEventListener("keydown", (e) => {
      if (e.target.closest(".nd")) { if (e.key === "Escape") KA.feedback.close(); return; }
      if (e.target.closest("input, textarea, select, [contenteditable]")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight" || e.key === "n") { e.preventDefault(); pend && pend.fire(); }
      else if (e.key === " ") { e.preventDefault(); setAuto(!S.auto); }
      else if (e.key === "c" || e.key === "C") KA.fb.toggleMode();
      else if (e.key === "?") guide.toggle();
      else if (e.key === "Escape") { guide.hide(); KA.fb.toggleMode(false); KA.closeModal(); KA.feedback.close(); desk.classList.remove("max-crm", "max-chat"); $("#drawer").classList.remove("open"); }
    });
    KA.fb.renderMe();
    KA.fb.send("start", {});
    setTimeout(run, 500);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();

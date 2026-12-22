/* ------------------------------------------------------------------
   The story: two weeks of an advisor's work, played forward on a clock.
   Nothing explains itself. The product does the work in the advisor's
   CRM and chat, and the CRM's own numbers show the result.

   Controls (menu bar): restart, autoplay, back, next and a one-line status
   (hover it for the next step); Teams/Slack, comment, feedback.
   Keyboard: → next, ← back, Space autoplay, C comment, ? next step.
   ------------------------------------------------------------------ */
window.KA = window.KA || {};

(function () {
  const W = KA.work, C = KA.crm, U = KA.ui, E = KA.engine, esc = U.esc, I = KA.icon, LS = KA.fb.LS;
  const $ = (s) => document.querySelector(s);

  /* The story's own state at the start (Back resets to it, then replays) */
  const fresh = () => ({
    settings: Object.assign({}, KA.DEFAULT_SETTINGS, { threshold: 70, writeBack: "ask", handoff: "ask", invite: "text", priorities: ["ready", "checkin", "follow", "household", "cold", "convert", "handoff"], off: [] }),
    now: new Date(2026, 10, 30, 7, 18),
    moment: "start", beat: 0, nowOver: null, lapsing: false, done: false, fbBtn: null,
    count: { texts: 0, emails: 0, checkins: 0, logged: 0, households: 0, briefs: 0 },
    replies: [], // { ch: "text" | "email", min }: how long each invite took to get an answer
    stop: 0, resolved: 0,
  });
  const S = (KA.state = Object.assign({
    platform: LS.get("ka_platform", "ms"),
    auto: false, // never autoplay on load: Space or ▶ turns it on
  }, fresh()));
  const ORIG = JSON.parse(JSON.stringify(KA.DATA));
  /* Put the demo data back as it was, keeping each person's object (other modules hold them) */
  function restoreData() {
    const f = JSON.parse(JSON.stringify(ORIG));
    Object.keys(f).forEach((k) => {
      const cur = KA.DATA[k];
      if (Array.isArray(cur) && cur.length === f[k].length && cur.every((o) => o && typeof o === "object")) {
        cur.forEach((o, i) => { Object.keys(o).forEach((x) => delete o[x]); Object.assign(o, f[k][i]); });
      } else KA.DATA[k] = f[k];
    });
  }

  /* Back abandons the run in progress: any await from an older run never returns */
  let GEN = 0;
  KA.gen = 0;
  const NEVER = new Promise(() => {});
  const keep = (p) => { const g = GEN; return Promise.resolve(p).then((v) => (g === GEN ? v : NEVER)); };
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
    if (KA.fast) { S.now = new Date(to); clock(); if (S.nowOver === SKIP) S.nowOver = null; return keep(); }
    const from = S.now.getTime(), end = to.getTime(), g = GEN;
    ms = ms || Math.min(2600, 900 + ((end - from) / 36e5) * 22);
    $("#clock").classList.add("ff"); $(".os").classList.add("lapse");
    S.lapsing = true; guide.refresh();
    return new Promise((res) => {
      const t0 = performance.now();
      const f = (t) => {
        if (g !== GEN) return;
        const x = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - x, 3);
        S.now = new Date(Math.floor((from + (end - from) * e) / 6e4) * 6e4);
        clock();
        if (x < 1) requestAnimationFrame(f);
        else { S.now = new Date(end); clock(); $("#clock").classList.remove("ff"); $(".os").classList.remove("lapse"); S.lapsing = false; if (S.nowOver === SKIP) S.nowOver = null; guide.refresh(); res(); }
      };
      requestAnimationFrame(f);
    });
  }
  const sleep = (ms) => keep(KA.fast ? null : new Promise((r) => setTimeout(r, ms)));
  const live = (which) => {
    const w = $(`.win[data-app="${which}"]`);
    if (which === "crm") C.front();
    w.classList.remove("live"); void w.offsetWidth; w.classList.add("live");
  };

  /* ---------------- Waiting for the presenter ----------------------- */
  /* Every arm() and hold() is a stop. Back goes to the stop before, in place:
     it puts the CRM, the chat and the data back as they were at the start and
     replays the story with the same choices (KA.fast: no waits, no animation)
     in one go, before the screen repaints. So it simply looks like the step before. */
  const PATH = [];
  let GOTO = -1, REPLAY = [];
  KA.fast = false;
  const snap = () => JSON.parse(JSON.stringify(S.settings));
  function landed() {
    if (!KA.fast) return;
    KA.fast = false;
    /* Whatever the replay drew is simply there: finish its entrance animations */
    document.getAnimations().forEach((a) => { const t = a.effect && a.effect.getTiming(); if (t && t.iterations !== Infinity) a.finish(); });
    const m = $('.win[data-app="chat"] .sk-msgs');
    if (m) m.scrollTop = m.scrollHeight;
    W.settings(); guide.refresh();
    KA.fb.renderPins && KA.fb.renderPins();
  }
  /* The record to replay at stop n, or null to wait for the presenter */
  function replayed(n) {
    if (!KA.fast) return null;
    if (n >= GOTO || !REPLAY[n]) { landed(); return null; }
    Object.assign(S.settings, REPLAY[n].s);
    PATH[n] = REPLAY[n]; S.resolved = n + 1;
    return REPLAY[n];
  }
  function back() {
    const to = S.resolved - 1;
    if (to < 0 || KA.fast) return;
    REPLAY = PATH.slice(0, to); GOTO = to; PATH.length = 0;
    GEN++; KA.gen = GEN;
    if (pend) clearTimeout(pend.timer);
    pend = null;
    setAuto(false);
    KA.closeModal(); KA.feedback.close();
    if (KA.tour && KA.tour.active()) KA.tour.end();
    restoreData();
    Object.assign(S, fresh());
    W.reset(); C.reset();
    clock();
    $("#clock").classList.remove("ff"); $(".os").classList.remove("lapse");
    nextBtn().disabled = false; nextBtn().classList.remove("ready"); $("#btn-restart").classList.remove("ready");
    KA.fast = true;
    run();
  }
  let pend = null;
  const nextBtn = () => $("#btn-next");
  function schedule() {
    if (!pend) return;
    clearTimeout(pend.timer);
    if (S.auto) pend.timer = setTimeout(() => pend && pend.fire(), pend.delay);
  }
  /* Resolve when `el` (or any button in `scope`) is clicked; Next/autoplay clicks `el` */
  function arm(el, delay, opt = {}) {
    const n = S.stop++, rec = replayed(n);
    if (rec) {
      if (opt.restore && rec.x !== undefined) opt.restore(rec.x);
      const sc = opt.scope || el;
      return keep((rec.k && sc.querySelector(`[data-k="${rec.k}"]`)) || el);
    }
    return new Promise((res) => {
      const scope = opt.scope || el;
      el.classList.add("cue");
      const onClick = (e) => {
        const b = opt.scope ? e.target.closest("button") : el;
        if (!b || (opt.scope && (!scope.contains(b) || (b.dataset.act && b.dataset.act !== "story"))) || b.disabled) return;
        cleanup();
        PATH[n] = { k: b.dataset.k || "", s: snap(), x: opt.record ? opt.record() : undefined }; S.resolved = n + 1;
        res(b);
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
  /* Resolve after a reading pause (autoplay) or on Next. `now` says what just happened;
     `to` = [when, what] says where Next goes. */
  function hold(delay, now, to) {
    if (now) S.nowOver = now;
    const n = S.stop++;
    if (replayed(n)) return keep();
    return new Promise((res) => {
      pend = { delay, hold: true, to, fire: () => { clearTimeout(pend && pend.timer); pend = null; PATH[n] = { s: snap() }; S.resolved = n + 1; nextBtn().classList.remove("ready"); guide.refresh(); res(); } };
      nextBtn().classList.add("ready");
      schedule(); guide.refresh();
    });
  }

  /* ---------------- Agent message helpers -------------------------- */
  const D = KA.DATA;
  const btns = (list) => `<div class="sk-btns">${list.map((b) => b.href
    ? `<a class="kbtn" href="${esc(b.href)}" target="_blank" rel="noopener">${I("kmark", { size: 13 })}${esc(b.label)} ↗</a>`
    : `<button type="button" class="${b.pri ? "pri" : ""}" data-act="${b.act || "story"}" data-arg="${esc(b.arg || "")}" data-k="${esc(b.k || "")}">${esc(b.label)}</button>`).join("")}</div>`;
  const facts = (rows) => `<dl class="facts">${rows.map(([t, d]) => `<dt>${esc(t)}</dt><dd>${d}</dd>`).join("")}</dl>`;
  const card = (title, inner) => `<div class="sk-att"><div>${title ? `<h4>${title}</h4>` : ""}${inner}</div></div>`;
  const say = (html, o) => { live("chat"); return keep(W.agent(html, o)); };
  const q = (s) => `“${esc(s)}”`;
  const bullets = (items) => `<ul class="blt">${items.map((x) => `<li>${x}</li>`).join("")}</ul>`;
  const sec = (title, inner) => `<div class="bsec"><h5 class="bh">${esc(title)}</h5>${inner}</div>`;
  const topAction = (t) => sec("Top Action", `<div class="btop">${esc(t)}</div>`);
  /* A brief's sections fold, so a long brief stays short: open ones first, the rest
     closed with a one-line peek of what's inside */
  function fold(title, inner, o = {}) {
    const ic = o.icon ? `<span class="fic">${o.icon}</span>` : o.ic ? `<span class="fic ${o.tone || ""}">${I(o.ic, { size: 12 })}</span>` : "";
    return `<details class="bsec fold"${o.open ? " open" : ""}><summary>${ic}<b>${esc(title)}</b>${o.peek ? `<span class="peek">${o.peek}</span>` : ""}<span class="chev">${I("chevronDown", { size: 12 })}</span></summary><div class="fold-b">${inner}</div></details>`;
  }
  const drivers = (list, cls) => `<div class="drv ${cls}">${list.map(([t, b]) => `<div><b>${esc(t)}</b><span>${esc(b)}</span></div>`).join("")}</div>`;
  /* knomee-demo's Prospect Readiness: how fast she'll move, what drives her, what holds her back */
  const readiness = (r) =>
    fold(r.velocity.title, `<div class="vel"><b>${esc(r.velocity.verdict)}</b><ul>${r.velocity.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`, { ic: "clock", tone: "amber", peek: esc(r.velocity.verdict) }) +
    fold("Motivators", drivers(r.motivators, "mot"), { ic: "star", tone: "green", peek: r.motivators.map((m) => esc(m[0])).join(" · ") }) +
    fold("Apprehensions", drivers(r.apprehensions, "app"), { ic: "warn", tone: "red", peek: r.apprehensions.map((m) => esc(m[0])).join(" · ") });
  const numbered = (items) => `<ol class="blt">${items.map((x) => `<li>${x}</li>`).join("")}</ol>`;
  const status = (t) => { S.nowOver = t; guide.refresh(); };

  /* A toolkit play, named the way the firm's toolkit names it, linked to the open toolkit page */
  const play = (id, how) => {
    const t = D.toolkit.find((x) => x.id === id);
    return `<a class="play" href="${esc(t.url)}" data-title="${esc(t.title)} · ${esc(t.kit)}" target="_blank" rel="noopener"><span>${esc(t.kit)}</span>${esc(t.lead)} · ${esc(t.title)}${how ? " · " + esc(how) : ""} ↗</a>`;
  };
  /* A text message, as it will arrive on their phone */
  const sms = (to, num, text) => `<div class="sms"><div class="sms-h">${C.G.sms}<span>To <b>${esc(to)}</b> · ${esc(num)}</span></div>
    <p class="sms-b">${esc(text).replace(/acme\.com\/checkin/, '<u>acme.com/checkin</u>')}</p><div class="sms-f">From your business line</div></div>`;
  /* A text that came back, as it arrived */
  const smsIn = (from, text, when) => `<div class="sms in"><div class="sms-h">${C.G.sms}<span>From <b>${esc(from)}</b> · ${esc(when)}</span></div><p class="sms-b">${esc(text)}</p></div>`;
  /* Knomee's scores, as the Knomee card shows them */
  const scores = (list, note) => `<div class="kscores">${list.map(([l, v, sub]) => `<span class="${sub ? "main" : ""}"><small>${esc(l)}</small><b>${v}</b>${sub ? `<em>${esc(sub)}</em>` : ""}</span>`).join("")}${note ? `<span class="note">${esc(note)}</span>` : ""}</div>`;
  /* Knomee's Conversation Starters, as knomee-demo shows them: each starter is a card with
     the line, why it works, and the technique tags it uses (one or two) */
  const TAG = { "Positive Talk": "positive", "Demonstrate Curiosity": "curiosity", "Self-Reinforcement": "self", "Acknowledge and Validate": "validate",
    "Finding Common Ground": "positive", "Clarify Shared Priorities": "curiosity", "Aligning Tradeoffs": "self", "Addressing Differences": "validate" };
  const BUBBLE = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3.5h10a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H7l-3 2.5v-2.5H3a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
  const starters = (list) => fold("Conversation Starters", `<div class="kst">${list.map((x) => `<div class="kst-card"><span class="kst-q-ic">${BUBBLE}</span><div>
      <p class="kst-q">${q(x.quote)}</p><p class="kst-why">${esc(x.why)}</p>
      <div class="kst-tags">${x.tags.map((t) => `<span class="kst-tag ${TAG[t] || "positive"}">${esc(t)}</span>`).join("")}</div></div></div>`).join("")}</div>`, { open: true, icon: BUBBLE });
  const vars = (first, extra) => Object.assign({ "First Name": first, "Advisor Name": KA.CONFIG.advisor.first, "Firm Name": KA.CONFIG.firm, Link: "acme.com/checkin" }, extra);

  async function composeAndSend(pid, draft) {
    live("crm");
    const c = C.compose(pid, draft);
    await keep(c.typed);
    await arm(c.send, 2600);
    C.closeCompose();
    C.addEvent(pid, { kind: "email", title: "Email sent", subject: draft.subject, body: draft.body.split("\n").filter(Boolean)[1].slice(0, 140) + "…", by: "Alex Advisor" });
    S.count.emails++;
  }

  const sarah = E.person("sarah"), watson = D.clients[0];

  /* Five ways into Sarah's follow-up, each from her own answers. The first
     matches her Top Action (lead with her Future You), so it's picked. */
  const ANGLES = [
    { tab: "Her vision", src: "Future You", subject: "Your first adventure", body: "Hi Sarah,\n\nThank you for this morning. You said you've worked since you were 13 and you're ready for some adventures. I've been thinking about that line since you left.\n\nThe life you described, near the people you love, traveling, staying active, is closer than it might feel. Before we meet again, I'll map out a wind-down from 2027, year by year, so you can see when the adventures start, not just whether they can.\n\nWould Tuesday at 11:00 work to walk through it together?\n\nWarmly,\nAlex" },
    { tab: "Her worry", src: "Outlook", subject: "Protecting what matters first", body: "Hi Sarah,\n\nThank you for this morning. Something you shared before we met stayed with me: you want to be ready for whatever health brings, for you and for Vic.\n\nWe didn't get to it today, and it deserves its own time. On Tuesday I'll bring a simple view of what's already protected and what we'd put in place first, so it becomes one less thing to carry.\n\nWould 11:00 work?\n\nWarmly,\nAlex" },
    { tab: "Her family", src: "Questions", subject: "The kids' school, and the years after", body: "Hi Sarah,\n\nThank you for this morning. You asked whether you can afford private school tuition. It's the right question, and I don't think the answer has to cost you the years you want back from 2027.\n\nOn Tuesday I'll show you how both fit, with the trade-offs in plain words, so you and Vic can decide together.\n\nWould 11:00 work?\n\nWarmly,\nAlex" },
    { tab: "Her independence", src: "Core Values", subject: "A plan that stays yours", body: "Hi Sarah,\n\nThank you for this morning. You named security, independence and simplicity as what matters most, and you've built a business on exactly those.\n\nSo here is my promise: one page, in plain words, and every decision still yours. On Tuesday I'll bring the first draft of that page, built around working less from 2027.\n\nWould 11:00 work?\n\nWarmly,\nAlex" },
    { tab: "Peace of mind", src: "Financial Joy", subject: "Time with Vic, and the theater", body: "Hi Sarah,\n\nThank you for this morning. You said your favorite moments are time with Vic and nights at the theater. After forty years of work, those deserve a place in the plan, not whatever is left over.\n\nOn Tuesday I'll show you what you can set aside for them every year, so you can enjoy them without second-guessing.\n\nWould 11:00 work?\n\nWarmly,\nAlex" },
  ];

  /* ---------------- The beats --------------------------------------- */
  const BEATS = [
    {
      id: "setup", name: "Setup", now: "You're Alex, an advisor, setting up Knomee.", instant: true,
      async run() {
        await lapse(at(10, 30, 7, 25), 700);
        await say(`<p>Good morning, Alex. I'm set up for Acme Advisors.</p>
          <div class="conn">${["knomee", "hubspot", "salesforce", "calendar", "jump", "toolkit", "texting"].map((s, i) => `<span class="src ${s}" style="--i:${i}">${esc(U.SRC[s])}<svg class="ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></span>`).join("")}</div>`);
        await sleep(2300);
        const picks = [["ready", "Who's ready to call"], ["checkin", "Check-ins before meetings"], ["follow", "Follow-ups after meetings"], ["household", "Household reviews"], ["cold", "Leads gone quiet"]];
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
          record: () => order.slice(),
          restore: (x) => { order.push(...x); paint(); },
          before: async () => {
            if (order.length) return;
            for (const id of ["checkin", "follow", "household"]) { m.querySelector(`[data-pick="${id}"]`).click(); await sleep(380); }
          },
        });
        if (!order.length) order.push("checkin", "follow", "household");
        S.settings.priorities = order.concat(S.settings.priorities.filter((x) => !order.includes(x)));
        m.querySelectorAll("[data-pick]").forEach((b) => (b.disabled = true));
        W.done(save, "Saved");
        KA.fb.send("settings", { change: "setup: flag first", priorities: order.join(" > ") });
        W.settings();
        await sleep(600);
        const m2 = await say(`<p>When Jump records a meeting, I'll write the notes and next steps into HubSpot for you. Do you want to approve them before I save?</p>${btns([{ k: "ask", label: "I'll approve them first", pri: true }, { k: "auto", label: "Save without asking" }])}`);
        const ask = m2.querySelector('[data-k="ask"]');
        const b = await arm(ask, 3600, { scope: m2.querySelector(".sk-btns") });
        S.settings.writeBack = b.dataset.k;
        W.done(b, b.textContent);
        KA.fb.send("settings", { change: "setup: write-back", writeBack: b.dataset.k });
        W.settings();
      },
    },
    {
      id: "sarah-books", name: "Sarah books, the check-in goes by text", now: "Sarah booked an intro call.",
      async run() {
        await sleep(500);
        await lapse(at(10, 30, 8, 40));
        live("crm");
        C.addEvent("sarah", { kind: "meet", title: "Meeting booked · Thu, Dec 3, 11:00 AM", body: "Booked on acme.com after the webinar · 45 min · Zoom" });
        C.moveDeal("mitchell", "Meeting");
        W.notify("Knomee", "Sarah Mitchell booked an intro call for Thursday.");
        await sleep(1200);
        const v = vars("Sarah", { "How You Met": "at last week's webinar" });
        const text = KA.fill(D.samples["hot-text"], v);
        const e = D.samples["hot-email"], mail = { subject: KA.fill(e.subject, v), body: KA.fill(e.body, v) };
        const byEmail = S.settings.invite === "email";
        const m = await say(`<p><b>Sarah Mitchell</b> booked an intro call: Thu, 11:00. No check-in yet.</p>` + card("", byEmail
          ? play("hot-email") + C.emailCard("Sarah Mitchell", mail.subject, mail.body) + btns([{ k: "email", label: "Write email", pri: true }, { k: "text", label: "Send as text instead" }, { act: "open", arg: "sarah", label: "Open in HubSpot" }])
          : play("hot-text") + sms("Sarah Mitchell", sarah.phone, text) + btns([{ k: "text", label: "Send text", pri: true }, { k: "email", label: "Send as email instead" }, { act: "open", arg: "sarah", label: "Open in HubSpot" }])), { reads: ["calendar", "hubspot", "toolkit"], rate: "sarah-text" });
        const b = await arm(m.querySelector(byEmail ? '[data-k="email"]' : '[data-k="text"]'), 6500, { scope: m.querySelector(".sk-btns") });
        KA.fb.send("action", { action: "check-in invite channel", detail: b.dataset.k });
        if (b.dataset.k === "text") {
          W.done(b, "Sent");
          live("crm");
          if (C.view.pid !== "sarah") C.open("sarah");
          C.addEvent("sarah", { kind: "text", title: "Text sent · from your business line", body: text, by: "Alex Advisor" });
          S.count.texts++;
        } else {
          W.done(b, "Drafted");
          await composeAndSend("sarah", mail);
        }
        await hold(3600, b.dataset.k === "text" ? "Check-in text sent to Sarah." : "Check-in email sent to Sarah.", b.dataset.k === "text" ? [at(10, 30, 8, 49), "Sarah's reply"] : [at(10, 30, 13, 13), "Sarah's check-in"]);
      },
    },
    {
      id: "sarah-done", name: "Sarah finishes her check-in", now: "Sarah replied.",
      async run() {
        const byText = FEEDHAS("sarah", "text");
        await lapse(at(10, 30, byText ? 8 : 13, byText ? 49 : 5));
        live("crm");
        if (C.view.pid !== "sarah") C.open("sarah");
        if (byText) {
          C.addEvent("sarah", { kind: "textin", title: "Text reply · Sarah Mitchell", body: "Thanks Alex! Doing it now." });
          await sleep(700);
          await say(`<p><b>Sarah Mitchell</b> replied in 9 minutes.</p>` + smsIn("Sarah Mitchell", "Thanks Alex! Doing it now.", "8:49 AM"), { reads: ["texting", "hubspot"] });
          S.replies.push({ ch: "text", min: 9 });
          await hold(2800, "Sarah replied in 9 minutes.", [at(10, 30, 8, 57), "her check-in"]);
        } else S.replies.push({ ch: "email", min: 273 });
        await lapse(at(10, 30, byText ? 8 : 13, byText ? 57 : 13));
        status("Sarah finished her check-in.");
        C.setKQ("sarah", 81, 5);
        C.addEvent("sarah", { kind: "knomee", title: "Finished the check-in · KQ 81", body: "8 minutes · Ready Now" });
        W.notify("Knomee", "Sarah Mitchell finished her check-in. KQ 81, ready now.");
        S.count.checkins++;
        await sleep(1000);
        await say(`<p><b>Sarah Mitchell</b> finished her check-in in 8 minutes. ${U.kq(81)}</p>` + card("Sarah Mitchell · Business owner", facts([
          ["In her words", q(sarah.knomee.concern)],
          ["Her 3 questions", numbered(sarah.knomee.questions.map(q))],
          ["Tuesday's reminder", "Skipped. She's done."],
        ]) + btns([{ act: "open", arg: "sarah", label: "Open in HubSpot" }, { href: sarah.knomeeUrl, label: "Open in Knomee" }])), { reads: ["knomee", "hubspot"], rate: "sarah-done" });
        await hold(5600, null, [at(11, 3, 10, 30), "Sarah's meeting brief"]);
      },
    },
    {
      id: "sarah-brief", name: "Brief before Sarah's meeting", now: "Sarah's meeting is in 30 minutes.",
      async run() {
        await lapse(at(11, 3, 10, 30));
        live("crm");
        C.open("sarah");
        const k = sarah.knomee, pr = C.profile("sarah");
        /* What the Knomee panel in HubSpot shows, in its order: Top Action, Key Highlights, Goals,
           then her 3 questions and the Conversation Starters */
        await say(`<p><b>Sarah Mitchell</b> at 11:00.</p>` + card(`${I("calendar", { size: 15 })} Your brief`, scores([["KQ", k.kq, k.tier], ["Intent", k.intent], ["Clarity", k.clarity], ["Receptivity", k.receptivity]], k.velocity) +
          topAction(k.topAction) +
          fold("Key Highlights", facts([["Core Values", esc(pr.values)], ["Joy & Motivation", esc(pr.motivation)], ["Biggest Concern", esc(pr.worry)]]), { open: true, ic: "star" }) +
          fold("Goals", `<ul class="bgoals">${k.goals.map((g) => `<li><span>${esc(g.t)}</span><em>${esc(g.when)}</em></li>`).join("")}</ul>`, { open: true, ic: "target" }) +
          fold("Her 3 questions", numbered(k.questions.map(q)), { open: true, ic: "chat" }) +
          starters(k.starters) + readiness(k.readiness) + facts([
          ["Use", esc(k.words.use.join(" · "))],
          ["Avoid", esc(k.words.avoid.join(" · "))],
        ]) + btns([{ act: "open", arg: "sarah", label: "Open in HubSpot" }, { href: sarah.knomeeUrl, label: "Open Prospect Playbook" }])), { reads: ["calendar", "jump", "knomee", "hubspot"], rate: "sarah-brief" });
        S.count.briefs++;
        await hold(8000, null, [at(11, 3, 11, 52), "after the meeting"]);
      },
    },
    {
      id: "sarah-notes", name: "Notes from Jump", now: "Sarah's meeting is done.",
      async run() {
        await lapse(at(11, 3, 11, 52));
        C.meet("mitchell");
        const note = "Wants to work less from 2027; the studio should run without her by then. College for both kids stays in the plan. Next: a work-optional plan, year by year.";
        const tasks = [{ t: "Work-optional plan, year by year", due: "Tue, Dec 8" }, { t: "Health and care review: Sarah and Vic", due: "Tue, Dec 8" }, { t: "Invite Vic to his own check-in", due: "Fri, Dec 4" }];
        const gap = "Her biggest concern, health for her and Vic, didn't come up. It's on Tuesday's list.";
        const log = () => {
          live("crm");
          if (C.view.pid !== "sarah") C.open("sarah");
          C.addEvent("sarah", { kind: "note", title: "Meeting note · Intro with Sarah", body: note, by: "Knomee" });
          const g = GEN, add = () => g === GEN && C.addEvent("sarah", { kind: "task", title: "3 tasks created", tasks, by: "Knomee" });
          if (KA.fast) add(); else setTimeout(add, 500);
          S.count.logged += 4;
        };
        const preview = card(`Intro with Sarah · from ${U.SRC.jump}`, `<p>${esc(note)}</p><ul class="todo">${tasks.map((t) => `<li>${esc(t.t)} <span class="muted">${esc(t.due)}</span></li>`).join("")}</ul><p class="gap">${I("kmark", { size: 13 })}${esc(gap)}</p>`);
        if (S.settings.writeBack === "auto") {
          await say(`<p>Logged Sarah's meeting in HubSpot: 1 note, 3 tasks.</p>` + preview, { reads: ["jump", "knomee", "hubspot"] });
          log();
          await hold(5000, "Sarah's notes logged in HubSpot.", [null, "Sarah's follow-up"]);
          return;
        }
        const m = await say(`<p>Notes and next steps from Sarah's meeting, ready to save in HubSpot:</p>` + preview + btns([{ k: "log", label: "Approve and save", pri: true }, { k: "always", label: "Save, and don't ask next time" }]), { reads: ["jump", "knomee", "hubspot"] });
        const b = await arm(m.querySelector('[data-k="log"]'), 5800, { scope: m.querySelectorAll(".sk-btns")[0] });
        if (b.dataset.k === "always") { S.settings.writeBack = "auto"; W.settings(); KA.fb.send("settings", { change: "write-back from chat", writeBack: "auto" }); }
        W.done(b, "Saved to HubSpot");
        log();
        await sleep(2200);
      },
    },
    {
      id: "sarah-follow", name: "A follow-up in her own words", now: "Time to follow up with Sarah.",
      async run() {
        await sleep(600);
        status("Time to follow up with Sarah.");
        const tabs = `<div class="angles" role="tablist">${ANGLES.map((a, i) => `<button type="button" role="tab" data-angle="${i}" aria-selected="${i === 0}">${i === 0 ? '<span class="star">★</span>' : ""}${esc(a.tab)}</button>`).join("")}</div>`;
        const prev = (a) => `<div class="angle-prev">${C.emailCard("Sarah Mitchell", a.subject, a.body)}<small>${I("kmark", { size: 11 })} Based on her ${esc(a.src)}</small></div>`;
        const m = await say(`<p>Your follow-up to Sarah. Five ways in, each from her own answers:</p>` + card("", tabs + `<div class="angle-box">${prev(ANGLES[0])}</div>` +
          btns([{ k: "write", label: "Write it", pri: true }, { act: "open", arg: "sarah", label: "Open in HubSpot" }])), { reads: ["knomee", "jump", "toolkit"], rate: "sarah-follow" });
        let pick = 0;
        m.querySelectorAll("[data-angle]").forEach((b) => b.addEventListener("click", () => {
          pick = +b.dataset.angle;
          m.querySelectorAll("[data-angle]").forEach((x) => x.setAttribute("aria-selected", x === b));
          const box = m.querySelector(".angle-box");
          box.innerHTML = prev(ANGLES[pick]);
          box.firstElementChild.classList.add("swap");
        }));
        const w = m.querySelector('[data-k="write"]');
        await arm(w, 6800, { hint: "Pick an angle, then Write it", record: () => pick, restore: (x) => { const t = m.querySelector(`[data-angle="${x}"]`); t && t.click(); } });
        m.querySelectorAll("[data-angle]").forEach((b) => (b.disabled = true));
        W.done(w, "Written");
        KA.fb.send("action", { action: "follow-up angle", detail: ANGLES[pick].tab });
        await composeAndSend("sarah", { subject: ANGLES[pick].subject, body: ANGLES[pick].body });
        C.moveDeal("mitchell", "Proposal");
        await hold(3000, "Follow-up sent to Sarah.", [at(11, 4, 9, 0), "the Watsons' review"]);
      },
    },
    {
      id: "watson-invites", name: "The Watsons' review invites", now: "The Watsons' review is in two weeks.",
      async run() {
        live("crm");
        if (C.view.page !== "board") { C.board(); await sleep(900); }
        await lapse(at(11, 4, 8, 30));
        C.moveDeal("rossi", "Meeting");
        await sleep(1600);
        await lapse(at(11, 4, 9, 0));
        C.sfOpen("watson");
        await sleep(1400);
        const [em, se] = watson.members;
        const inv = D.samples["eng-invite"];
        const txt = KA.fill(D.samples["dis-annual-text"], vars("Sebastian", { Day: "the 18th" }));
        const who = (p, tag, cls) => `<div class="mp-who"><span class="mp-av">${esc(p.name.split(" ").map((x) => x[0]).join(""))}</span><b>${esc(p.first)}</b><span class="tag ${cls}">${esc(tag)}</span></div>`;
        const m = await say(`<p><b>The Watsons'</b> review is in 2 weeks: Fri, Dec 18.</p>` + card("",
          `<div class="mplay">${who(em, "Engaged · KR " + em.kr, "good")}${play("eng-invite")}${C.emailCard(em.name, inv.subject, KA.fill(inv.body, vars("Emily")))}</div>` +
          `<div class="mplay">${who(se, "Attention · KR " + se.kr + " · quiet since May", "warn")}${play("dis-annual", "as a text")}${sms(se.name, "(720) 555-0188", txt)}</div>` +
          btns([{ k: "send", label: "Send both", pri: true }, { act: "sf", arg: "watson", label: "Open in Salesforce" }])), { reads: ["salesforce", "knomee", "toolkit"], rate: "watson-invites" });
        const b = await arm(m.querySelector('[data-k="send"]'), 6800);
        W.done(b, "Sent");
        live("crm");
        if (C.view.page !== "sf-rec" || C.view.hh !== "watson") C.sfOpen("watson");
        C.sfLog("watson", { kind: "email", title: "Email sent · " + inv.subject, body: "To Emily Watson · Pre-meeting invite" });
        await sleep(600);
        C.sfLog("watson", { kind: "text", title: "Text sent · Annual check-in", body: "To Sebastian Watson · from your business line" });
        S.count.emails++; S.count.texts++;
        await hold(3400, "Check-ins sent to Emily and Sebastian.", [at(11, 4, 9, 6), "Sebastian's reply"]);
      },
    },
    {
      id: "watson-back", name: "Sebastian checks back in", now: "Sebastian replied.",
      async run() {
        await lapse(at(11, 4, 9, 6));
        live("crm");
        if (C.view.page !== "sf-rec" || C.view.hh !== "watson") C.sfOpen("watson");
        C.sfLog("watson", { kind: "textin", title: "Text reply · Sebastian Watson", body: "Will do tonight." });
        S.replies.push({ ch: "text", min: 5 });
        await sleep(700);
        await say(`<p><b>Sebastian Watson</b> replied in 5 minutes. His first reply since May.</p>` + smsIn("Sebastian Watson", "Will do tonight.", "9:06 AM") +
          btns([{ act: "sf", arg: "watson", label: "Open in Salesforce" }]), { reads: ["texting", "salesforce"] });
        await hold(2800, "Sebastian replied in 5 minutes.", [at(11, 4, 20, 40), "the Watsons' check-ins"]);
        await lapse(at(11, 4, 20, 40));
        status("Both Watsons checked in.");
        C.sfLog("watson", { kind: "knomee", title: "Check-in finished · Emily Watson", body: "Mood: Great · KR 87" });
        S.replies.push({ ch: "email", min: 700 });
        C.setMember("watson", "emily", { last: "Dec 4" });
        await sleep(900);
        const after = watson.members[1].after;
        C.sfLog("watson", { kind: "knomee", title: "Check-in finished · Sebastian Watson", body: "Mood: " + after.mood + " · KR 65 → " + after.kr });
        C.setMember("watson", "sebastian", { mood: after.mood, kr: after.kr, last: "Dec 4" });
        W.notify("Knomee", "Sebastian Watson checked in. KR " + after.kr + ", engaged.");
        S.count.checkins += 2;
        await sleep(1400);
        await say(`<p><b>Both Watsons</b> checked in. Sebastian is back to Engaged.</p>` + card(`${I("calendar", { size: 15 })} Review brief · Fri, Dec 18`, scores([["Emily · KR", watson.members[0].kr, "Engaged"], ["Sebastian · KR", after.kr, "Engaged"]], "Sebastian: 65 → " + after.kr) +
          topAction(watson.top) + starters(watson.starters) + facts([
          ["Similarities", bullets(watson.similar.map(esc))],
          ["Differences", bullets(watson.differ.map(esc))],
          ["Sensitive topics", bullets(watson.sensitiveTopics.map(([t, how]) => `<b>${esc(t)}.</b> ${esc(how)}`))],
        ]) + btns([{ act: "sf", arg: "watson", label: "Open Watson Household" }, { href: watson.knomeeUrl, label: "Open Family Playbook" }])), { reads: ["knomee", "salesforce"], rate: "watson-brief" });
        S.count.briefs++;
        await hold(8000, null, [at(11, 7, 10, 0), "the week ahead"]);
      },
    },
    {
      id: "week", name: "The pipeline moves", now: "A few days go by.",
      async run() {
        live("crm");
        if (C.view.page !== "board") { C.board(); await sleep(900); }
        await lapse(at(11, 7, 10, 0));
        C.moveDeal("ray", "Closed won");
        C.sfAdd("ray", "Ray Household", C.deal("ray").amount);
        W.notify("Knomee", "Jorday Ray signed. $1.2M.");
        await sleep(1600);
        await lapse(at(11, 8, 11, 0));
        C.addEvent("sarah", { kind: "meet", title: "Meeting · Work-optional plan", body: "Sarah & Vic · 60 min · in person", by: "Alex Advisor" });
        C.meet("mitchell");
        C.moveDeal("dean", "Meeting");
        await sleep(1400);
        await lapse(at(11, 9, 10, 5));
      },
    },
    {
      id: "sarah-signed", name: "Sarah signs", now: "Sarah signed.", instant: true,
      async run() {
        if (C.view.page !== "board") { C.board(); await sleep(900); }
        live("crm");
        C.moveDeal("mitchell", "Closed won");
        const d = C.deal("mitchell"), days = Math.round((S.now - d.created) / 864e5);
        W.notify("Knomee", "Sarah Mitchell signed. " + E.money(d.amount) + ".");
        await sleep(1600);
        const tasks = [{ t: "Work-optional plan: wind-down from 2027", from: "HubSpot task" }, { t: "Health and care review: Sarah and Vic", from: "HubSpot task" }, { t: "Invite Vic to his own check-in", from: "Knomee" }];
        const head = `<p><b>Sarah Mitchell signed.</b> ${E.money(d.amount)}, ${days} days from first contact.</p>`;
        let m;
        if (S.settings.handoff === "auto") {
          m = await say(head + `<p>Setting up the Mitchell household in Salesforce.</p>`, { reads: ["hubspot", "knomee"], rate: "sarah-handoff" });
        } else {
          m = await say(head + `<p>Set up the Mitchell household in Salesforce?</p>` + btns([{ k: "sf", label: "Set up in Salesforce", pri: true }, { k: "always", label: "Set up, and don't ask me next time" }]), { reads: ["hubspot", "knomee"], rate: "sarah-handoff" });
          const b = await arm(m.querySelector('[data-k="sf"]'), 5600, { scope: m.querySelector(".sk-btns") });
          if (b.dataset.k === "always") { S.settings.handoff = "auto"; W.settings(); KA.fb.send("settings", { change: "handoff from chat", handoff: "auto" }); }
          W.done(b, "Setting up");
        }
        live("crm");
        await keep(C.sfCreate("mitchell", tasks));
        S.count.households++;
        W.addTo(m, btns([{ act: "sf", arg: "mitchell", label: "Open Mitchell Household" }]));
        await hold(5200, "Mitchell household set up in Salesforce.", [at(11, 11, 16, 0), "your two-week recap"]);
      },
    },
    {
      id: "recap", name: "Two-week recap", now: "Two weeks, done.",
      async run() {
        await lapse(at(11, 11, 16, 0));
        live("crm"); C.board();
        await sleep(1800);
        const st = C.stats(), s = S.settings, n = S.count;
        const next = {
          ready: () => { const r = E.readyToCall(); return ["Ready to call", r.length ? r.slice(0, 2).map((h) => `${esc(h.name)} ${U.kq(h.p.knomee.kq)}`).join(" ") : "Nobody new this week"]; },
          checkin: () => ["Check-ins", "Anna Abbot hasn't started hers"],
          follow: () => ["Follow-ups", "Emma Rossi, after Monday's meeting"],
          household: () => ["Reviews", "The Watsons, Fri, Dec 18"],
          cold: () => ["Gone quiet", "Nobody"],
          convert: () => ["Meetings to sign", `${st.avgMet} on average`],
        };
        /* What advisors log for compliance but never add up: how fast each channel got an answer */
        const took = (ch) => { const r = S.replies.filter((x) => x.ch === ch); if (!r.length) return null; const m = r.reduce((a, x) => a + x.min, 0) / r.length; return m < 60 ? Math.round(m) + " min" : Math.round(m / 60) + " hours"; };
        const answered = () => ["Answered in", [["Texts", took("text")], ["Emails", took("email")]].filter(([, v]) => v).map(([k, v]) => `${k}: <b>${v}</b>`).join(" · ")];
        const rows = s.priorities.filter((id) => !s.off.includes(id) && next[id]).slice(0, 3).map((id) => next[id]());
        const m = await say(`<p>Your two weeks.</p>` + card("", `<div class="recap">
            <div><b>${st.won}</b><small>new clients</small></div>
            <div><b>${E.money(st.amount)}</b><small>new assets</small></div>
            <div><b>${st.avgMet}</b><small>meetings to sign</small></div></div>
          <div class="did">${[[n.texts, "texts sent"], [n.emails, "emails written"], [n.checkins, "check-ins finished"], [n.logged, "notes and tasks logged"]].map(([k, l]) => `<span><b>${k}</b> ${l}</span>`).join("")}</div>
          ${facts([answered()].concat(rows))}` + btns([{ k: "fb", label: "Give feedback", pri: true }])), { reads: ["hubspot", "salesforce", "knomee"], rate: "recap" });
        const b = m.querySelector('[data-k="fb"]');
        b.addEventListener("click", () => KA.feedback.open(b));
        S.fbBtn = b;
      },
    },
  ];
  const FEEDHAS = (pid, kind) => C.hasEvent(pid, kind);

  /* ---------------- Step line: what's happening; hover opens it into a box with the next step */
  const guide = (() => {
    const line = () => $("#step");
    let timer = 0;
    const where = (el) => el.closest('.win[data-app="chat"]') ? (S.platform === "ms" ? "Teams" : "Slack") : el.closest(".sf") ? "Salesforce" : "HubSpot";
    const touch = () => !matchMedia("(hover: hover)").matches;
    const goTo = (to) => {
      if (!to) return "to continue";
      const [d, what] = to;
      if (!d) return `for ${esc(what)}`;
      const t = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
      return `to go to ${d.toDateString() === S.now.toDateString() ? t : d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + ", " + t} (${esc(what)})`;
    };
    const nextKey = (to) => (touch() ? `Tap <svg class="ki" viewBox="0 0 16 16" aria-label="Next"><path d="M3 2.8v10.4L10.5 8z" fill="currentColor"/><rect x="11.4" y="3" width="2" height="10" rx=".8" fill="currentColor"/></svg>` : `Press <kbd>→</kbd>`) + " " + goTo(to);
    function text() {
      const beat = BEATS[S.beat] || BEATS[0], now = S.nowOver || beat.now;
      if (S.done && S.fbBtn && !KA.feedback.sent()) return ["That's the story.", `Click <b>Give feedback</b> in ${S.platform === "ms" ? "Teams" : "Slack"}`];
      if (S.done) return ["That's the story.", `<b>Restart</b>, or try ${S.platform === "ms" ? "Slack" : "Teams"}`];
      if (S.lapsing) return [SKIP, "Just watch"];
      if (S.auto) return [now, "Just watch"];
      if (pend && pend.el) return [now, pend.hint ? `${esc(pend.hint)} in ${where(pend.el)}` : `Click <b>${esc(pend.el.textContent.trim())}</b> in ${where(pend.el)}`];
      if (pend) return [now, nextKey(pend.to)];
      return [now, "Just watch"];
    }
    function paint() {
      const bk = $("#btn-back");
      if (bk) bk.disabled = KA.fast || S.resolved < 1;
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
    const g = GEN;
    for (let i = 0; i < BEATS.length; i++) {
      /* Until a beat's clock jump lands, say so rather than give its news away */
      S.beat = i; S.moment = BEATS[i].id; S.nowOver = BEATS[i].instant ? null : SKIP; guide.refresh();
      $(".os-prog span").style.width = (i / (BEATS.length - 1)) * 100 + "%";
      KA.fb.renderPins && KA.fb.renderPins();
      try { await BEATS[i].run(); } catch (e) { console.error(e); }
      if (g !== GEN) return;
    }
    $(".os-prog span").style.width = "100%";
    landed();
    S.done = true; guide.refresh();
    nextBtn().disabled = true;
    $("#btn-restart").classList.add("ready");
    if (S.fbBtn && !KA.feedback.sent()) {
      S.fbBtn.classList.add("cue");
      setTimeout(() => g === GEN && KA.tour && KA.tour.point(S.fbBtn, "Feedback", "Click <b>Give feedback</b>. Two minutes.", "ka_toured_fb"), 900);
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
    W.suggest(["Who should I call next?", "What should I send Anna?", "How fast am I converting?"]);
    document.querySelectorAll("[data-platform]").forEach((b) => b.addEventListener("click", () => setPlatform(b.dataset.platform)));
    setPlatform(S.platform);
    setAuto(S.auto);
    $("#btn-play").addEventListener("click", () => setAuto(!S.auto));
    $("#btn-next").addEventListener("click", () => pend && pend.fire());
    $("#btn-back").addEventListener("click", back);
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
      else if (e.key === "ArrowLeft") { e.preventDefault(); back(); }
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

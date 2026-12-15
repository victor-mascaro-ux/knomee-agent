/* ------------------------------------------------------------------
   The moments: "a day with your Knomee agent". Each moment shows WHERE
   the agent appears (the surface), WHAT it says (computed by the
   engine), and WHY it chose that moment (the side panel).
   ------------------------------------------------------------------ */
window.KA = window.KA || {};

(function () {
  const E = KA.engine, U = KA.ui, B = KA.blocks, esc = U.esc, chip = U.chip;
  const N = () => U.names();
  const set = () => KA.state.settings;

  /* "How did the agent decide?": closed until someone is curious */
  const why = (rows) =>
    `<details class="why"><summary>${KA.icon("info", { size: 14 })} How did the agent decide?</summary><div class="why-chain">${rows.map(([k, v], i) => `<div class="why-step" style="--j:${i}"><b>${k}</b><p>${v}</p></div>`).join("")}</div></details>`;

  /* Title + one line telling people what to try */
  const head = (m, hint) => `<header class="m-head"><div class="m-time">${esc(m.t)}</div><h1>${m.title}</h1>${hint ? `<p class="m-hint"><span class="m-hint-ic">${KA.icon("arrowRight", { size: 13 })}</span><span>${hint}</span></p>` : ""}</header>`;

  /* ---------- Morning brief sections (order follows the advisor's priorities) */
  const BRIEF = {
    ready: () => { const r = E.readyToCall(); return { n: r.length, html: `<h3>${KA.icon("target")} Call today <span class="muted small">(${r.length} ready, KQ ${set().threshold}+)</span></h3><div class="blk">${B.readyList(r, { max: 3 })}</div>` }; },
    meeting: () => { const m = E.meetingsToday(); return { n: m.length, html: `<h3>${KA.icon("calendar")} Today's prospect meetings</h3><div class="blk">${m.map((h) => `<div class="person-row"><div><div class="nm">${esc(h.lead.crm.meeting.time)} · ${esc(h.name)}</div><div class="sub">Both partners did Knomee. They differ on what the acquisition money is for.</div></div><div>${U.actions([{ label: "Open brief", act: "goto", arg: "prep", primary: true }])}</div></div>`).join("") || "<p>No prospect meetings today.</p>"}</div>` }; },
    cold: () => ({ n: E.goingCold().length, html: `<h3>${KA.icon("warn")} Promise to keep</h3><div class="blk">${B.cold()}</div>` }),
    household: () => { const c = E.compareHousehold("raman"), st = E.stats(); return { html: `<h3>${KA.icon("house")} Households</h3><div class="blk"><p><b>Priya & Dev Raman</b> agree on ${c.agreeCount} of ${c.rows.length} things. The gap: when to stop working.</p><p class="small muted" style="margin:0">Couples who both do Knomee close in ${st.both.days} days, not ${st.single.days}.</p></div>` }; },
    convert: () => ({ html: `<h3>${KA.icon("clock")} Time to convert</h3><div class="blk">${B.convertBars()}</div>` }),
    handoff: () => ({ html: `<h3>${KA.icon("bolt")} Handoffs</h3><div class="blk"><p><b>Thomas & Grace Whitfield</b> should sign today. I'll carry their context into Salesforce. <span class="tag warn">DAF before Dec 31</span></p></div>` }),
    events: () => ({ html: `<h3>${KA.icon("bell")} Life events & money in motion</h3><div class="blk">${B.events()}</div>` }),
    activation: () => ({ html: `<h3>${KA.icon("mail")} Unfinished Adventures</h3><div class="blk">${B.activation()}</div>` }),
    pipeline: () => ({ html: `<h3>${KA.icon("chart")} Pipeline</h3><div class="blk">${B.pipeline()}</div>` }),
  };

  /* The 5 steps every moment runs (How it works) */
  const HOW = [
    ["bell", "Listen", "Waits for a moment: an Adventure finished, a deal closed, a meeting soon, 14 quiet days."],
    ["user", "Match", "Same email in Knomee, HubSpot and Salesforce means same person, same household."],
    ["target", "Decide", "Plain rules plus each advisor's priorities. No AI guessing about what matters."],
    ["chat", "Write", "Claude turns the facts into a short message or a draft."],
    ["lock", "Check", "Never messages clients. CRM writes follow the advisor's setting. Everything is logged."],
  ];

  KA.MOMENTS = [
    /* ================================================================ */
    {
      id: "welcome", icon: "house", nav: "Welcome", t: "Start", group: "Start",
      render() {
        const me = KA.fb.me();
        return `<div class="hero">${KA.icon("kmark", { cls: "hero-mark", size: 340 })}
            <h1>No new dashboard. Knomee comes to you.</h1>
            <p>The right insight at the right moment, inside the tools advisors already use.</p>
            <form id="welcome-form" class="start-card">
              <div class="field"><label for="w-name">Your name</label><input id="w-name" required value="${esc(me.name || "")}" autocomplete="name"></div>
              <div class="field"><label for="w-role">Role</label><select id="w-role">${["Financial advisor", "Firm leader / operations", "Marketing / growth", "Knomee team", "Other"].map((r) => `<option ${me.role === r ? "selected" : ""}>${r}</option>`).join("")}</select></div>
              <div class="field"><label for="w-firm">Firm <span class="muted">(optional)</span></label><input id="w-firm" value="${esc(me.firm || "")}" autocomplete="organization"></div>
              <button class="btn primary" type="submit">Start <span class="arr">${KA.icon("arrowRight", { size: 15 })}</span></button>
            </form>
            <p class="fine">About 10 minutes · fictional data · rate and comment as you go. Your feedback goes to the Knomee team.</p>
          </div>`;
      },
      after(el) {
        el.querySelector("#welcome-form").addEventListener("submit", (e) => {
          e.preventDefault();
          KA.fb.setMe({ name: el.querySelector("#w-name").value.trim(), role: el.querySelector("#w-role").value, firm: el.querySelector("#w-firm").value.trim() });
          KA.fb.send("start", {});
          KA.app.go("setup");
        });
      },
    },

    /* ================================================================ */
    {
      id: "setup", icon: "plus", nav: "2-minute setup", t: "Day 0", group: "A day with your agent", rate: true,
      title: "Set up in 2 minutes",
      render() {
        const done = KA.state.setupDone || {};
        const app = N().chat;
        return head(this, `Click 1 and 2, then answer the agent below.`) +
          `<div class="steps">
            <div class="step ${done.app ? "done" : ""}"><div class="num">${done.app ? KA.icon("check", { size: 12 }) : 1}</div><div class="who">Firm · 1 min</div><h4>Add Knomee to ${esc(app)}</h4>
              <button class="btn sm ${done.app ? "on" : "primary"}" data-act="setup-step" data-arg="app">${done.app ? "Added " + KA.icon("check", { size: 12 }) : "Add to " + esc(app)}</button></div>
            <div class="step ${done.crm ? "done" : ""}"><div class="num">${done.crm ? KA.icon("check", { size: 12 }) : 2}</div><div class="who">Firm · 1 min</div><h4>Connect HubSpot & Salesforce</h4>
              <button class="btn sm ${done.crm ? "on" : "primary"}" data-act="setup-step" data-arg="crm">${done.crm ? "Connected " + KA.icon("check", { size: 12 }) : "Connect"}</button></div>
            <div class="step ${done.chat ? "done" : ""}"><div class="num">${done.chat ? KA.icon("check", { size: 12 }) : 3}</div><div class="who">Advisor · 2 min</div><h4>Tell the agent what matters</h4>
              <span class="small muted">Chat below ↓</span></div>
          </div>
          <div class="m-body"><div>${U.chat({ id: "setup-msgs", title: "Knomee Agent", messages: "", auto: true })}</div>
          ${why([
            ["The firm", "Approves 1 app. Signs in to 2 CRMs. Builds nothing."],
            ["Knomee", "Hosts the agent and keeps the connections working."],
            ["Same settings", "This chat and the Settings page change the same things."],
          ])}</div>`;
      },
      after() { KA.chat.setup("setup-msgs"); },
    },

    /* ================================================================ */
    {
      id: "brief", icon: "sun", nav: "Morning brief", t: "7:30 AM", rate: true,
      title: "A morning brief in <i>your</i> order",
      render() {
        const pr = E.activePriorities().slice(0, 4);
        const parts = pr.map((p) => BRIEF[p.id]());
        const r = E.readyToCall().length, mt = E.meetingsToday().length, pc = E.goingCold().filter((x) => x.promise).length;
        const subject = `Today: ${r} ${r === 1 ? "person" : "people"} to call, ${mt} meeting to prep, ${pc} promise to keep`;
        const body = `<p>Good morning ${esc(KA.CONFIG.advisor.first)}. Your order today: <b>${pr.map((p) => esc(p.short)).join(" → ")}</b>.</p>
          ${parts.map((x) => x.html).join("")}
          <div class="foot">Reply “more” or “less” to tune me. ${chip("knomee")}${chip("hubspot")}${chip("salesforce")}${chip("calendar")}</div>`;
        return head(this, `Reorder your priorities in <a href="#/settings">Settings</a>, then come back.`) +
          `<div class="m-body"><div>${U.email({ subject: esc(subject), time: "Today 7:30 AM", body })}</div>
          ${why([
            ["When", `${esc(set().briefTime)}, before your first meeting.`],
            ["Order", E.activePriorities().slice(0, 4).map((p, i) => `${i + 1}. ${esc(p.short)}`).join("<br>")],
            ["Guardrail", "Buttons make <b>drafts</b>. Nothing sends itself."],
          ])}</div>`;
      },
    },

    /* ================================================================ */
    {
      id: "alert", icon: "target", nav: "Ready-now alert", t: "8:55 AM", rate: true,
      title: "A hot referral just finished Knomee",
      render() {
        const p = E.person("marcus"), k = p.knomee, c = p.crm;
        const off = !set().realtime;
        const card = U.card({
          title: `${KA.icon("target")} ${esc(p.name)} just finished his Knomee Adventure ${U.kq(k.kq)}`,
          html: `<p>Most ready of all your prospects. Not contacted yet. <b>Call today.</b></p>
            <dl class="facts">
              <dt>Who</dt><dd>${esc(p.age)} · ${esc(p.occupation)} · ${esc(p.location)} ${chip("enrich")}</dd>
              <dt>Came from</dt><dd>Referred by ${esc(c.referredBy)} ${chip("hubspot")}</dd>
              <dt>What he wants</dt><dd><span class="quote">“${esc(k.concern)}”</span> ${chip("knomee")}</dd>
              <dt>Best opener</dt><dd>${esc(k.playbook[2])} ${chip("knomee", "Prospect Playbook")}</dd>
            </dl>`,
          actions: [
            { label: "Draft intro email", act: "draft", arg: "marcus", primary: true },
            { label: "Hold 20 min on my calendar", act: "log", arg: "Held 12:30–12:50 PM for a call with Marcus" },
            { label: "Log in HubSpot", act: "log", arg: "Logged in HubSpot: Knomee completed, KQ 91" },
            { label: "Not now", act: "log", arg: "Snoozed until tomorrow's brief" },
          ],
        });
        const seed = U.msg("agent", card, "8:55 AM");
        return head(this, `Click a button on the alert, or ask about Marcus.`) +
          (off ? `<div class="callout warn" style="margin-bottom:12px">Real-time alerts are <b>off</b>, so this would wait for tomorrow's brief. <a href="#/settings">Turn on</a></div>` : "") +
          `<div class="m-body"><div>${U.chat({ id: "alert-msgs", messages: seed, composer: true, auto: true })}</div>
          ${why([
            ["Trigger", "Marcus finished his Adventure at 8:52."],
            ["Checks", `KQ 91, above your bar (${set().threshold}). You're free. Nobody has called him.`],
            ["The join", `${chip("hubspot", "a referral")} + ${chip("knomee", "wants someone to “just own it”")} = call today.`],
          ])}</div>`;
      },
      after() { KA.chat.mount("alert-msgs", ["What did the Wallaces say about him?", "Why is his KQ so high?", "Draft an email to Marcus", "Stop real-time alerts"]); },
    },

    /* ================================================================ */
    {
      id: "prep", icon: "calendar", nav: "Meeting prep", t: "10:00 AM", rate: true,
      title: "Meeting in 30 minutes: your 60-second brief",
      render() {
        const cal = N().cal;
        const event = `<div class="card" style="display:flex;gap:12px;align-items:center;margin:0 0 10px"><div style="width:4px;align-self:stretch;background:#5b5fc7;border-radius:2px"></div>
          <div><div class="small muted">${esc(cal)} · simulated</div><b>10:30–11:15 · Intro meeting: Raman household</b><div class="small">Attendees: Priya Raman, Dev Raman, you · Knomee brief attached</div></div></div>`;
        return head(this, `See where Priya and Dev <b>differ</b>, then open each section.`) +
          `<div class="m-body"><div>${event}${U.chat({ id: "prep-msgs", messages: U.msg("agent", B.meetingBrief("raman"), "10:00 AM"), composer: true, auto: true })}</div>
          ${why([
            ["Trigger", "A prospect meeting in 30 minutes on your calendar."],
            ["The join", "Two Knomee profiles, one per partner, plus HubSpot."],
            ["Firm playbook", set().firmPlaybook ? `On: ${esc(KA.CONFIG.firm)}'s talking points included.` : "Off."],
          ])}</div>`;
      },
      after() { KA.chat.mount("prep-msgs", ["What did they ask in Knomee?", "Why is Dev's KQ lower?", "Compare Priya and Dev", "Log my meeting notes"]); },
    },

    /* ================================================================ */
    {
      id: "handoff", icon: "bolt", nav: "Prospect → client handoff", t: "1:15 PM", rate: true,
      title: "Signed! The context comes along",
      render() {
        const wb = set().writeBack;
        const synced = KA.state.handoffSynced || wb === "notes";
        const view = KA.state.handoffView || "with";
        const t = E.person("thomas"), g = E.person("grace");
        const hs = U.hubspot({
          title: "Deal: Whitfield household", stageIdx: 5, won: true,
          left: `<b>Thomas & Grace Whitfield</b><div class="small muted">Naperville, IL</div><div style="margin-top:8px" class="small">Source: Webinar<br>Owner: ${esc(KA.CONFIG.advisor.first)}<br>Amount: <b>$3.2M</b></div>`,
          main: `<div><span class="tag good">Closed won · today 1:12 PM</span> <span class="small muted">41 days · 9 touches · 3 meetings</span></div>
            <div class="small" style="margin-top:8px"><b>Notes from the prospect phase</b><ul>${t.crm.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></div>`,
        });
        let agentMsg;
        if (!synced && wb !== "never") {
          agentMsg = U.card({ title: KA.icon("bolt") + " The Whitfields signed!", html: `<p>Set them up in Salesforce?</p>
            <ul><li>Household + 2 clients</li><li><b>Knomee context</b>, in their words</li><li><b>4 tasks</b> from your notes (DAF <b>before Dec 31</b>)</li></ul>`,
            actions: [{ label: "Approve & sync to Salesforce", act: "handoff-sync", primary: true }, { label: "Not yet", act: "log", arg: "OK. I'll remind you tomorrow." }] });
        } else if (wb === "never") {
          agentMsg = U.card({ title: KA.icon("bolt") + " The Whitfields signed!", html: `<p>You said never write to your CRM. Here's a summary to paste.</p>`, actions: [{ label: "Copy summary", act: "log", arg: "Summary copied" }] });
        } else {
          agentMsg = U.card({ title: KA.icon("check") + " Synced the Whitfields to Salesforce", html: `<p>Done: household, 2 clients, context and 4 tasks. I flagged the <b>Dec 31</b> deadline.</p>`, actions: [{ label: "Notify onboarding team", act: "log", arg: "Posted in the onboarding channel" }] });
        }
        const withAgent = synced && view === "with";
        const sfLeft = withAgent
          ? `<div class="sf-card"><h4>Household members</h4>
              <div class="small"><b>Thomas Whitfield</b> · 63 · retiring in 18 months ${U.kq(t.knomee.kq)}</div>
              <div class="small" style="margin-top:4px"><b>Grace Whitfield</b> · 61 · nonprofit board chair ${U.kq(g.knomee.kq)}</div>
              <div class="callout" style="margin-top:10px"><b>Next generation:</b> daughter Emma (34) just opened her own physical-therapy practice. ${chip("hubspot", "from your notes")}
                <div class="actions"><button class="act" data-act="log" data-arg="Draft invitation for Emma saved (Activation toolkit: Next-generation invitation)">Invite Emma to Knomee</button></div></div></div>
            <div class="sf-card" style="margin-top:12px"><h4>Onboarding tasks <span class="tag">4</span></h4>
              <div class="task"><input type="checkbox" aria-label="done"><div><b>Open donor-advised fund</b><div class="small muted">“Wants the DAF opened BEFORE Dec 31”</div></div><span class="tag bad">Dec 31</span></div>
              <div class="task"><input type="checkbox" aria-label="done"><div><b>Intro to estate attorney</b><div class="small muted">Promised during sales</div></div><span class="tag warn">End of month</span></div>
              <div class="task"><input type="checkbox" aria-label="done"><div><b>Set quarterly in-person reviews</b><div class="small muted">Thomas's preference</div></div><span class="tag">Next week</span></div>
              <div class="task"><input type="checkbox" aria-label="done"><div><b>Family giving conversation</b><div class="small muted">Grace: giving must not risk retirement</div></div><span class="tag">30 days</span></div></div>`
          : `<div class="sf-card"><h4>Household members</h4><div class="small">Thomas Whitfield<br>Grace Whitfield</div><div class="small muted" style="margin-top:6px">123 Main St, Naperville, IL</div></div>
             <div class="sf-card" style="margin-top:12px"><h4>Onboarding tasks <span class="tag">0</span></h4><div class="sf-empty">No tasks. The promises are stuck in HubSpot.</div></div>`;
        const sfRight = withAgent
          ? `<div class="sf-card knomee"><h4><span class="kav" style="--s:22px">${KA.icon("kmark")}</span> Knomee context <span class="small muted" style="font-weight:400">synced today from Knomee + HubSpot</span></h4>
              <div class="sec" style="border:0;padding-top:0;margin-top:0"><b class="small muted">WHY THEY CHOSE US</b><p class="small">“Retiring with purpose” webinar. Signed in 41 days. Both did Knomee.</p></div>
              <div class="sec"><b class="small muted">WHAT MATTERS, IN THEIR WORDS</b><div class="quote">Thomas: “${esc(t.knomee.concern)}”</div><div class="quote">Grace: “${esc(g.knomee.concern)}”</div></div>
              <div class="sec"><b class="small muted">GOALS</b><ul class="small">${t.knomee.goals.map((x) => `<li>${esc(x.t)} <span class="muted">(${esc(x.when)})</span></li>`).join("")}</ul></div>
              <div class="sec"><b class="small muted">HOW TO WORK WITH THEM</b><p class="small">Grace: email, mornings. Thomas: in person, quarterly. Start with giving, not returns.</p></div>
              <div class="sec"><b class="small muted">WATCH FOR</b><p class="small">Grace fears giving could hurt retirement.</p></div></div>`
          : `<div class="sf-card"><h4>Knomee context</h4><div class="sf-empty">Empty. Onboarding starts from zero.</div></div>`;
        const toggle = synced ? `<div class="seg" role="group" aria-label="Compare" style="margin:10px 0"><button data-act="handoff-view" data-arg="without" aria-pressed="${view === "without"}">Without the agent</button><button data-act="handoff-view" data-arg="with" aria-pressed="${view === "with"}">With the agent</button></div>` : "";
        return head(this, `Approve the sync, then flip <b>Without / With the agent</b>.`) +
          `<div class="m-body"><div>${hs}<div class="flow-arrow">↓ deal closed</div>
            ${U.chat({ id: "handoff-msgs", messages: U.msg("agent", agentMsg, "1:15 PM") }).replace('class="chat"', 'class="chat" style="height:auto;min-height:0"').replace('<div class="msgs"', '<div class="msgs" style="overflow:visible"')}
            <div class="flow-arrow">↓ ${synced ? "what onboarding sees" : "Salesforce today"}</div>${toggle}
            ${U.salesforce({ name: "Whitfield Household", fields: [["Total assets", "$3.2M"], ["Client since", "Today"], ["Advisor", KA.CONFIG.advisor.first + " Lee"], ["Segment", withAgent ? "Legacy & Giving" : "–"]], left: sfLeft, right: sfRight })}
          </div>
          ${why([
            ["Trigger", "HubSpot deal: <b>Closed won</b>, 1:12 PM."],
            ["Your setting", wb === "ask" ? "“Always ask me first”" : wb === "notes" ? "“Log automatically”" : "“Never write”"],
            ["Guardrail", "Every task links to the note it came from."],
          ])}</div>`;
      },
    },

    /* ================================================================ */
    {
      id: "nudges", icon: "mail", nav: "Nudges", t: "3:00 PM", rate: true,
      title: "Who's slipping, and what to send",
      render() {
        const ben = E.person("ben");
        const msgs =
          U.msg("agent", U.card({ title: KA.icon("warn") + " Aisha Okafor is going cold", html: B.cold() }), "3:00 PM") +
          U.msg("agent", U.card({ title: KA.icon("mail") + " Hannah Kim stopped halfway through Knomee", html: B.activation() }), "3:00 PM") +
          U.msg("agent", U.card({ title: `${KA.icon("clock")} Not yet: ${esc(ben.name)} ${U.kq(ben.knomee.kq)}`, html: `<p>${chip("knomee", ben.knomee.niche)} Not ready for a call yet.</p><p class="small">Send the <b>Cash-flow clarity one-pager</b>. I'll tell you when that changes.</p>`, actions: [{ label: "Preview email", act: "draft", arg: "ben", primary: true }] }), "3:00 PM");
        return head(this, `Preview an email the agent wrote for you.`) +
          `<div class="m-body"><div>${U.chat({ id: "nudge-msgs", messages: msgs, composer: true, auto: true })}</div>
          ${why([
            ["When", "Daily, in a free slot on your calendar."],
            ["Rules", "Cold: KQ 70+, silent 14 days. Stalled: 7+ days. Not yet: KQ under 60."],
            ["Content", "From Knomee's Activation toolkit, personalized."],
          ])}</div>`;
      },
      after() { KA.chat.mount("nudge-msgs", ["Who else is going cold?", "What should I send Hannah?", "Remind me tomorrow", "Draft an email to Aisha"]); },
    },

    /* ================================================================ */
    {
      id: "weekly", icon: "chart", nav: "Weekly growth recap", t: "Fri 4:00 PM", rate: true,
      title: "Friday: what's converting",
      render() {
        const st = E.stats(), pl = E.pipeline();
        const tiles = [["1", "new client this week", "Whitfield household · $3.2M"], [st.withK.days + " days", "median time to convert with Knomee", "vs " + st.without.days + " without"], [E.money(pl.expected), "expected new assets this quarter", pl.households.length + " households in pipeline"]];
        const body = `<p>Happy Friday ${esc(KA.CONFIG.advisor.first)}!</p>
          <div class="grid2" style="grid-template-columns:repeat(3,1fr)">${tiles.map(([a, b, c]) => `<div class="blk" style="margin:0"><div class="tile-n" data-count>${esc(a)}</div><div class="small">${esc(b)}</div><div class="small muted">${esc(c)}</div></div>`).join("")}</div>
          <h3>${KA.icon("clock")} Time to convert</h3><div class="blk"><p><b>${st.faster}% faster</b> when they finish Knomee first.</p>${B.convertBars()}</div>
          <h3>${KA.icon("house")} Household groups: who converts best</h3><div class="blk">${B.groups()}
            <div class="callout" style="margin-top:10px">${KA.icon("megaphone")} <b>Market to:</b> ${esc(st.niches[0].niche)} and ${esc(st.niches[1].niche)} households.</div></div>
          <h3>${KA.icon("chart")} Pipeline</h3><div class="blk">${B.pipeline()}</div>
          <div class="foot">Demo data. ${chip("knomee")}${chip("hubspot")}${chip("salesforce")}</div>`;
        return head(this, `Hover the bars and the table.`) +
          `<div class="m-body"><div>${U.email({ subject: "Your week in growth: 1 new client, 2 groups to focus on", time: "Friday 4:00 PM", body })}</div>
          ${why([
            ["When", set().weekly ? "Fridays, 4:00 PM." : "Recap is <b>off</b>. This is a preview."],
            ["How", "12 months of closed deals, joined with Knomee profiles."],
            ["Honest", "Medians and group sizes. No fake trends."],
          ])}</div>`;
      },
    },

    /* ================================================================ */
    {
      id: "ask", icon: "chat", nav: "Ask anything", t: "Anytime", rate: true,
      title: "Just ask",
      render() {
        const intro = U.msg("agent", `<p>Hi ${esc(KA.CONFIG.advisor.first)}! Ask me anything about your prospects. Or tell me what to change.</p>`, "Now");
        return head(this, `Pick a suggestion, or ask what you'd really want to know.`) +
          `<div class="m-body"><div>${U.chat({ id: "ask-msgs", messages: intro, composer: true, tall: true })}</div>
          ${why([
            ["Here", "Scripted answers from demo data."],
            ["For real", "Claude reads the same data and cites sources."],
            ["Your questions", "Logged, so we learn what advisors ask."],
          ])}</div>`;
      },
      after() {
        KA.chat.mount("ask-msgs", ["Who should I call today?", "Compare the Ramans", "How long does it take to convert?", "Which households convert best?", "Who's going cold?", "What's in my pipeline?", "Tell me about Omar", "Focus on households", "Only call KQ 80+"]);
      },
    },

    /* ================================================================ */
    {
      id: "settings", icon: "sliders", nav: "Settings", t: "Customize", group: "Make it yours", rate: true,
      title: "Make it yours",
      render() {
        const s = set();
        const prio = s.priorities.map((id, i) => {
          const it = KA.INSIGHTS.find((x) => x.id === id), off = s.off.includes(id);
          return `<div class="prio-item ${off ? "off" : ""}" data-id="${id}"><span class="n">${off ? "–" : s.priorities.filter((x) => !s.off.includes(x)).indexOf(id) + 1}</span><span class="pi">${KA.icon(it.icon, { size: 18 })}</span>
            <span class="lbl"><b>${esc(it.label)}</b></span>
            <span class="mv"><button data-act="prio-up" data-arg="${id}" aria-label="Move ${esc(it.short)} up" ${i === 0 ? "disabled" : ""}>${KA.icon("chevronUp", { size: 12 })}</button><button data-act="prio-down" data-arg="${id}" aria-label="Move ${esc(it.short)} down" ${i === s.priorities.length - 1 ? "disabled" : ""}>${KA.icon("chevronDown", { size: 12 })}</button></span>
            <label class="switch"><input type="checkbox" data-set="toggle-insight" data-arg="${id}" ${off ? "" : "checked"} aria-label="Show ${esc(it.short)}"><span></span></label></div>`;
        }).join("");
        const r = E.readyToCall();
        const conn = [["knomee", "Knomee", "#240446", "k"], ["hubspot", "HubSpot", "#e8743b", "H"], ["salesforce", "Salesforce", "#1b96ff", "S"], ["calendar", N().cal, "#1c7a43", "C"], ["redtail", "Redtail", "#b42318", "R"], ["wealthbox", "Wealthbox", "#0e7c86", "W"]]
          .map(([id, name, color, l]) => `<div><span class="ic" style="background:${color}">${id === "knomee" ? KA.icon("kmark", { size: 18 }) : l}</span><div><b>${esc(name)}</b><div class="st ${s.connected[id] ? "ok" : ""}">${s.connected[id] ? "Connected" : "Not connected"}</div></div>${s.connected[id] ? "" : `<button class="btn sm" data-act="connect" data-arg="${id}">Connect</button>`}</div>`).join("");
        return head(this, `Change anything. The preview on the right updates live.`) +
          `<div class="m-body"><div>
            <div class="panel"><h3>Goal this quarter</h3>
              <div class="radio-cards">${[["more", "Convert more", ""], ["faster", "Convert faster", ""], ["households", "Grow households", ""], ["fit", "Better-fit prospects", ""]].map(([v, a, b]) => `<label><input type="radio" name="goal" value="${v}" data-set="goal" ${s.goal === v ? "checked" : ""}><b>${a}</b>${b}</label>`).join("")}</div></div>
            <div class="panel"><h3>What matters most</h3><p class="desc">Top = first in your brief.</p><div class="prio">${prio}</div></div>
            <div class="panel"><h3>“Ready to call” means</h3>
              <div class="row"><div class="lbl"><b>Ping me at KQ <span id="thr-val">${s.threshold}</span></b><span id="thr-count">${r.length} household${r.length === 1 ? "" : "s"} qualify right now</span></div><input type="range" min="50" max="95" step="1" value="${s.threshold}" data-set="threshold" aria-label="Readiness threshold"></div></div>
            <div class="panel"><h3>When to reach you</h3>
              <div class="row"><div class="lbl"><b>Real-time alerts</b><span>Never during meetings</span></div><label class="switch"><input type="checkbox" data-set="realtime" ${s.realtime ? "checked" : ""} aria-label="Real-time alerts"><span></span></label></div>
              <div class="row"><div class="lbl"><b>Morning brief</b><span>In ${esc(N().mail)} and ${esc(N().chat)}</span></div><select data-set="briefTime" aria-label="Morning brief time">${["6:30 AM", "7:30 AM", "8:00 AM", "8:30 AM", "Off"].map((t) => `<option ${s.briefTime === t ? "selected" : ""}>${t}</option>`).join("")}</select></div>
              <div class="row"><div class="lbl"><b>Friday growth recap</b></div><label class="switch"><input type="checkbox" data-set="weekly" ${s.weekly ? "checked" : ""} aria-label="Weekly recap"><span></span></label></div></div>
            <div class="panel"><h3>Writing to your CRM</h3>
              <div class="radio-cards">${[["ask", "Ask me first", ""], ["notes", "Log automatically", ""], ["never", "Never write", ""]].map(([v, a, b]) => `<label><input type="radio" name="wb" value="${v}" data-set="writeBack" ${s.writeBack === v ? "checked" : ""}><b>${a}</b>${b}</label>`).join("")}</div></div>
            <div class="panel"><h3>Firm playbook</h3>
              <div class="row"><div class="lbl"><b>Use ${esc(KA.CONFIG.firm)}'s talking points</b></div><label class="switch"><input type="checkbox" data-set="firmPlaybook" ${s.firmPlaybook ? "checked" : ""} aria-label="Firm playbook"><span></span></label></div></div>
            <div class="panel"><h3>Connected systems</h3><div class="conn">${conn}</div></div>
            <p style="margin-top:12px"><button class="btn" data-act="reset-settings">Reset to defaults</button></p>
          </div>
          <aside class="m-why"><h3><span class="live-dot"></span> Live preview</h3>
            <div class="why-row"><b>Your brief leads with</b><p>${E.activePriorities().slice(0, 4).map((p, i) => `${i + 1}. ${esc(p.label)}`).join("<br>")}</p></div>
            <div class="why-row"><b>Ready to call right now</b><p>${r.map((h) => esc(h.name) + " (" + h.p.knomee.kq + ")").join("<br>") || "Nobody at this bar"}</p></div>
            <div class="why-row"><b>Pings</b><p>${s.realtime ? "Real-time + " : ""}${s.briefTime === "Off" ? "no brief" : "brief at " + esc(s.briefTime)}${s.weekly ? " + Friday recap" : ""}</p></div>
            <div class="why-row"><p><a href="#/brief">See the brief →</a></p></div>
          </aside></div>`;
      },
      after(el) {
        el.querySelectorAll("[data-set]").forEach((inp) => {
          const ev = inp.type === "range" ? "input" : "change";
          inp.addEventListener(ev, () => {
            const s = set(), k = inp.dataset.set;
            if (k === "toggle-insight") { const id = inp.dataset.arg; s.off = inp.checked ? s.off.filter((x) => x !== id) : [...s.off, id]; }
            else if (k === "threshold") { s.threshold = +inp.value; el.querySelector("#thr-val").textContent = s.threshold; const n = E.readyToCall().length; el.querySelector("#thr-count").textContent = n + " household" + (n === 1 ? "" : "s") + " qualify right now"; KA.motion.bump(el.querySelector("#thr-count")); KA.app.saveSettings(true); clearTimeout(KA._thr); KA._thr = setTimeout(() => KA.app.rerender(), 500); return; }
            else if (inp.type === "checkbox") s[k] = inp.checked;
            else s[k] = inp.value;
            KA.app.saveSettings(true); KA.app.rerender(); KA.app.toast("Saved");
          });
        });
      },
    },

    /* ================================================================ */
    {
      id: "how", icon: "info", nav: "How it works", t: "Behind", group: "For the Knomee team",
      title: "How it works",
      render() {
        return head(this, `Click each step.`) +
          `<div class="panel how">
            <div class="how-flow">
              <div class="how-end"><b>Reads</b>${chip("knomee")}${chip("hubspot")}${chip("salesforce")}${chip("calendar")}</div>
              <div class="how-steps">${HOW.map(([ic, t], i) => `<button type="button" class="how-step" data-how="${i}" aria-pressed="${i === 0}" style="--j:${i}"><span class="how-ic">${KA.icon(ic, { size: 18 })}</span><b>${i + 1}. ${t}</b></button>`).join("")}</div>
              <div class="how-end"><b>Shows up in</b><span class="chip plain">Teams / Slack</span><span class="chip plain">Outlook / Gmail</span><span class="chip plain">The CRM</span><span class="chip plain">AI assistant</span></div>
            </div>
            <div class="how-detail" aria-live="polite" data-how-detail>${HOW[0][2]}</div>
          </div>
          <div class="compare">
            <div class="panel who-card"><h3>The firm</h3><p class="big">3 clicks</p><ul><li>Approve the app</li><li>Sign in to the CRMs</li><li>Add talking points (optional)</li></ul></div>
            <div class="panel who-card knomee-card"><h3>Knomee</h3><p class="big">Everything else</p><ul><li>Hosts the agent</li><li>Keeps connections working</li><li>Security and logging</li></ul></div>
          </div>
          <div class="panel decision"><h3>Should we build an MCP?</h3>
            <p class="answer"><b>Agent first.</b> An MCP connector second, as an extra door.</p>
            <details class="qa"><summary>What is MCP?</summary><p>A standard plug that lets AI assistants (Copilot, ChatGPT, Claude) read other tools. A USB port for AI.</p></details>
            <details class="qa"><summary>Should firms build one?</summary><p>No. That's the opposite of plug and play. HubSpot and Salesforce already have their own.</p></details>
            <details class="qa"><summary>Why agent first?</summary><p>MCP is <i>pull</i>: the advisor has to ask. The agent is <i>push</i>: the insight shows up at the right moment.</p></details>
            <p class="small muted" style="margin:12px 0 0">The long version: <a href="https://github.com/victor-mascaro-ux/knomee-agent/blob/main/guides/how-the-agent-works.md" target="_blank" rel="noopener">the guide</a></p>
          </div>`;
      },
      after(el) {
        const det = el.querySelector("[data-how-detail]");
        el.querySelectorAll("[data-how]").forEach((b) => b.addEventListener("click", () => {
          el.querySelectorAll("[data-how]").forEach((x) => x.setAttribute("aria-pressed", x === b));
          det.innerHTML = HOW[+b.dataset.how][2];
          det.classList.remove("swap"); void det.offsetWidth; det.classList.add("swap");
        }));
      },
    },

    /* ================================================================ */
    {
      id: "wrap", icon: "star", nav: "Your feedback", t: "Finish", group: "Finish",
      title: "Your turn",
      render() {
        if (KA.state.wrapDone) return head(this, "") + `<div class="panel" style="text-align:center;padding:40px"><div class="thanks-mark">${KA.icon("kmark", { size: 30 })}</div><h3>Thank you${KA.fb.me().name ? ", " + esc(KA.fb.me().name.split(" ")[0]) : ""}!</h3><p class="desc">Your answers went to the Knomee team.</p><button class="btn" data-act="wrap-again">Edit my answers</button></div>`;
        const ch = ["Microsoft Teams", "Slack", "Outlook email", "Gmail", "Inside Salesforce", "Inside HubSpot", "Inside Redtail / Wealthbox", "My AI assistant (Copilot, ChatGPT, Claude)", "Text message / mobile"];
        const ms = KA.MOMENTS.filter((m) => m.rate);
        return head(this, `7 quick questions. Your answers decide what we build first.`) +
          `<form id="wrap-form" class="panel wq"><div class="wq-progress"><span></span></div>
            <div class="wrap-q"><b>Which 3 insights matter most to you? <span class="muted small">(in order)</span></b><div class="pick">${KA.INSIGHTS.map((i) => `<label><input type="checkbox" name="top" value="${i.id}"><span><b>${KA.icon(i.icon)} ${esc(i.label)}</b></span><span class="rank"></span></label>`).join("")}</div></div>
            <div class="wrap-q"><b>Where should the agent show up for you?</b><div class="pick">${ch.map((c) => `<label><input type="checkbox" name="ch" value="${esc(c)}"><b>${esc(c)}</b></label>`).join("")}</div></div>
            <div class="wrap-q"><b>How often?</b><div class="radio-cards">${["Real-time + daily brief", "Daily brief only", "Weekly only", "Only when I ask"].map((o) => `<label><input type="radio" name="freq" value="${o}"><b>${o}</b></label>`).join("")}</div></div>
            <div class="wrap-q"><b>Which moment was most valuable?</b><select name="best" class="field" style="padding:8px;border:1px solid var(--line-2);border-radius:8px;max-width:420px"><option value="">Choose…</option>${ms.map((m) => `<option value="${m.id}">${esc(m.t)}: ${esc(m.nav)}</option>`).join("")}</select></div>
            <div class="wrap-q"><b>How likely are you to use an agent like this every week?</b><div class="scale">${Array.from({ length: 11 }, (_, i) => `<label><input type="radio" name="likely" value="${i}">${i}</label>`).join("")}</div><div class="scale-ends"><span>Not at all</span><span>Definitely</span></div></div>
            <div class="wrap-q"><b>What's missing, or what would stop you from using it?</b><textarea name="missing" class="draft-box" style="min-height:90px" placeholder="e.g. compliance approval, I'd want it in Redtail, I need it on my phone…"></textarea></div>
            <div class="wrap-q"><b>Would you try it for 4 weeks with your real prospects?</b><div class="radio-cards">${["Yes", "Maybe", "No"].map((o) => `<label><input type="radio" name="pilot" value="${o}"><b>${o}</b></label>`).join("")}</div></div>
            <div class="wq-nav"><button type="button" class="btn" data-wq="-1">Back</button><span class="wq-count" aria-live="polite"></span><button type="button" class="btn primary" data-wq="1">Next <span class="arr">${KA.icon("arrowRight", { size: 15 })}</span></button><button class="btn primary" type="submit" data-wq-send>Send my feedback</button></div>
          </form>`;
      },
      after(el) {
        const f = el.querySelector("#wrap-form");
        if (!f) return;
        const order = [];
        /* One question at a time */
        const qs = [...f.querySelectorAll(".wrap-q")];
        let at = 0;
        const show = (i) => {
          at = Math.max(0, Math.min(qs.length - 1, i));
          qs.forEach((q, n) => q.classList.toggle("on", n === at));
          f.querySelector(".wq-progress span").style.width = ((at + 1) / qs.length) * 100 + "%";
          f.querySelector(".wq-count").textContent = at + 1 + " of " + qs.length;
          f.querySelector('[data-wq="-1"]').style.visibility = at ? "" : "hidden";
          f.querySelector('[data-wq="1"]').hidden = at === qs.length - 1;
          f.querySelector("[data-wq-send]").hidden = at !== qs.length - 1;
        };
        f.querySelectorAll("[data-wq]").forEach((b) => b.addEventListener("click", () => show(at + +b.dataset.wq)));
        qs.forEach((q, n) => q.querySelectorAll('input[type="radio"], select').forEach((inp) => inp.addEventListener("change", () => { if (n === at && n < qs.length - 1) setTimeout(() => show(n + 1), 380); })));
        show(0);
        f.querySelectorAll('input[name="top"]').forEach((cb) => cb.addEventListener("change", () => {
          if (cb.checked) { if (order.length >= 3) { cb.checked = false; KA.app.toast("Pick up to 3"); return; } order.push(cb.value); }
          else order.splice(order.indexOf(cb.value), 1);
          f.querySelectorAll('input[name="top"]').forEach((x) => (x.closest("label").querySelector(".rank").textContent = order.includes(x.value) ? "#" + (order.indexOf(x.value) + 1) : ""));
        }));
        f.addEventListener("submit", (e) => {
          e.preventDefault();
          KA.fb.ensureName(() => {
            const fd = new FormData(f);
            KA.fb.send("wrapup", { top1: order[0] || "", top2: order[1] || "", top3: order[2] || "", channels: fd.getAll("ch").join(", "), frequency: fd.get("freq") || "", best: fd.get("best") || "", likely: fd.get("likely") || "", missing: fd.get("missing") || "", pilot: fd.get("pilot") || "" });
            KA.state.wrapDone = true; KA.app.rerender(); KA.app.toast("Thank you! Feedback sent.");
          });
        });
      },
    },
  ];
})();

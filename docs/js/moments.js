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

  const why = (rows) =>
    `<aside class="m-why"><h3>⚙️ Behind this moment</h3>${rows.map(([k, v]) => `<div class="why-row"><b>${k}</b><p>${v}</p></div>`).join("")}</aside>`;

  const head = (m, lede) => `<header class="m-head"><div class="m-time">${esc(m.t)} · ${esc(m.nav)}</div><h1>${m.title}</h1><p class="m-lede">${lede}</p></header>`;

  /* ---------- Morning brief sections (order follows the advisor's priorities) */
  const BRIEF = {
    ready: () => { const r = E.readyToCall(); return { n: r.length, html: `<h3>📞 Call today <span class="muted small">(${r.length} ready, KQ ${set().threshold}+)</span></h3><div class="blk">${B.readyList(r, { max: 3 })}</div>` }; },
    meeting: () => { const m = E.meetingsToday(); return { n: m.length, html: `<h3>🗓️ Today's prospect meetings</h3><div class="blk">${m.map((h) => `<div class="person-row"><div><div class="nm">${esc(h.lead.crm.meeting.time)} · ${esc(h.name)}</div><div class="sub">Both partners did Knomee. They differ on what the acquisition money is for.</div></div><div>${U.actions([{ label: "Open brief", act: "goto", arg: "prep", primary: true }])}</div></div>`).join("") || "<p>No prospect meetings today.</p>"}</div>` }; },
    cold: () => ({ n: E.goingCold().length, html: `<h3>🧊 Promise to keep</h3><div class="blk">${B.cold()}</div>` }),
    household: () => { const c = E.compareHousehold("raman"), st = E.stats(); return { html: `<h3>🏠 Households</h3><div class="blk"><p><b>Priya & Dev Raman</b> are aligned on ${c.agreeCount} of ${c.rows.length} things. The gap is the work-optional timeline (“within 5 years” vs “not before 60”).</p><p class="small muted" style="margin:0">Across your practice, couples who both do Knomee close in ${st.both.days} days vs ${st.single.days}.</p></div>` }; },
    convert: () => ({ html: `<h3>⏱️ Time to convert</h3><div class="blk">${B.convertBars()}</div>` }),
    handoff: () => ({ html: `<h3>🤝 Handoffs</h3><div class="blk"><p><b>Thomas & Grace Whitfield</b> are likely to sign today (e-signature out). When it's signed in HubSpot, I'll carry their context into Salesforce for onboarding. <span class="tag warn">Note: they want the donor-advised fund opened before Dec 31</span></p></div>` }),
    events: () => ({ html: `<h3>🔔 Life events & money in motion</h3><div class="blk">${B.events()}</div>` }),
    activation: () => ({ html: `<h3>✉️ Unfinished Adventures</h3><div class="blk">${B.activation()}</div>` }),
    pipeline: () => ({ html: `<h3>📈 Pipeline</h3><div class="blk">${B.pipeline()}</div>` }),
  };

  KA.MOMENTS = [
    /* ================================================================ */
    {
      id: "welcome", nav: "Welcome", t: "Start", group: "Start",
      render() {
        const me = KA.fb.me();
        return `<div class="hero">
            <div style="display:flex;gap:10px;align-items:center;margin-bottom:14px"><span class="logo lg" style="background:#fff;color:#5a3fd1">k</span><b style="font-size:16px">Knomee Agent · prototype</b></div>
            <h1>No new dashboard. Knomee comes to you, inside the tools you already use.</h1>
            <p>Your Knomee agent joins what prospects tell Knomee (what matters, why now, how ready they are) with what's in your CRM, then gives you the right insight at the right moment in Teams or Slack, email, HubSpot and Salesforce.</p>
            <div class="three"><div><b>More</b>Know who's ready to call today, and who's slipping</div><div><b>Better</b>Spot the prospects and household groups that convert best</div><div><b>Faster</b>Walk into every meeting knowing what matters to them</div></div>
          </div>
          <div class="welcome-grid">
            <div class="panel"><h3>How this 10-minute demo works</h3>
              <ol class="how-list">
                <li><div><b>Follow one advisor's day.</b> Each step in the left menu is a moment when the agent shows up. Everything is fictional.</div></li>
                <li><div><b>Switch tools</b> with the toggle at the top: Microsoft (Teams + Outlook) or Google + Slack.</div></li>
                <li><div><b>Rate each moment:</b> must-have, nice to have, or not for you.</div></li>
                <li><div><b>Comment anywhere:</b> click <b>💬 Comment</b> (or press <b>C</b>), then click on the thing you want to talk about.</div></li>
                <li><div><b>Ask the agent</b> your own questions. If it can't answer yet, we learn what to build next.</div></li>
              </ol>
            </div>
            <div class="panel"><h3>${me.name ? "Welcome back, " + esc(me.name.split(" ")[0]) + "!" : "Before you start"}</h3>
              <p class="desc">We'll ask your name once, so your ratings and comments are signed. Everything you rate, comment or type is shared with the Knomee product team.</p>
              <form id="welcome-form">
                <div class="field"><label for="w-name">Your name</label><input id="w-name" required value="${esc(me.name || "")}" autocomplete="name"></div>
                <div class="grid2">
                  <div class="field"><label for="w-role">Your role</label><select id="w-role">${["Financial advisor", "Firm leader / operations", "Marketing / growth", "Knomee team", "Other"].map((r) => `<option ${me.role === r ? "selected" : ""}>${r}</option>`).join("")}</select></div>
                  <div class="field"><label for="w-firm">Firm <span class="muted">(optional)</span></label><input id="w-firm" value="${esc(me.firm || "")}" autocomplete="organization"></div>
                </div>
                <button class="btn primary" type="submit">Start the tour →</button>
              </form>
            </div>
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
      id: "setup", nav: "2-minute setup", t: "Day 0", group: "A day with your agent", rate: true,
      title: "Plug and play: three clicks for the firm, three questions for the advisor",
      render() {
        const done = KA.state.setupDone || {};
        const app = N().chat;
        return head(this, `No new system to learn and nothing for the firm to build. The firm approves the app once, connects its CRMs, and each advisor tells the agent what matters to them, in a chat.`) +
          `<div class="steps">
            <div class="step ${done.app ? "done" : ""}"><div class="num">${done.app ? "✓" : 1}</div><div class="who">Firm admin · once · 1 min</div><h4>Add Knomee to ${esc(app)}</h4><p>Approve the Knomee Agent app for the firm, like any other ${esc(app)} app.</p>
              <button class="btn sm ${done.app ? "on" : "primary"}" data-act="setup-step" data-arg="app">${done.app ? "Added ✓" : "Add to " + esc(app)}</button></div>
            <div class="step ${done.crm ? "done" : ""}"><div class="num">${done.crm ? "✓" : 2}</div><div class="who">Firm admin · once · 1 min</div><h4>Connect HubSpot & Salesforce</h4><p>Sign in to each one. Knomee matches people across systems by email. No API keys, no IT project.</p>
              <button class="btn sm ${done.crm ? "on" : "primary"}" data-act="setup-step" data-arg="crm">${done.crm ? "Connected ✓" : "Connect"}</button></div>
            <div class="step ${done.chat ? "done" : ""}"><div class="num">${done.chat ? "✓" : 3}</div><div class="who">Each advisor · 2 min</div><h4>Tell the agent what matters</h4><p>A short chat. They can change it any time by just saying so, or in <a href="#/settings">Settings</a>.</p>
              <span class="small muted">↓ Try it below</span></div>
          </div>
          <div class="m-body"><div>${U.chat({ id: "setup-msgs", title: "Knomee Agent", messages: "", auto: true })}</div>
          ${why([
            ["What the firm does", "Approve one app and sign in to two CRMs. That's it. No MCP server to build, no data warehouse, no API keys."],
            ["What Knomee does", "Hosts the agent, keeps the CRM connections working, matches the same person across Knomee, HubSpot and Salesforce, and handles security and updates."],
            ["Customizing", "The setup chat and the Settings page change the <b>same</b> settings. Try both and tell us which you'd rather use."],
            ["Sources", U.legend(["knomee", "hubspot", "salesforce", "calendar"])],
          ])}</div>`;
      },
      after() { KA.chat.setup("setup-msgs"); },
    },

    /* ================================================================ */
    {
      id: "brief", nav: "Morning brief", t: "7:30 AM", rate: true,
      title: "A morning brief that follows <i>your</i> priorities",
      render() {
        const pr = E.activePriorities().slice(0, 4);
        const parts = pr.map((p) => BRIEF[p.id]());
        const r = E.readyToCall().length, mt = E.meetingsToday().length, pc = E.goingCold().filter((x) => x.promise).length;
        const subject = `Today: ${r} ${r === 1 ? "person" : "people"} to call, ${mt} meeting to prep, ${pc} promise to keep`;
        const body = `<p>Good morning ${esc(KA.CONFIG.advisor.first)}. Here's what matters today, in the order you asked for: <b>${pr.map((p) => esc(p.short)).join(" → ")}</b>.</p>
          ${parts.map((x) => x.html).join("")}
          <div class="foot">Reply “more like this” or “less of this” to tune me. Change the order in <a href="#/settings">Settings</a>. Sent by your Knomee agent · data from ${chip("knomee")}${chip("hubspot")}${chip("salesforce")}${chip("calendar")}</div>`;
        return head(this, `One email (or ${esc(N().chat)} message) before the day starts. It re-orders itself around what each advisor said matters most. <b>Try it:</b> change your priorities in <a href="#/settings">Settings</a> or the setup chat, then come back.`) +
          `<div class="m-body"><div>${U.email({ subject: esc(subject), time: "Today 7:30 AM", body })}</div>
          ${why([
            ["Trigger", `Scheduled for ${esc(set().briefTime)}, before your first meeting (read from your calendar).`],
            ["Your priorities", E.activePriorities().slice(0, 4).map((p, i) => `${i + 1}. ${esc(p.label)}`).join("<br>")],
            ["Data joined", U.legend(["knomee", "hubspot", "salesforce", "calendar"]) + `<span class="small muted">Readiness and goals from Knomee · stages, touches and notes from HubSpot · meetings from your calendar.</span>`],
            ["Guardrail", "Buttons create <b>drafts</b>. The agent never emails a prospect on its own."],
          ])}</div>`;
      },
    },

    /* ================================================================ */
    {
      id: "alert", nav: "Ready-now alert", t: "8:55 AM", rate: true,
      title: "The right moment: a referral just finished Knomee",
      render() {
        const p = E.person("marcus"), k = p.knomee, c = p.crm;
        const off = !set().realtime;
        const card = U.card({
          title: `🔥 ${esc(p.name)} just finished his Knomee Adventure ${U.kq(k.kq)}`,
          html: `<p>Top readiness among your prospects, and you haven't spoken yet. <b>Call him today.</b></p>
            <dl class="facts">
              <dt>Who</dt><dd>${esc(p.age)} · ${esc(p.occupation)} · ${esc(p.location)} ${chip("enrich")}</dd>
              <dt>Came from</dt><dd>Referred by ${esc(c.referredBy)} ${chip("hubspot")}</dd>
              <dt>What he wants</dt><dd><span class="quote">“${esc(k.concern)}”</span> ${chip("knomee")}</dd>
              <dt>Money in motion</dt><dd>${esc(k.lifeEvents[0].e)} ${chip("knomee")}</dd>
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
        return head(this, `Knomee sees the moment a prospect finishes. The agent checks it against your bar and your calendar, and pings you within minutes, with the context to act on it.`) +
          (off ? `<div class="callout warn" style="margin-bottom:12px">You turned <b>real-time alerts off</b>, so this would wait for tomorrow's morning brief. Here's what it would look like. <a href="#/settings">Turn them back on</a></div>` : "") +
          `<div class="m-body"><div>${U.chat({ id: "alert-msgs", messages: seed, composer: true, auto: true })}</div>
          ${why([
            ["Trigger", "Knomee event: <b>Adventure completed</b> at 8:52 AM."],
            ["Decision", `KQ 91 ≥ your bar (${set().threshold}) · real-time alerts ${off ? "<b>off</b>" : "on"} · you're not in a meeting (calendar) · no one at your firm has contacted him yet (HubSpot). Sent at 8:55.`],
            ["Data joined", U.legend(["knomee", "hubspot", "enrich"]) + `<span class="small muted">The CRM knows he's a referral. Knomee knows he wants someone to “just own it”. Only together do they say “call today, lead with the rollover”.</span>`],
            ["Below the bar?", "Someone at KQ 60 wouldn't trigger a ping. They'd show up in the brief or a nurture nudge instead."],
          ])}</div>`;
      },
      after() { KA.chat.mount("alert-msgs", ["What did the Wallaces say about him?", "Why is his KQ so high?", "Draft an email to Marcus", "Stop real-time alerts"]); },
    },

    /* ================================================================ */
    {
      id: "prep", nav: "Meeting prep", t: "10:00 AM", rate: true,
      title: "30 minutes before the meeting: a household brief",
      render() {
        const cal = N().cal;
        const event = `<div class="card" style="display:flex;gap:12px;align-items:center;margin:0 0 10px"><div style="width:4px;align-self:stretch;background:#5b5fc7;border-radius:2px"></div>
          <div><div class="small muted">${esc(cal)} · simulated</div><b>10:30–11:15 · Intro meeting: Raman household</b><div class="small">Attendees: Priya Raman, Dev Raman, you · 📎 Knomee brief attached</div></div></div>`;
        return head(this, `Priya and Dev both did Knomee, so the agent compares them side by side. The useful part isn't what they share. It's where they <b>differ</b>, because that's where the meeting will go.`) +
          `<div class="m-body"><div>${event}${U.chat({ id: "prep-msgs", messages: U.msg("agent", B.meetingBrief("raman"), "10:00 AM"), composer: true, auto: true })}</div>
          ${why([
            ["Trigger", `Calendar: meeting with a HubSpot prospect in 30 minutes. The brief is also attached to the ${esc(cal)} invite.`],
            ["Data joined", U.legend(["knomee", "hubspot", "calendar"]) + `<span class="small muted">Two Knomee profiles (one per partner), household income and assets, lead source, and the acquisition news.</span>`],
            ["Firm playbook", set().firmPlaybook ? `On: ${esc(KA.CONFIG.firm)}'s approved approach is included. Firms set these once, so every advisor gets consistent guidance.` : "Off: no firm-approved talking points."],
            ["Household comparison", "Compares readiness, profile, goals, timeline, risk comfort and confidence for each partner, and flags the gaps."],
          ])}</div>`;
      },
      after() { KA.chat.mount("prep-msgs", ["What did they ask in Knomee?", "Why is Dev's KQ lower?", "Compare Priya and Dev", "Log my meeting notes"]); },
    },

    /* ================================================================ */
    {
      id: "handoff", nav: "Prospect → client handoff", t: "1:15 PM", rate: true,
      title: "Where context used to break: HubSpot → Salesforce",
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
          agentMsg = U.card({ title: "🎉 The Whitfields signed!", html: `<p>Want me to set them up in Salesforce so onboarding starts where you left off? I'll write:</p>
            <ul><li>Household + 2 client records (matched by email: none existed, so I'll create them)</li><li><b>Knomee context</b>: goals, concerns in their words, household dynamics</li><li><b>4 tasks</b> from promises in your HubSpot notes, including the donor-advised fund <b>before Dec 31</b></li><li>Communication preferences for the service team</li></ul>`,
            actions: [{ label: "Approve & sync to Salesforce", act: "handoff-sync", primary: true }, { label: "Not yet", act: "log", arg: "OK. I'll remind you tomorrow." }] });
        } else if (wb === "never") {
          agentMsg = U.card({ title: "🎉 The Whitfields signed!", html: `<p>You've asked me never to write to your CRM, so here's their context to paste into Salesforce yourself.</p>`, actions: [{ label: "Copy summary", act: "log", arg: "Summary copied" }] });
        } else {
          agentMsg = U.card({ title: "✅ Synced the Whitfields to Salesforce", html: `<p>Household, 2 clients, Knomee context and 4 onboarding tasks created. I flagged the <b>donor-advised fund deadline (Dec 31)</b> to the service team.</p>`, actions: [{ label: "Notify onboarding team", act: "log", arg: "Posted in the onboarding channel" }] });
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
             <div class="sf-card" style="margin-top:12px"><h4>Onboarding tasks <span class="tag">0</span></h4><div class="sf-empty">No tasks. The promises made during sales are still sitting in HubSpot notes.</div></div>`;
        const sfRight = withAgent
          ? `<div class="sf-card knomee"><h4><span class="logo sm">k</span> Knomee context <span class="small muted" style="font-weight:400">synced today from Knomee + HubSpot</span></h4>
              <div class="sec" style="border:0;padding-top:0;margin-top:0"><b class="small muted">WHY THEY CHOSE US</b><p class="small">Came from the “Retiring with purpose” webinar; 41 days from first touch to signing. Both did Knomee (Legacy & Giving).</p></div>
              <div class="sec"><b class="small muted">WHAT MATTERS, IN THEIR WORDS</b><div class="quote">Thomas: “${esc(t.knomee.concern)}”</div><div class="quote">Grace: “${esc(g.knomee.concern)}”</div></div>
              <div class="sec"><b class="small muted">GOALS</b><ul class="small">${t.knomee.goals.map((x) => `<li>${esc(x.t)} <span class="muted">(${esc(x.when)})</span></li>`).join("")}</ul></div>
              <div class="sec"><b class="small muted">HOW TO WORK WITH THEM</b><p class="small">Grace: email + morning calls. Thomas: quarterly in-person. Start with the family giving plan, not performance.</p></div>
              <div class="sec"><b class="small muted">WATCH FOR</b><p class="small">Grace worries giving could put retirement at risk. Show both on one page.</p></div></div>`
          : `<div class="sf-card"><h4>Knomee context</h4><div class="sf-empty">Nothing here. The onboarding team starts from scratch and asks the Whitfields questions they already answered.</div></div>`;
        const toggle = synced ? `<div class="seg" role="group" aria-label="Compare" style="margin:10px 0"><button data-act="handoff-view" data-arg="without" aria-pressed="${view === "without"}">Without the agent</button><button data-act="handoff-view" data-arg="with" aria-pressed="${view === "with"}">With the agent</button></div>` : "";
        return head(this, `This is where context breaks today. Everything learned in the prospect phase stays in HubSpot, and the client team in Salesforce starts from zero. The agent carries it across the moment the deal closes.`) +
          `<div class="m-body"><div>${hs}<div class="flow-arrow">↓ deal closed · the agent steps in</div>
            ${U.chat({ id: "handoff-msgs", messages: U.msg("agent", agentMsg, "1:15 PM") }).replace('class="chat"', 'class="chat" style="height:auto;min-height:0"').replace('<div class="msgs"', '<div class="msgs" style="overflow:visible"')}
            <div class="flow-arrow">↓ ${synced ? "what the onboarding team sees in Salesforce" : "Salesforce today (before sync)"}</div>${toggle}
            ${U.salesforce({ name: "Whitfield Household", fields: [["Total assets", "$3.2M"], ["Client since", "Today"], ["Advisor", KA.CONFIG.advisor.first + " Lee"], ["Segment", withAgent ? "Legacy & Giving" : "–"]], left: sfLeft, right: sfRight })}
          </div>
          ${why([
            ["Trigger", "HubSpot deal stage changed to <b>Closed won</b> at 1:12 PM."],
            ["Your setting", wb === "ask" ? "“Always ask me first”, so the agent asks before writing to Salesforce." : wb === "notes" ? "“Log automatically”, so the agent synced right away." : "“Never write to my CRM”, so you get a summary to paste."],
            ["Data joined", U.legend(["hubspot", "knomee", "salesforce"]) + `<span class="small muted">Promises in HubSpot notes become dated tasks. The Knomee profiles become a context card on the Salesforce household.</span>`],
            ["Guardrail", "Every task links back to the note it came from. Summaries, never invented facts."],
            ["Same idea elsewhere", "Works for HubSpot → Redtail or Wealthbox, and inside a single CRM (prospect → client record)."],
          ])}</div>`;
      },
    },

    /* ================================================================ */
    {
      id: "nudges", nav: "Nudges", t: "3:00 PM", rate: true,
      title: "Opportunities to act: who's slipping, and what to send",
      render() {
        const ben = E.person("ben");
        const msgs =
          U.msg("agent", U.card({ title: "🧊 Aisha Okafor is going cold", html: B.cold() }), "3:00 PM") +
          U.msg("agent", U.card({ title: "✉️ Hannah Kim stopped halfway through Knomee", html: B.activation() }), "3:00 PM") +
          U.msg("agent", U.card({ title: `🌱 Not yet: ${esc(ben.name)} ${U.kq(ben.knomee.kq)}`, html: `<p>${chip("knomee", ben.knomee.niche)} He's not ready for a call. “${esc(ben.knomee.concern)}”</p><p class="small">Send the <b>Cash-flow clarity one-pager</b> (Activation toolkit). I'll tell you when his readiness changes.</p>`, actions: [{ label: "Preview email", act: "draft", arg: "ben", primary: true }] }), "3:00 PM");
        return head(this, `Mid-afternoon, when your calendar is free, the agent brings you <b>opportunities to act</b>: a promise you haven't kept, someone who stopped halfway through Knomee, and someone to keep warm. Each one comes with the right content from the Activation toolkit.`) +
          `<div class="m-body"><div>${U.chat({ id: "nudge-msgs", messages: msgs, composer: true, auto: true })}</div>
          ${why([
            ["Trigger", "Daily scan, timed for a free slot in your calendar."],
            ["Rules", "Going cold: KQ ≥ 70 and no touch in 14+ days. Unfinished: Adventure stalled 7+ days. Not yet: KQ below 60."],
            ["Data joined", U.legend(["knomee", "hubspot"]) + `<span class="small muted">The promise came from your HubSpot meeting notes. The lake-house goal came from Knomee.</span>`],
            ["Content", "Picked from Knomee's Activation toolkit by stage and profile, then personalized with what the prospect already shared."],
          ])}</div>`;
      },
      after() { KA.chat.mount("nudge-msgs", ["Who else is going cold?", "What should I send Hannah?", "Remind me tomorrow", "Draft an email to Aisha"]); },
    },

    /* ================================================================ */
    {
      id: "weekly", nav: "Weekly growth recap", t: "Fri 4:00 PM", rate: true,
      title: "Friday recap: time to convert, and which households convert best",
      render() {
        const st = E.stats(), pl = E.pipeline();
        const tiles = [["1", "new client this week", "Whitfield household · $3.2M"], [st.withK.days + " days", "median time to convert with Knomee", "vs " + st.without.days + " without"], [E.money(pl.expected), "expected new assets this quarter", pl.households.length + " households in pipeline"]];
        const body = `<p>Happy Friday ${esc(KA.CONFIG.advisor.first)}. Here's your week in growth.</p>
          <div class="grid2" style="grid-template-columns:repeat(3,1fr)">${tiles.map(([a, b, c]) => `<div class="blk" style="margin:0"><div style="font-size:22px;font-weight:800">${esc(a)}</div><div class="small">${esc(b)}</div><div class="small muted">${esc(c)}</div></div>`).join("")}</div>
          <h3>⏱️ Time to convert</h3><div class="blk"><p>Prospects who finish Knomee before your first meeting become clients <b>${st.faster}% faster</b>.</p>${B.convertBars()}</div>
          <h3>🏠 Household groups: who converts best</h3><div class="blk">${B.groups()}
            <div class="callout" style="margin-top:10px">💡 <b>Marketing takeaway:</b> ${esc(st.niches[0].niche)} and ${esc(st.niches[1].niche)} households convert best and fastest. Point your next LinkedIn campaign at them. Cash Flow Stressed prospects need nurturing first.</div></div>
          <h3>📈 Pipeline</h3><div class="blk">${B.pipeline()}</div>
          <div class="foot">Demo data. In a real practice these numbers come from your own HubSpot/Salesforce history joined with Knomee. ${chip("knomee")}${chip("hubspot")}${chip("salesforce")}</div>`;
        return head(this, `Once a week, the agent looks back: how fast prospects convert, which <b>household groups</b> convert best, and what that means for next week and for marketing.`) +
          `<div class="m-body"><div>${U.email({ subject: "Your week in growth: 1 new client, 2 groups to focus on", time: "Friday 4:00 PM", body })}</div>
          ${why([
            ["Trigger", set().weekly ? "Every Friday at 4:00 PM (weekly recap is on)." : "Weekly recap is <b>off</b> in your settings. This is a preview."],
            ["How it's computed", "Every closed prospect in the last 12 months (HubSpot) is joined with whether they finished Knomee and their Knomee profile, then grouped and compared."],
            ["Household groups", "Groups are Knomee profiles (Family Protector, Work-Optional Seeker…). They're about <i>situation and motivation</i>, which predicts conversion better than demographics."],
            ["Honest numbers", "Shows medians and group sizes, so a group of 2 isn't mistaken for a trend."],
          ])}</div>`;
      },
    },

    /* ================================================================ */
    {
      id: "ask", nav: "Ask anything", t: "Anytime", rate: true,
      title: "Ask the agent, in plain English",
      render() {
        const intro = U.msg("agent", `<p>Hi ${esc(KA.CONFIG.advisor.first)}! Ask me about your prospects, households, conversion, or tell me how to behave (“stop real-time alerts”, “only call KQ 80+”). If I can't answer yet, your question goes straight to the Knomee team.</p>`, "Now");
        return head(this, `Advisors can also just ask. This prototype answers about 20 kinds of questions from the demo data. <b>Ask what you'd really want to know</b>: unanswered questions are the most valuable feedback we get.`) +
          `<div class="m-body"><div>${U.chat({ id: "ask-msgs", messages: intro, composer: true, tall: true })}</div>
          ${why([
            ["Prototype vs real", "Here, answers are scripted and computed from the demo data. In the real agent, Claude reads the same data through tools and answers anything, still citing sources."],
            ["It can change itself", "Try “focus on households” or “only call KQ 80+”, then open the morning brief or Settings."],
            ["Your questions", "Every question is logged (with your name) so the team can see what advisors want to ask."],
          ])}</div>`;
      },
      after() {
        KA.chat.mount("ask-msgs", ["Who should I call today?", "Compare the Ramans", "How long does it take to convert?", "Which households convert best?", "Who's going cold?", "What's in my pipeline?", "Tell me about Omar", "Focus on households", "Only call KQ 80+"]);
      },
    },

    /* ================================================================ */
    {
      id: "settings", nav: "Settings", t: "Customize", group: "Make it yours", rate: true,
      title: "Settings: what matters, when, and how much the agent can do",
      render() {
        const s = set();
        const prio = s.priorities.map((id, i) => {
          const it = KA.INSIGHTS.find((x) => x.id === id), off = s.off.includes(id);
          return `<div class="prio-item ${off ? "off" : ""}"><span class="n">${off ? "–" : s.priorities.filter((x) => !s.off.includes(x)).indexOf(id) + 1}</span><span>${it.icon}</span>
            <span class="lbl"><b>${esc(it.label)}</b><span>${esc(it.desc)}</span></span>
            <span class="mv"><button data-act="prio-up" data-arg="${id}" aria-label="Move ${esc(it.short)} up" ${i === 0 ? "disabled" : ""}>▲</button><button data-act="prio-down" data-arg="${id}" aria-label="Move ${esc(it.short)} down" ${i === s.priorities.length - 1 ? "disabled" : ""}>▼</button></span>
            <label class="switch"><input type="checkbox" data-set="toggle-insight" data-arg="${id}" ${off ? "" : "checked"} aria-label="Show ${esc(it.short)}"><span></span></label></div>`;
        }).join("");
        const r = E.readyToCall();
        const conn = [["knomee", "Knomee", "#5a3fd1", "k"], ["hubspot", "HubSpot", "#e8743b", "H"], ["salesforce", "Salesforce", "#1b96ff", "S"], ["calendar", N().cal, "#1c7a43", "C"], ["redtail", "Redtail", "#b42318", "R"], ["wealthbox", "Wealthbox", "#0e7c86", "W"]]
          .map(([id, name, color, l]) => `<div><span class="ic" style="background:${color}">${l}</span><div><b>${esc(name)}</b><div class="st ${s.connected[id] ? "ok" : ""}">${s.connected[id] ? "Connected" : "Not connected"}</div></div>${s.connected[id] ? "" : `<button class="btn sm" data-act="connect" data-arg="${id}">Connect</button>`}</div>`).join("");
        return head(this, `Everything the setup chat asked, on one page. Each advisor tunes their own agent; the firm sets the guardrails (CRM write access, firm playbook).`) +
          `<div class="m-body"><div>
            <div class="panel"><h3>Your growth goal this quarter</h3><p class="desc">Shapes what the agent counts as an “opportunity”.</p>
              <div class="radio-cards">${[["more", "Convert more", "More prospects become clients"], ["faster", "Convert faster", "Shorter time to sign"], ["households", "Grow households", "Partners, next generation"], ["fit", "Better-fit prospects", "Who to target and market to"]].map(([v, a, b]) => `<label><input type="radio" name="goal" value="${v}" data-set="goal" ${s.goal === v ? "checked" : ""}><b>${a}</b>${b}</label>`).join("")}</div></div>
            <div class="panel"><h3>What matters most to you</h3><p class="desc">Order = what leads your brief. Switch off what you never want to see.</p><div class="prio">${prio}</div></div>
            <div class="panel"><h3>When is a prospect “ready to call”?</h3><p class="desc">The Knomee Quotient (KQ, 0–100) measures readiness to work with an advisor.</p>
              <div class="row"><div class="lbl"><b>Ping me when KQ is at least <span id="thr-val">${s.threshold}</span></b><span id="thr-count">${r.length} household${r.length === 1 ? "" : "s"} qualify right now</span></div><input type="range" min="50" max="95" step="1" value="${s.threshold}" data-set="threshold" aria-label="Readiness threshold"></div></div>
            <div class="panel"><h3>How and when I reach you</h3>
              <div class="row"><div class="lbl"><b>Real-time alerts</b><span>Only for ready prospects and time-sensitive events, never during meetings</span></div><label class="switch"><input type="checkbox" data-set="realtime" ${s.realtime ? "checked" : ""} aria-label="Real-time alerts"><span></span></label></div>
              <div class="row"><div class="lbl"><b>Morning brief</b><span>In ${esc(N().mail)} and ${esc(N().chat)}</span></div><select data-set="briefTime" aria-label="Morning brief time">${["6:30 AM", "7:30 AM", "8:00 AM", "8:30 AM", "Off"].map((t) => `<option ${s.briefTime === t ? "selected" : ""}>${t}</option>`).join("")}</select></div>
              <div class="row"><div class="lbl"><b>Friday growth recap</b><span>Time to convert, household groups, pipeline</span></div><label class="switch"><input type="checkbox" data-set="weekly" ${s.weekly ? "checked" : ""} aria-label="Weekly recap"><span></span></label></div></div>
            <div class="panel"><h3>Writing to your CRM</h3><p class="desc">Your firm admin can restrict this further.</p>
              <div class="radio-cards">${[["ask", "Always ask me first", "Preview before any note, task or sync"], ["notes", "Log automatically", "Notes, tasks and handoffs; still never emails clients"], ["never", "Never write", "Read-only; I copy/paste"]].map(([v, a, b]) => `<label><input type="radio" name="wb" value="${v}" data-set="writeBack" ${s.writeBack === v ? "checked" : ""}><b>${a}</b>${b}</label>`).join("")}</div></div>
            <div class="panel"><h3>Firm playbook</h3>
              <div class="row"><div class="lbl"><b>Use ${esc(KA.CONFIG.firm)}'s approved talking points</b><span>Set by your firm. Appears in meeting briefs as “firm approach”.</span></div><label class="switch"><input type="checkbox" data-set="firmPlaybook" ${s.firmPlaybook ? "checked" : ""} aria-label="Firm playbook"><span></span></label></div></div>
            <div class="panel"><h3>Connected systems</h3><p class="desc">Connected once by your firm admin. Knomee matches the same person across systems by email.</p><div class="conn">${conn}</div></div>
            <p style="margin-top:12px"><button class="btn" data-act="reset-settings">Reset to defaults</button></p>
          </div>
          <aside class="m-why"><h3>👀 Live preview</h3>
            <div class="why-row"><b>Your morning brief will lead with</b><p>${E.activePriorities().slice(0, 4).map((p, i) => `${i + 1}. ${p.icon} ${esc(p.label)}`).join("<br>")}</p></div>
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
            else if (k === "threshold") { s.threshold = +inp.value; el.querySelector("#thr-val").textContent = s.threshold; const n = E.readyToCall().length; el.querySelector("#thr-count").textContent = n + " household" + (n === 1 ? "" : "s") + " qualify right now"; KA.app.saveSettings(true); clearTimeout(KA._thr); KA._thr = setTimeout(() => KA.app.rerender(), 500); return; }
            else if (inp.type === "checkbox") s[k] = inp.checked;
            else s[k] = inp.value;
            KA.app.saveSettings(true); KA.app.rerender(); KA.app.toast("Saved");
          });
        });
      },
    },

    /* ================================================================ */
    {
      id: "how", nav: "How it works", t: "Behind", group: "For the Knomee team",
      title: "How the agent works, and what it takes to build",
      render() {
        return head(this, `The architecture behind every moment, who does what, and the MCP question. The full version is in <a href="https://github.com/victor-mascaro-ux/knomee-agent/blob/main/guides/how-the-agent-works.md" target="_blank" rel="noopener">the guide on GitHub</a>.`) +
          `<div class="panel"><h3>Every moment runs the same 5 steps</h3><p class="desc">Plain rules decide what matters. Claude only writes the words. That keeps numbers reliable and behavior predictable.</p>
            <div class="arch">
              <div class="col"><h4>1 · Data the agent reads</h4>
                <div class="src"><b>Knomee</b>KQ, profile, goals, concerns, life events, Prospect Playbook ${chip("knomee", "ours")}</div>
                <div class="src"><b>Prospect CRM</b>HubSpot: stage, source, touches, notes</div>
                <div class="src"><b>Client CRM</b>Salesforce, Redtail, Wealthbox: households, accounts, assets</div>
                <div class="src"><b>Calendar & email</b>${esc(N().suite)}: meetings, free time</div></div>
              <div class="arrow">→</div>
              <div class="col core"><h4>2 · The Knomee agent (hosted by Knomee)</h4>
                <div class="stepn"><i>1</i><div><b>Listen for moments</b>Adventure finished, deal closed, meeting in 30 min, 14 days of silence</div></div>
                <div class="stepn"><i>2</i><div><b>Match the person</b>Same email in Knomee, HubSpot and Salesforce = same person and household</div></div>
                <div class="stepn"><i>3</i><div><b>Decide if it matters</b>Rules + this advisor's priorities + firm playbook</div></div>
                <div class="stepn"><i>4</i><div><b>Write it</b>Claude turns the facts into a short message or draft</div></div>
                <div class="stepn"><i>5</i><div><b>Check guardrails</b>No sending to clients, CRM writes per setting, everything logged</div></div></div>
              <div class="arrow">→</div>
              <div class="col"><h4>3 · Where advisors see it</h4>
                <div class="src"><b>Chat</b>Teams or Slack: alerts, briefs, Q&A</div>
                <div class="src"><b>Email</b>Outlook or Gmail: morning brief, weekly recap</div>
                <div class="src"><b>Inside the CRM</b>Notes, tasks and a Knomee context card in Salesforce/HubSpot</div>
                <div class="src"><b>Their own AI assistant</b>Copilot, ChatGPT or Claude via a Knomee <b>MCP connector</b></div></div>
            </div></div>
          <div class="panel"><h3>Plug and play: who does what</h3>
            <div class="compare"><div><h4>The firm (≈ 3 clicks)</h4><ul><li>Approve the Knomee app in Teams or Slack</li><li>Sign in to HubSpot and Salesforce to connect them</li><li>Optionally: add firm-approved talking points</li></ul><p class="small muted" style="margin-top:8px">No servers, no MCP, no API keys, no data project.</p></div>
            <div><h4>Knomee</h4><ul><li>Hosts and runs the agent (and pays the AI costs)</li><li>Builds and maintains the CRM connections</li><li>Identity matching, security, compliance logging</li><li>Ships improvements for everyone at once</li></ul></div></div></div>
          <div class="panel decision"><h3>“Should we build an MCP? Should the firm?”</h3>
            <div class="qa"><b>What is MCP, in one line?</b>A standard plug that lets AI assistants (Copilot, ChatGPT, Claude, Agentforce) read data from other tools. Think of it as a USB port for AI.</div>
            <div class="qa"><b>Should firms build one?</b>No. That's the opposite of plug and play. HubSpot and Salesforce already offer their own official MCP servers. Firms shouldn't have to build anything.</div>
            <div class="qa"><b>Should Knomee build one?</b>Yes, as a <b>second door</b>, not the main product. An MCP connector is <i>pull</i>: the advisor has to open an assistant and ask. The value in this demo is <i>push</i>: the right insight at the right moment, without asking. Only an agent that Knomee runs can do that.</div>
            <div class="qa"><b>Recommendation</b><ol style="margin:4px 0 0;padding-left:18px"><li><b>Agent first:</b> morning brief by email (zero install), then Teams/Slack app, then the HubSpot → Salesforce handoff.</li><li><b>MCP connector in parallel:</b> cheap distribution for firms that already live in Copilot or ChatGPT, and the way enterprise firms plug Knomee into their own AI.</li></ol></div>
          </div>`;
      },
    },

    /* ================================================================ */
    {
      id: "wrap", nav: "Your feedback", t: "Finish", group: "Finish",
      title: "Last step: what would make this worth it for you?",
      render() {
        if (KA.state.wrapDone) return head(this, "") + `<div class="panel" style="text-align:center;padding:40px"><div style="font-size:40px">🙏</div><h3>Thank you${KA.fb.me().name ? ", " + esc(KA.fb.me().name.split(" ")[0]) : ""}!</h3><p class="desc">Your answers went to the Knomee team. Feel free to keep exploring and commenting.</p><button class="btn" data-act="wrap-again">Edit my answers</button></div>`;
        const ch = ["Microsoft Teams", "Slack", "Outlook email", "Gmail", "Inside Salesforce", "Inside HubSpot", "Inside Redtail / Wealthbox", "My AI assistant (Copilot, ChatGPT, Claude)", "Text message / mobile"];
        const ms = KA.MOMENTS.filter((m) => m.rate);
        return head(this, `Five questions, two minutes. This is what decides what we build first.`) +
          `<form id="wrap-form" class="panel">
            <div class="wrap-q"><b>1. Which 3 insights matter most to you? <span class="muted small">(click in order)</span></b><div class="pick">${KA.INSIGHTS.map((i) => `<label><input type="checkbox" name="top" value="${i.id}"><span><b>${i.icon} ${esc(i.label)}</b><span class="small muted">${esc(i.desc)}</span></span><span class="rank"></span></label>`).join("")}</div></div>
            <div class="wrap-q"><b>2. Where should the agent show up for you?</b><div class="pick">${ch.map((c) => `<label><input type="checkbox" name="ch" value="${esc(c)}"><b>${esc(c)}</b></label>`).join("")}</div></div>
            <div class="wrap-q"><b>3. How often?</b><div class="radio-cards">${["Real-time + daily brief", "Daily brief only", "Weekly only", "Only when I ask"].map((o) => `<label><input type="radio" name="freq" value="${o}"><b>${o}</b></label>`).join("")}</div></div>
            <div class="wrap-q"><b>4. Which moment was most valuable?</b><select name="best" class="field" style="padding:8px;border:1px solid var(--line-2);border-radius:8px;max-width:420px"><option value="">Choose…</option>${ms.map((m) => `<option value="${m.id}">${esc(m.t)}: ${esc(m.nav)}</option>`).join("")}</select></div>
            <div class="wrap-q"><b>5. How likely are you to use an agent like this every week?</b><div class="scale">${Array.from({ length: 11 }, (_, i) => `<label><input type="radio" name="likely" value="${i}">${i}</label>`).join("")}</div><div class="scale-ends"><span>Not at all</span><span>Definitely</span></div></div>
            <div class="wrap-q"><b>6. What's missing, or what would stop you from using it?</b><textarea name="missing" class="draft-box" style="min-height:90px" placeholder="e.g. compliance approval, I'd want it in Redtail, I need it on my phone…"></textarea></div>
            <div class="wrap-q"><b>7. Would you try it for 4 weeks with your real prospects?</b><div class="radio-cards">${["Yes", "Maybe", "No"].map((o) => `<label><input type="radio" name="pilot" value="${o}"><b>${o}</b></label>`).join("")}</div></div>
            <button class="btn primary" type="submit">Send my feedback</button> <span class="note">Sent with your name to the Knomee team.</span>
          </form>`;
      },
      after(el) {
        const f = el.querySelector("#wrap-form");
        if (!f) return;
        const order = [];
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

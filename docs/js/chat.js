/* ------------------------------------------------------------------
   The scripted agent: reusable insight blocks, drafts, the Q&A router
   and the 2-minute setup conversation. Every answer is COMPUTED from the
   demo data by engine.js, not typed out by hand, so it behaves the way
   the real agent's logic would.
   ------------------------------------------------------------------ */
window.KA = window.KA || {};

(function () {
  const E = KA.engine, U = KA.ui, esc = U.esc, chip = U.chip;
  const B = (KA.blocks = {});

  /* ---------- Reusable insight blocks -------------------------------- */
  B.whyChips = (why) => why.map((w) => chip(w.src, w.t)).join("");

  B.readyList = (list, opts = {}) => {
    if (!list.length) return `<p>No one is above your readiness bar (KQ ${KA.state.settings.threshold}) right now. I'll ping you as soon as someone crosses it.</p>`;
    return list.slice(0, opts.max || 5).map((h) => {
      const p = h.p;
      return `<div class="person-row"><div>
          <div class="nm">${esc(h.name)} ${U.kq(p.knomee.kq)}</div>
          <div class="sub">${esc(p.occupation)} · ${esc(p.location)} · ${E.money(p.crm.investable)} est. investable</div>
          <div>${B.whyChips(h.why)}</div>
          ${opts.quotes ? `<div class="quote">“${esc(p.knomee.concern)}”</div>` : ""}
        </div>
        <div>${opts.noActions ? "" : U.actions([{ label: "Draft intro", act: "draft", arg: p.id, primary: true }, { label: "Profile", act: "ask", arg: "Tell me about " + p.first }])}</div>
      </div>`;
    }).join("");
  };

  B.profile = (p) => {
    const k = p.knomee, c = p.crm;
    const hh = E.members(p.household);
    return U.card({
      title: `${esc(p.name)} ${U.kq(k.kq, k.provisional)} <span class="tag">${esc(k.niche)}</span>`,
      html: `<dl class="facts">
          <dt>Who</dt><dd>${esc(p.age)} · ${esc(p.occupation)}${p.employer ? ", " + esc(p.employer) : ""} · ${esc(p.location)} ${chip("enrich")}</dd>
          <dt>Household</dt><dd>${esc(p.householdNote)}${hh.length > 1 ? " · both partners did Knomee" : ""}</dd>
          <dt>Stage</dt><dd>${esc(c.stage)} · ${esc(c.source)} · last touch ${E.ago(c.lastTouchDaysAgo)} ${chip("hubspot")}</dd>
          <dt>Assets / income</dt><dd>${E.money(c.investable)} est. investable · ${esc(c.incomeBand || "–")} ${chip("hubspot")}</dd>
          <dt>Wants</dt><dd>${k.goals.map((g) => `${esc(g.t)} <span class="muted">(${esc(g.when)})</span>`).join("<br>")} ${chip("knomee")}</dd>
          <dt>In their words</dt><dd><span class="quote">“${esc(k.concern)}”</span></dd>
          ${(k.lifeEvents || []).length ? `<dt>Life events</dt><dd>${k.lifeEvents.map((e) => esc(e.e)).join("<br>")} ${chip("knomee")}</dd>` : ""}
          <dt>Readiness</dt><dd>Intent ${k.intent} · Clarity ${k.clarity} · Receptivity ${k.receptivity}${k.provisional ? " (provisional, Adventure " + k.progress + "/5)" : ""}</dd>
        </dl>`,
      actions: [{ label: "Draft email", act: "draft", arg: p.id, primary: true }, { label: "Meeting brief", act: "ask", arg: "Prep me for " + p.first }],
    });
  };

  B.compare = (hid) => {
    const c = E.compareHousehold(hid);
    if (!c) return "";
    const { a, b } = c;
    return `<table class="data"><thead><tr><th></th><th>${esc(a.first)}</th><th>${esc(b.first)}</th><th></th></tr></thead><tbody>
      ${c.rows.map((r) => `<tr><td class="dim">${esc(r.dim)}</td><td>${esc(r.a)}</td><td>${esc(r.b)}</td><td>${r.agree ? '<span class="tag good">aligned</span>' : '<span class="tag warn">differs</span>'}</td></tr>`).join("")}
      </tbody></table>
`;
  };

  B.meetingBrief = (hid, opts = {}) => {
    const m = E.members(hid), lead = m.reduce((x, y) => (y.knomee.kq > x.knomee.kq ? y : x));
    const s = KA.state.settings, name = E.householdName(hid);
    const meet = lead.crm.meeting;
    const couple = m.length > 1 ? E.compareHousehold(hid) : null;
    const playbook = s.firmPlaybook ? m.map((p) => KA.DATA.firmPlaybook[p.knomee.niche]).filter(Boolean).filter((v, i, a) => a.indexOf(v) === i) : [];
    const events = m.flatMap((p) => p.knomee.lifeEvents || []).filter((e, i, a) => a.findIndex((x) => x.e === e.e) === i);
    let headline = `${esc(lead.first)} is ready (KQ ${lead.knomee.kq}). Lead with what they told Knomee matters most.`;
    const raman = hid === "raman";
    if (couple) headline = raman ? `They agree on the kids. They <b>disagree</b> on what the acquisition money is for.` : `${esc(name)} are aligned on ${couple.agreeCount} of ${couple.rows.length} things. Plan for one shared conversation.`;
    return U.card({
      title: `🗓️ ${meet ? esc(meet.time) + " · " : ""}${esc(name)}: your 60-second brief`,
      html: `<p style="font-size:15px">${headline}</p>
        ${couple ? `<div class="sec"><b>Household comparison ${chip("knomee")}</b>${B.compare(hid)}</div>` : ""}
        <div class="sec"><b>In their words ${chip("knomee")}</b>${m.map((p) => `<div class="quote">${esc(p.first)}: “${esc(p.knomee.concern)}”</div>`).join("")}</div>
        <div class="sec"><b>What's changing ${chip("knomee")} ${chip("hubspot")}</b>
          <ul>${events.map((e) => `<li>${esc(e.e)}</li>`).join("")}
          <li>${esc(lead.crm.incomeBand || "")} · ${E.money(lead.crm.investable)} est. investable today · came from ${esc(lead.crm.source)}</li></ul></div>
        <div class="sec"><b>Questions they asked in Knomee</b><ul>${m.flatMap((p) => p.knomee.questions.map((q) => `<li>${esc(p.first)}: “${esc(q)}”</li>`)).join("")}</ul></div>
        <div class="sec"><b>Suggested flow</b><ol style="margin:0;padding-left:18px">
          ${couple && raman ? `<li>Ask each of them: “What is the acquisition money <i>for</i>?” Let Dev answer first.</li>
          <li>Show protection first (insurance gap, concentration risk), then show how that same plan creates Priya's work-optional date.</li>
          <li>Close on the shared goal: the kids' education, fully funded.</li>`
          : lead.knomee.playbook ? lead.knomee.playbook.map((x) => `<li>${esc(x)}</li>`).join("") : ""}
        </ol>
        ${couple && raman ? `<p class="small" style="margin-top:6px"><b>Avoid:</b> leading with returns. Dev's comfort with risk is 2/5.</p>` : lead.knomee.avoid ? `<p class="small"><b>Avoid:</b> ${esc(lead.knomee.avoid)}</p>` : ""}
        </div>
        ${playbook.length ? `<div class="sec"><b>${esc(KA.CONFIG.firm)} playbook</b>${playbook.map((x) => `<p class="small">✔ ${esc(x)}</p>`).join("")}</div>` : ""}`,
      actions: opts.noActions ? [] : [
        { label: "Add talking points to HubSpot", act: "log", arg: "Talking points added to the Raman deal in HubSpot", primary: true },
        { label: "Open in " + U.names().cal, act: "toast", arg: "Brief attached to the calendar invite (simulated)" },
        { label: "After the meeting: log my notes", act: "ask", arg: "Log my meeting notes" },
      ],
    });
  };

  B.cold = () => {
    const list = E.goingCold();
    if (!list.length) return "<p>Nobody ready is slipping right now. 👍</p>";
    return list.map((h) => `<div class="person-row"><div>
        <div class="nm">${esc(h.name)} ${U.kq(h.p.knomee.kq)}</div>
        <div>${chip("hubspot", "No touch in " + h.p.crm.lastTouchDaysAgo + " days")}${chip("knomee", h.p.knomee.goals[0].t)}</div>
        ${h.promise ? `<div class="callout warn" style="margin-top:6px">⚠️ From your meeting notes: <i>“${esc(h.promise)}”</i> Not sent yet.</div>` : ""}
      </div><div>${U.actions([{ label: "Review draft", act: "draft", arg: h.p.id, primary: true }])}</div></div>`).join("");
  };

  B.activation = () => {
    const list = E.unfinished();
    return list.map((p) => {
      const t = E.toolkitFor(p);
      return `<div class="person-row"><div>
          <div class="nm">${esc(p.name)} ${U.kq(p.knomee.kq, true)}</div>
          <div>${chip("knomee", "Adventure " + p.knomee.progress + "/5 · stopped at “" + p.knomee.stalledAt + "” " + p.knomee.stalledDaysAgo + " days ago")}${chip("hubspot", "Opened " + p.crm.emailsOpened + " emails")}</div>
          <div class="small" style="margin-top:4px">Send: <b>${esc(t.title)}</b> <span class="muted">(Activation toolkit · ${esc(t.kind)})</span>, personalized with what ${esc(p.first)} already shared: “${esc(p.knomee.goals[0].t)}”.</div>
        </div><div>${U.actions([{ label: "Preview email", act: "draft", arg: p.id, primary: true }])}</div></div>`;
    }).join("");
  };

  B.events = () =>
    `<ul>${E.lifeEvents().map((x) => `<li><b>${esc(x.p.name)}:</b> ${esc(x.e)} ${x.money ? '<span class="tag warn">money in motion</span>' : ""}</li>`).join("")}</ul>`;

  B.convertBars = () => {
    const st = E.stats(), max = Math.max(st.withK.days, st.without.days);
    return `<div class="bars" role="img" aria-label="Median days to convert: ${st.withK.days} with Knomee, ${st.without.days} without">
        <div class="bar-row"><span>Finished Knomee first</span><span class="bar-track"><span class="bar" style="width:${(st.withK.days / max) * 70}%" title="${st.withK.days} days median (${st.withK.won} clients won)"></span><span class="bar-val">${st.withK.days} days</span></span></div>
        <div class="bar-row"><span>Without Knomee</span><span class="bar-track"><span class="bar muted" style="width:${(st.without.days / max) * 70}%" title="${st.without.days} days median (${st.without.won} clients won)"></span><span class="bar-val">${st.without.days} days</span></span></div>
      </div>
      <p class="small muted">Median days from first contact to signed client, last 12 months. Win rate: ${st.withK.rate}% with Knomee vs ${st.without.rate}% without.</p>`;
  };

  B.groups = () => {
    const st = E.stats(), maxRate = Math.max(...st.niches.map((n) => n.rate));
    return `<table class="data"><thead><tr><th>Household group (Knomee profile)</th><th>Converted</th><th class="num">Median days</th><th class="num">Avg. new assets</th></tr></thead><tbody>
      ${st.niches.map((n, i) => `<tr class="${i < 2 && !n.small ? "hl" : ""}"><td>${esc(n.niche)} <span class="muted small">(${n.n}${n.small ? " · too few to tell" : ""})</span></td>
        <td class="nowrap"><span class="mini-bar" style="width:${(n.rate / maxRate) * 70}px" title="${n.won} of ${n.n} converted"></span>${n.rate}%</td>
        <td class="num">${n.won ? n.days : "–"}</td><td class="num">${n.won ? E.money(n.assets) : "–"}</td></tr>`).join("")}
      </tbody></table>
      <p class="small" style="margin-top:8px">🏠 Households where <b>both partners</b> did Knomee closed in <b>${st.both.days} days</b> (median) vs ${st.single.days} when only one did.</p>`;
  };

  B.pipeline = () => {
    const pl = E.pipeline();
    return `<p><b>${E.money(pl.expected)}</b> in expected new assets this quarter, from ${E.money(pl.total)} in open opportunities across ${pl.households.length} households.</p>
      <table class="data"><thead><tr><th>Household</th><th>Stage</th><th class="num">KQ</th><th class="num">Likelihood</th><th class="num">Assets</th></tr></thead><tbody>
      ${pl.households.slice(0, 6).map((h) => `<tr><td>${esc(h.name)}</td><td>${esc(h.stage)}</td><td class="num">${h.lead.knomee.kq}</td><td class="num">${Math.round(h.prob * 100)}%</td><td class="num">${E.money(h.assets)}</td></tr>`).join("")}
      </tbody></table>
      <p class="small muted" style="margin-top:6px">Likelihood = CRM stage, adjusted by Knomee readiness (KQ). ${chip("hubspot")}${chip("knomee")}</p>`;
  };

  B.kqWhy = (p) => {
    const k = p.knomee;
    const bar = (l, v) => `<div class="bar-row"><span>${l}</span><span class="bar-track"><span class="bar" style="width:${v * 0.7}%"></span><span class="bar-val">${v}</span></span></div>`;
    return `<p>${esc(p.first)}'s Knomee Quotient is <b>${k.kq}</b>, the average of three parts built from the answers in the Adventures:</p>
      <div class="bars">${bar("Intent: wants to act", k.intent)}${bar("Clarity: knows what they want", k.clarity)}${bar("Receptivity: open to an advisor", k.receptivity)}</div>`;
  };

  /* ---------- Drafts (the agent drafts, the advisor sends) ---------- */
  KA.drafts = {
    build(id) {
      const p = E.person(id), me = KA.CONFIG.advisor.first, k = p.knomee;
      if (k.progress < 5) return {
        to: p.name, subject: "You're halfway there",
        body: `Hi ${p.first},\n\nYou made it through the first two parts of your Knomee experience. Thank you! One thing you shared stuck with me: "${k.goals[0].t.toLowerCase()}". That's exactly the kind of goal worth planning around before the wedding, not after.\n\nThe next part ("Future You") takes about 6 minutes, and it's the piece that lets me come to our first conversation with ideas that are actually about you two.\n\n[Continue where you left off]\n\nWarmly,\n${me}`,
      };
      if (p.crm.lastTouchDaysAgo >= 14) return {
        to: p.name, subject: "Your lake-house plan (as promised)",
        body: `Hi ${p.first},\n\nI owe you the lake-house analysis I promised. Sorry it took longer than I said. Here's the short version:\n\n• A Door County place in the range you mentioned looks doable within 3 years.\n• It doesn't require touching your retirement accounts if we adjust how the practice pays you.\n• The bigger unlock is the goal you shared: a practice that runs without you two days a week. That's what makes the lake house a life, not just a property.\n\nI've attached the one-page analysis. Could we take 30 minutes next week to walk through it?\n\nBest,\n${me}`,
      };
      if (k.kq < 60) return {
        to: p.name, subject: "A simple way to see where it all goes",
        body: `Hi ${p.first},\n\nThanks for doing the Knomee experience. You mentioned that spending "crept up" and it's hard to see where it goes. You're far from alone in that.\n\nHere's a one-page guide we use with families to get cash flow clear in about 20 minutes. No meeting needed. If it's useful and you'd like a second pair of eyes, I'm here.\n\nBest,\n${me}`,
      };
      const ref = p.crm.referredBy ? ` ${p.crm.referredBy.replace(/ \(.*\)/, "").replace(/^the /, "The ")} thought we should meet, and` : "";
      const lead = p.knomee.niche === "Confident Delegator"
        ? `you said you'd like someone to "just own it". That's exactly how I like to work.`
        : `what you shared about "${k.goals[0].t.toLowerCase()}" is the kind of goal I love helping with.`;
      return {
        to: p.name, subject: "Great to e-meet you",
        body: `Hi ${p.first},\n\nThank you for completing your Knomee experience.${ref} after reading your results, ${lead}\n\n${(k.lifeEvents || []).find((e) => /401/.test(e.e)) ? "One quick, practical thing I can take off your plate right away: consolidating your old 401(k)s. We handle the paperwork end-to-end.\n\n" : ""}Would a 20-minute call this week work? Here are two times: [Tue 12:30] [Thu 5:15]\n\nBest,\n${me}`,
      };
    },
  };

  /* ---------- Q&A router ------------------------------------------ */
  const s = () => KA.state.settings;
  const save = () => KA.app.saveSettings();
  const label = (id) => KA.INSIGHTS.find((i) => i.id === id).label;

  const TOPIC_WORDS = [
    ["convert", /time to convert|convert/], ["household", /household|couple|partner/], ["cold", /cold|slipping/],
    ["events", /life event|money in motion/], ["meeting", /meeting|prep|brief/], ["pipeline", /pipeline|forecast/],
    ["handoff", /handoff|salesforce/], ["ready", /ready|who to call/], ["activation", /adventure|activation|unfinished/],
  ];

  const INTENTS = [
    { id: "settings-off", re: /(stop|turn off|pause|no more|mute|disable).*(alert|real.?time|ping|notif)/, run() { s().realtime = false; save(); return `<p>Done. Real-time alerts are <b>off</b>. You'll get everything in your ${esc(s().briefTime)} morning brief instead. Say “turn alerts back on” anytime.</p>`; } },
    { id: "settings-on", re: /(turn|switch).*(on|back on)|resume|enable/, test: (t) => /alert|real.?time|ping|notif/.test(t), run() { s().realtime = true; save(); return `<p>Real-time alerts are <b>on</b> again. I'll only ping you when someone crosses KQ ${s().threshold} or something time-sensitive happens.</p>`; } },
    { id: "settings-threshold", re: /\b(set|change|raise|lower|only|above|over|at least|move)\b/, test: (t) => /\d{2}/.test(t) && /kq|threshold|readiness|ready/.test(t), run(t) { const n = +(t.match(/\d{2}/) || [75])[0]; s().threshold = Math.max(50, Math.min(95, n)); save(); const r = E.readyToCall(); return `<p>Got it. I'll treat KQ <b>${s().threshold}+</b> as “ready”. That's ${r.length} household${r.length === 1 ? "" : "s"} right now:</p>${B.readyList(r, { noActions: true })}`; } },
    { id: "settings-focus", re: /(focus|prioriti[sz]e|lead with|show me more|more about|care (most )?about|most important)/, test: (t) => TOPIC_WORDS.some(([, r]) => r.test(t)), run(t) { const hit = TOPIC_WORDS.find(([, r]) => r.test(t)); const id = hit[0]; s().priorities = [id, ...s().priorities.filter((x) => x !== id)]; s().off = s().off.filter((x) => x !== id); save(); return `<p>Updated. <b>${esc(label(id))}</b> now leads your morning brief. Your order is: ${E.activePriorities().slice(0, 4).map((i) => esc(i.short)).join(" → ")}.</p>`; } },
    { id: "snooze", re: /remind me|snooze|later|tomorrow|not now/, run() { return `<p>OK. I'll bring this back tomorrow at 9:00 AM, unless something changes first (a reply, a new Knomee result).</p>`; } },
    { id: "referral", re: /wallace|referr|who sent|introduc/, run() { const p = E.person("marcus"); return `<p>From your HubSpot notes on ${esc(p.name)} ${chip("hubspot")}:</p><div class="quote">${esc(p.crm.notes[0].replace(/^Referral from [^:]+: /, ""))}</div><p class="small">The Wallaces have been clients for 4 years. A quick thank-you to them after you speak with Marcus keeps the referral loop warm.</p>${U.actions([{ label: "Draft thank-you to the Wallaces", act: "log", arg: "Thank-you note drafted (simulated)" }])}`; } },
    { id: "their-questions", re: /what did (they|he|she|\w+) ask|questions (they|he|she) asked|asked in knomee|their questions/, run(t, who) {
        const hid = who[0] ? who[0].household : (E.meetingsToday()[0] || {}).id; const m = E.members(hid);
        const qs = m.flatMap((p) => p.knomee.questions.map((q) => `<li>${esc(p.first)}: “${esc(q)}”</li>`)).join("");
        return `<p>Questions ${esc(E.householdName(hid))} asked inside their Knomee Adventures ${chip("knomee")}:</p><ul>${qs || "<li>None yet</li>"}</ul><p class="small">💡 Answering their own question in the first 10 minutes is the fastest way to build trust.</p>`; } },
    { id: "log-notes", re: /log (my )?(meeting )?notes|after the meeting/, run() { return `<p>Sure. After the meeting, just tell me (or forward your notetaker's summary) and I'll:</p><ul><li>file a clean summary on the deal in HubSpot,</li><li>pull out any <b>promises you made</b> and turn them into tasks with due dates,</li><li>update their Knomee profile if something changed (new goal, life event).</li></ul><p class="small muted">${s().writeBack === "ask" ? "You've asked me to check with you before writing to the CRM, so you'll get a preview first." : "You've allowed me to log notes automatically."}</p>`; } },
    { id: "draft", re: /\b(draft|write|compose|email|text|message)\b/, test: (t, who) => who.length > 0, run(t, who) { setTimeout(() => KA.app.openDraft(who[0].id), 300); return `<p>Here's a draft for ${esc(who[0].first)}. It's opening now. I never send anything to a client or prospect on my own. You review, edit and send it from your own ${esc(U.names().mail)}.</p>`; } },
    { id: "kq-why", re: /why.*(kq|score|ready|high|low)|kq.*(mean|built|calculated)|how is .*(kq|score)/, run(t, who) { const p = who[0] || E.person("marcus"); return B.kqWhy(p); } },
    { id: "prep", re: /prep|brief|before (my|the|our) (call|meeting)|meeting with|get ready/, run(t, who) {
        const hid = who[0] ? who[0].household : (E.meetingsToday()[0] || {}).id;
        return hid ? B.meetingBrief(hid) : "<p>You have no meetings with prospects today.</p>"; } },
    { id: "compare", re: /compar|household|partner|couple|spouse|both of them|husband|wife/, run(t, who) {
        const hh = who.find((p) => E.members(p.household).length > 1);
        if (hh) { const c = E.compareHousehold(hh.household); return `<p><b>${esc(E.householdName(hh.household))}</b>: aligned on ${c.agreeCount} of ${c.rows.length} things.</p>${B.compare(hh.household)}<p class="small" style="margin-top:8px">💡 Where they differ is where the conversation is. Ask each partner separately before showing numbers.</p>`; }
        return `<p>Here's how your household groups compare (last 12 months):</p>${B.groups()}<p class="small" style="margin-top:6px">Ask “compare the Ramans” or “compare Sofia and Luca” to see partners side by side.</p>`; } },
    { id: "handoff", re: /handoff|hand.?off|salesforce|onboard|closed|signed|whitfield/, run() { setTimeout(() => KA.app.go("handoff"), 900); return `<p>The Whitfields signed today. I'm taking you to their Salesforce record, where their Knomee context now lives for the onboarding team.</p>`; } },
    { id: "cold", re: /cold|slipp|haven.?t (talked|contacted|heard|called)|forgot|follow.?up|promis/, run() { return `<p>These ready prospects are slipping:</p>${B.cold()}`; } },
    { id: "convert", re: /time to convert|how long|convert faster|conversion|speed|days to|close faster|how fast/, run() { const st = E.stats(); return `<p>In your practice, prospects who finish Knomee before the first meeting become clients <b>${st.faster}% faster</b>:</p>${B.convertBars()}<p class="small">Fastest sources: ${st.sources.slice(0, 2).map((x) => esc(x.source) + " (" + x.days + " days)").join(", ")}.</p>`; } },
    { id: "activation", re: /what should i send|content|toolkit|finish|unfinished|halfway|didn.?t finish|nudge|adventure/, run() { return `<p>These prospects started Knomee but didn't finish. Here's what I'd send, from the Activation toolkit:</p>${B.activation()}`; } },
    { id: "pipeline", re: /pipeline|forecast|aum|new assets|quarter|expect|revenue/, run() { return B.pipeline(); } },
    { id: "events", re: /life event|money in motion|event|inherit|selling|sale|baby|retir|divorce|job change/, run() { return `<p>Life events and money in motion across your prospects:</p>${B.events()}`; } },
    { id: "niche", re: /niche|target|marketing|campaign|\bads?\b|linkedin|best prospects|which prospects|what kind of/, run() { const st = E.stats(); return `<p>Your best-converting groups are <b>${esc(st.niches[0].niche)}</b> and <b>${esc(st.niches[1].niche)}</b>. That's who your next LinkedIn campaign should speak to.</p>${B.groups()}`; } },
    { id: "profile", re: /.*/, test: (t, who) => who.length > 0, run(t, who) { return B.profile(who[0]); } },
    { id: "ready", re: /who.*(call|reach|contact|talk)|ready|priorit|today|focus|first|hot/, run() { return `<p>Call these first. Ready, and you haven't spoken yet:</p>${B.readyList(E.readyToCall())}`; } },
    { id: "help", re: /help|what can you|how do you work|who are you|what do you do/, run() { return `<p>I join what Knomee learns (readiness, goals, life events, in their own words) with your HubSpot and Salesforce data, then tell you <b>who</b> to talk to, <b>why now</b> and <b>what to say</b>. Try:</p><ul><li>Who should I call today?</li><li>Compare the Ramans</li><li>How long does it take to convert?</li><li>Who's going cold?</li><li>Stop real-time alerts</li></ul>`; } },
  ];

  KA.chat = {
    answer(text) {
      const t = text.toLowerCase().trim();
      const who = E.findMentioned(t);
      for (const it of INTENTS) {
        if (it.re.test(t) && (!it.test || it.test(t, who))) return { id: it.id, html: it.run(t, who) };
      }
      return {
        id: "unanswered",
        html: `<p>I can't answer that one in this prototype yet, but I've <b>logged your question</b> for the Knomee team. Questions like yours decide what the real agent learns next. 🙏</p><p class="small muted">Try: “who should I call today?”, “compare the Ramans”, “who's going cold?”</p>`,
      };
    },

    /* Mount a composer + suggestion chips under a message list */
    mount(id, suggestions) {
      const box = document.querySelector(`[data-composer="${id}"]`);
      if (!box) return;
      box.innerHTML = `<div class="suggest">${(suggestions || []).map((q) => `<button type="button">${esc(q)}</button>`).join("")}</div>
        <form><input aria-label="Message the Knomee agent" placeholder="Ask your Knomee agent anything…" autocomplete="off"><button class="send" type="submit">Send</button></form>`;
      const input = box.querySelector("input");
      box.querySelectorAll(".suggest button").forEach((b) => b.addEventListener("click", () => KA.chat.ask(id, b.textContent)));
      box.querySelector("form").addEventListener("submit", (e) => { e.preventDefault(); const v = input.value.trim(); if (v) { input.value = ""; KA.chat.ask(id, v); } });
    },

    now() { return new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); },

    push(id, html) {
      const list = document.getElementById(id);
      if (!list) return;
      list.insertAdjacentHTML("beforeend", html);
      if (list.scrollHeight > list.clientHeight + 4) list.scrollTop = list.scrollHeight;
      else if (KA.state.chatScroll !== false) list.lastElementChild.scrollIntoView({ behavior: "smooth", block: "nearest" });
    },

    async ask(id, text) {
      KA.chat.push(id, U.msg("me", esc(text), KA.chat.now()));
      KA.chat.push(id, U.typing());
      let res;
      if (KA.CONFIG.liveAiEndpoint) {
        try {
          const r = await fetch(KA.CONFIG.liveAiEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: text, settings: KA.state.settings }) });
          const j = await r.json();
          res = { id: "live", html: `<p>${esc(j.text || "").replace(/\n/g, "<br>")}</p>` };
        } catch (e) { res = KA.chat.answer(text); }
      } else {
        await new Promise((r) => setTimeout(r, 650 + Math.random() * 500));
        res = KA.chat.answer(text);
      }
      const list = document.getElementById(id);
      list && list.querySelector("[data-typing]") && list.querySelector("[data-typing]").remove();
      KA.chat.push(id, U.msg("agent", res.html, KA.chat.now()));
      KA.fb.send("question", { question: text, answered: res.id === "unanswered" ? "no" : "yes", intent: res.id });
    },

    /* ---------- Day-0 setup conversation (writes to the same settings as the Settings page) */
    setup(id) {
      const st = { step: 0, picks: [] };
      const ask = (html, opts, multi) => {
        const btns = opts.map((o) => `<button class="act" data-setup="${esc(o[0])}">${esc(o[1])}</button>`).join("");
        KA.chat.push(id, U.msg("agent", `${html}<div class="actions" data-setup-group>${btns}${multi ? `<button class="act primary" data-setup="__done">Done</button>` : ""}</div>`, KA.chat.now()));
      };
      const hh = E.openHouseholds(), full = hh.filter((h) => E.members(h).every((p) => p.knomee.progress === 5)).length;
      const steps = [
        () => ask(`<p>Hi ${esc(KA.CONFIG.advisor.first)} 👋 I'm your Knomee agent. I'm connected to Knomee, HubSpot, Salesforce and your calendar, and I can already see <b>${hh.length} prospect households</b> in your pipeline, ${full} with a complete Knomee profile.</p><p>Three quick questions so I only bother you with what matters. <b>What's your main growth goal this quarter?</b></p>`,
          [["more", "Convert more prospects"], ["faster", "Convert faster"], ["households", "Grow existing households"], ["fit", "Find better-fit prospects"]]),
        () => ask(`<p>Got it. <b>Which of these should I surface first?</b> Pick up to 3, in order.</p>`, KA.INSIGHTS.map((i) => [i.id, i.icon + " " + i.short]), true),
        () => ask(`<p><b>How should I reach you?</b></p>`, [["rt", "Real-time when it matters + morning brief"], ["brief", "Morning brief only"], ["weekly", "Weekly recap only"]]),
        () => ask(`<p>Last one. <b>When I write to HubSpot or Salesforce (notes, tasks, handoffs)…</b></p>`, [["ask", "Always ask me first"], ["notes", "Log notes automatically, ask before anything else"]]),
      ];
      const finish = () => {
        const set = KA.state.settings;
        const top = E.activePriorities().slice(0, 3).map((i) => esc(i.label));
        KA.chat.push(id, U.msg("agent", `<p>All set ✅ Here's what I'll do:</p><ul>
          <li>Lead with: <b>${top.join("</b>, <b>")}</b></li>
          <li>${set.realtime ? "Ping you in real time only when someone crosses KQ " + set.threshold + " or something is time-sensitive" : "No real-time pings"}${set.weekly ? ", plus a Friday growth recap" : ""}</li>
          <li>Morning brief at ${esc(set.briefTime)}</li>
          <li>${set.writeBack === "ask" ? "Ask before writing anything to your CRM" : "Log notes to your CRM automatically"}</li>
          <li>Never send anything to a client or prospect on my own</li></ul>
          <p class="small muted">Change this anytime by just telling me (“stop real-time alerts”, “focus on households”) or in Settings.</p>`, KA.chat.now()));
        KA.fb.send("setup", { goal: set.goal, top3: E.activePriorities().slice(0, 3).map((i) => i.id).join(", "), delivery: st.delivery || "", writeBack: set.writeBack });
        KA.app.toast("Settings saved. Your morning brief now follows your picks.");
      };
      const list = document.getElementById(id);
      list.addEventListener("click", (e) => {
        const b = e.target.closest("[data-setup]");
        if (!b) return;
        const v = b.dataset.setup, group = b.closest("[data-setup-group]");
        const set = KA.state.settings;
        if (st.step === 1 && v !== "__done") {
          if (st.picks.includes(v)) { st.picks = st.picks.filter((x) => x !== v); b.classList.remove("done"); b.textContent = b.textContent.replace(/^\d\. /, ""); }
          else if (st.picks.length < 3) { st.picks.push(v); b.classList.add("done"); b.textContent = st.picks.length + ". " + b.textContent; }
          return;
        }
        group.querySelectorAll("button").forEach((x) => (x.disabled = true));
        if (st.step === 0) set.goal = v;
        if (st.step === 1) { if (!st.picks.length) st.picks = ["ready", "meeting", "cold"]; set.priorities = [...st.picks, ...set.priorities.filter((x) => !st.picks.includes(x))]; }
        if (st.step === 2) { st.delivery = v; set.realtime = v === "rt"; set.weekly = true; }
        if (st.step === 3) set.writeBack = v;
        if (v !== "__done") b.classList.add("done");
        const answer = v === "__done" ? st.picks.map((x) => label(x)).join(", ") : b.textContent;
        KA.chat.push(id, U.msg("me", esc(answer), KA.chat.now()));
        KA.app.saveSettings(true);
        st.step++;
        setTimeout(() => (st.step < steps.length ? steps[st.step]() : finish()), 450);
      });
      steps[0]();
    },
  };
})();

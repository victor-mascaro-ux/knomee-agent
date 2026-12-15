/* ------------------------------------------------------------------
   The "insight engine": plain rules that decide WHAT matters and WHEN.
   In the real agent this logic runs on Knomee's servers. An AI model
   (Claude) then only writes the words, so the numbers stay reliable.
   ------------------------------------------------------------------ */
window.KA = window.KA || {};

(function () {
  const D = KA.DATA;

  KA.DEFAULT_SETTINGS = {
    goal: "more",               // more | faster | households | fit
    priorities: ["ready", "meeting", "cold", "household", "convert", "handoff", "events", "activation", "pipeline"],
    off: [],                    // insight ids switched off
    threshold: 75,              // KQ at which a prospect counts as "ready"
    briefTime: "7:30 AM",
    realtime: true,
    weekly: true,
    writeBack: "ask",           // ask | notes | never
    firmPlaybook: true,
    connected: { knomee: true, hubspot: true, salesforce: true, calendar: true, redtail: false, wealthbox: false },
  };

  const E = (KA.engine = {});

  E.money = (n) => {
    if (n == null) return "–";
    if (n >= 1e6) return "$" + (n / 1e6).toFixed(n % 1e6 === 0 ? 0 : 1) + "M";
    if (n >= 1e3) return "$" + Math.round(n / 1e3) + "K";
    return "$" + n;
  };
  E.median = (arr) => {
    if (!arr.length) return 0;
    const s = [...arr].sort((a, b) => a - b), m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
  };
  E.ago = (d) => (d == null ? "never" : d === 0 ? "today" : d === 1 ? "yesterday" : d + " days ago");
  E.dateIn = (days) => {
    const dt = new Date(); dt.setDate(dt.getDate() + days);
    return dt.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  };

  E.person = (id) => D.prospects.find((p) => p.id === id);
  E.members = (hid) => D.prospects.filter((p) => p.household === hid);
  E.householdName = (hid) => {
    const m = E.members(hid);
    if (m.length === 1) return m[0].name;
    const last = m[0].name.split(" ").slice(-1)[0];
    return m.map((p) => p.first).join(" & ") + " " + last;
  };
  E.isOpen = (p) => !p.crm.closedToday && p.crm.lifecycle !== "Customer";
  E.openHouseholds = () => [...new Set(D.prospects.filter(E.isOpen).map((p) => p.household))];

  /* Find people mentioned in free text ("compare the Ramans", "Marcus"). */
  E.findMentioned = (text) => {
    const t = text.toLowerCase();
    const hits = [];
    D.prospects.forEach((p) => {
      const last = p.name.split(" ").slice(-1)[0].toLowerCase();
      if (t.includes(p.first.toLowerCase()) || t.includes(last)) hits.push(p);
    });
    return hits;
  };

  /* Group open prospects by household, keeping the highest-KQ member as lead. */
  function households(filterFn) {
    const map = {};
    D.prospects.filter(E.isOpen).filter(filterFn || (() => true)).forEach((p) => {
      const h = (map[p.household] = map[p.household] || { id: p.household, members: [], lead: p });
      h.members.push(p);
      if (p.knomee.kq > h.lead.knomee.kq) h.lead = p;
    });
    return Object.values(map).map((h) => ({ ...h, name: E.householdName(h.id) }));
  }

  /* 1. Who's ready to call */
  const ACTIVE_STAGES = ["Meeting booked", "Discovery meeting held", "Proposal sent", "Nurture"];
  E.readyToCall = (s) => {
    s = s || KA.state.settings;
    return households((p) => p.knomee.progress === 5 && p.knomee.kq >= s.threshold && !p.crm.meeting && !ACTIVE_STAGES.includes(p.crm.stage))
      .map((h) => {
        const p = h.lead, k = p.knomee, c = p.crm;
        let score = k.kq;
        const why = [{ src: "knomee", t: "KQ " + k.kq }];
        if (k.completedDaysAgo <= 3) { score += 8; why.push({ src: "knomee", t: "Finished Adventure " + E.ago(k.completedDaysAgo) }); }
        else if (k.completedDaysAgo <= 7) { score += 4; why.push({ src: "knomee", t: "Finished " + E.ago(k.completedDaysAgo) }); }
        const ev = (k.lifeEvents || []).find((e) => e.money);
        if (ev) { score += 6; why.push({ src: "knomee", t: "Money in motion" }); }
        if (/referral/i.test(c.source)) { score += 4; why.push({ src: "hubspot", t: "Referral" }); }
        if (!c.touches) { score += 3; why.push({ src: "hubspot", t: "No contact yet" }); }
        else why.push({ src: "hubspot", t: "Last touch " + E.ago(c.lastTouchDaysAgo) });
        if (h.members.length > 1) why.push({ src: "knomee", t: "Both partners did Knomee" });
        return { ...h, score, why, p };
      })
      .sort((a, b) => b.score - a.score);
  };

  /* 2. Going cold (and promises not kept) */
  E.goingCold = () =>
    households((p) => p.knomee.kq >= 70 && (p.crm.lastTouchDaysAgo || 0) >= 14).map((h) => {
      const promise = h.members.flatMap((m) => m.crm.notes).find((n) => /promised/i.test(n));
      return { ...h, p: h.lead, promise };
    });

  /* 3. Unfinished Adventures */
  E.unfinished = () => D.prospects.filter((p) => E.isOpen(p) && p.knomee.progress < 5);

  /* 4. Life events / money in motion */
  E.lifeEvents = () =>
    D.prospects.flatMap((p) => (p.knomee.lifeEvents || []).map((e) => ({ p, ...e })))
      .filter((x, i, arr) => arr.findIndex((y) => y.e === x.e) === i);

  /* 5. Meetings */
  E.meetingsToday = () => households((p) => p.crm.meeting && p.crm.meeting.inDays === 0);
  E.meetingsUpcoming = () => households((p) => p.crm.meeting && p.crm.meeting.inDays > 0);

  /* 6. Household comparison between partners */
  E.compareHousehold = (hid) => {
    const [a, b] = E.members(hid);
    if (!a || !b) return null;
    const rows = [
      { dim: "Readiness (KQ)", a: a.knomee.kq, b: b.knomee.kq, agree: Math.abs(a.knomee.kq - b.knomee.kq) < 8 },
      { dim: "Knomee profile", a: a.knomee.niche, b: b.knomee.niche, agree: a.knomee.niche === b.knomee.niche },
      { dim: "Top goal", a: a.knomee.goals[0].t, b: b.knomee.goals[0].t, agree: a.knomee.goals[0].t === b.knomee.goals[0].t },
      { dim: "Work optional", a: a.knomee.workOptional || "–", b: b.knomee.workOptional || "–", agree: (a.knomee.workOptional || "") === (b.knomee.workOptional || "") },
      { dim: "Comfort with risk", a: (a.knomee.riskComfort || "–") + " / 5", b: (b.knomee.riskComfort || "–") + " / 5", agree: Math.abs((a.knomee.riskComfort || 0) - (b.knomee.riskComfort || 0)) <= 1 },
      { dim: "Confidence today", a: a.knomee.confidence.today + " / 5", b: b.knomee.confidence.today + " / 5", agree: Math.abs(a.knomee.confidence.today - b.knomee.confidence.today) <= 1 },
    ];
    const shared = a.knomee.goals.filter((g) => b.knomee.goals.some((h) => h.t === g.t)).map((g) => g.t);
    shared.filter((g) => g !== a.knomee.goals[0].t).forEach((g) => rows.push({ dim: "Shared goal", a: g, b: "Same goal", agree: true }));
    return { a, b, rows, shared, agreeCount: rows.filter((r) => r.agree).length };
  };

  /* 7. History: time to convert + household groups */
  E.stats = () => {
    const H = D.history;
    const grp = (rows) => {
      const won = rows.filter((r) => r.won);
      return {
        n: rows.length, won: won.length,
        rate: rows.length ? Math.round((won.length / rows.length) * 100) : 0,
        days: E.median(won.map((r) => r.days)),
        assets: won.length ? Math.round(won.reduce((s, r) => s + r.assets, 0) / won.length) : 0,
      };
    };
    const withK = grp(H.filter((r) => r.knomee));
    const without = grp(H.filter((r) => !r.knomee));
    const both = grp(H.filter((r) => r.knomee && r.both));
    const single = grp(H.filter((r) => r.knomee && !r.both));
    const niches = [...new Set(H.map((r) => r.niche))]
      .map((n) => ({ niche: n, ...grp(H.filter((r) => r.niche === n)) }))
      .map((g) => ({ ...g, small: g.n < 3 }))
      .sort((x, y) => x.small - y.small || y.rate - x.rate || x.days - y.days);
    const sources = [...new Set(H.map((r) => r.source))]
      .map((s) => ({ source: s, ...grp(H.filter((r) => r.source === s)) }))
      .sort((x, y) => x.days - y.days);
    return { all: grp(H), withK, without, both, single, niches, sources, faster: Math.round((1 - withK.days / without.days) * 100) };
  };

  /* 8. Pipeline forecast */
  const STAGE_P = { "New lead": 0.1, Engaged: 0.1, "Attempted contact": 0.12, Qualified: 0.25, "Meeting booked": 0.35, "Discovery meeting held": 0.45, "Proposal sent": 0.6, Nurture: 0.05 };
  E.pipeline = () => {
    const hs = households().map((h) => {
      const p0 = STAGE_P[h.lead.crm.stage] || 0.1;
      const adj = Math.max(0.6, Math.min(1.25, h.lead.knomee.kq / 75));
      const prob = Math.min(0.9, p0 * adj);
      return { ...h, stage: h.lead.crm.stage, assets: h.lead.crm.investable, prob, expected: h.lead.crm.investable * prob };
    }).sort((a, b) => b.expected - a.expected);
    return { households: hs, total: hs.reduce((s, h) => s + h.assets, 0), expected: hs.reduce((s, h) => s + h.expected, 0) };
  };

  /* Activation toolkit recommendation for a stalled prospect */
  E.toolkitFor = (p) => {
    if (p.knomee.progress < 5) return D.toolkit.find((t) => t.id === "halfway");
    if (p.knomee.niche === "Cash Flow Stressed") return D.toolkit.find((t) => t.id === "cashflow");
    return D.toolkit.find((t) => t.id === "video");
  };

  /* Ordered, enabled priorities */
  E.activePriorities = (s) => {
    s = s || KA.state.settings;
    return s.priorities.filter((id) => !s.off.includes(id)).map((id) => KA.INSIGHTS.find((i) => i.id === id));
  };
})();

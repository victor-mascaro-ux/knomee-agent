/* ------------------------------------------------------------------
   Synthetic demo data. EVERY person and firm here is fictional.
   Three sources are modelled, the same three the real agent would join:
     knomee  → what Knomee learns in the Adventures (KQ, niche, goals…)
     crm     → HubSpot, the prospect-phase CRM (stage, touches, notes…)
     sf      → Salesforce, the client-phase CRM (only after conversion)
   Dates are stored as "days ago" / "in days" so the demo always looks fresh.
   ------------------------------------------------------------------ */
window.KA = window.KA || {};

KA.DATA = {
  prospects: [
    {
      id: "marcus", household: "bell", name: "Marcus Bell", first: "Marcus", age: 44,
      occupation: "Anesthesiologist", employer: "Regional hospital group", location: "Evanston, IL",
      householdNote: "Married to Jamie; two kids (9 and 12)",
      crm: {
        stage: "New lead", lifecycle: "Lead", source: "Client referral",
        referredBy: "the Wallace household (clients for 4 years)",
        createdDaysAgo: 6, lastTouchDaysAgo: null, touches: 0, emailsOpened: 2,
        meeting: null, incomeBand: "$450–550K", investable: 2400000,
        notes: ["Referral from Kendra Wallace: \"He's brilliant, but drowning in paperwork.\""],
      },
      knomee: {
        progress: 5, completedDaysAgo: 0, completedTime: "8:52 AM",
        kq: 91, intent: 94, clarity: 88, receptivity: 91,
        niche: "Confident Delegator",
        confidence: { longTerm: 5, today: 4 },
        joy: "Choice & freedom",
        goals: [
          { t: "Pay for both kids' college without delaying retirement", when: "5–10 yrs" },
          { t: "Consolidate 4 old accounts into one plan", when: "< 12 months" },
          { t: "Retire at 58 and teach part-time", when: "10+ yrs" },
        ],
        concern: "I'm good at my job, not at this. I want someone to just own it.",
        futureYou: "A cottage on Lake Michigan, teaching residents two days a week",
        lifeEvents: [{ e: "Changed employers: 2 old 401(k)s (~$900K) not yet rolled over", daysAgo: 95, money: true }],
        questions: ["Should I roll my old 401(k)s into one place?"],
        playbook: [
          "Open with delegation: \"What would you like completely off your plate?\"",
          "Show one simple picture: college + retirement funded together",
          "Offer to handle the 401(k) rollover paperwork end-to-end",
        ],
        avoid: "Heavy portfolio jargon in the first call: he wants it handled, not explained",
      },
    },
    {
      id: "priya", household: "raman", name: "Priya Raman", first: "Priya", age: 41,
      occupation: "VP of Product", employer: "Software company", location: "Austin, TX",
      householdNote: "Married to Dev; two kids (6 and 10)",
      crm: {
        stage: "Meeting booked", lifecycle: "SQL", source: "LinkedIn ad → Knomee Adventure",
        createdDaysAgo: 12, lastTouchDaysAgo: 5, touches: 3, emailsOpened: 6,
        meeting: { inDays: 0, time: "10:30 AM", title: "Intro meeting: Raman household" },
        incomeBand: "$500–600K (household)", investable: 1600000,
        notes: ["Booked via Knomee results page. Wants both spouses on the call."],
      },
      knomee: {
        progress: 5, completedDaysAgo: 8,
        kq: 86, intent: 90, clarity: 84, receptivity: 84,
        niche: "Work-Optional Seeker",
        confidence: { longTerm: 4, today: 3 },
        joy: "Time with family",
        goals: [
          { t: "Make work optional by 45", when: "1–5 yrs" },
          { t: "Kids' education fully funded", when: "5–10 yrs" },
        ],
        concern: "I don't want to look back and realize I worked through the years the kids were home.",
        futureYou: "Mornings with the kids, consulting on her own terms",
        lifeEvents: [{ e: "Dev's startup is being acquired: est. $2–3M liquidity in ~60 days", daysAgo: 20, money: true }],
        questions: ["Can we afford for me to go part-time in 3 years?"],
        riskComfort: 4, workOptional: "Within 5 years",
        playbook: ["Let each spouse say what the acquisition money is FOR before showing numbers"],
      },
    },
    {
      id: "dev", household: "raman", name: "Dev Raman", first: "Dev", age: 43,
      occupation: "Co-founder", employer: "Medical-device startup", location: "Austin, TX",
      householdNote: "Married to Priya; two kids (6 and 10)",
      crm: {
        stage: "Meeting booked", lifecycle: "SQL", source: "LinkedIn ad → Knomee Adventure",
        createdDaysAgo: 12, lastTouchDaysAgo: 5, touches: 3, emailsOpened: 2,
        meeting: { inDays: 0, time: "10:30 AM", title: "Intro meeting: Raman household" },
        incomeBand: "$500–600K (household)", investable: 1600000, notes: [],
      },
      knomee: {
        progress: 5, completedDaysAgo: 6,
        kq: 72, intent: 70, clarity: 66, receptivity: 80,
        niche: "Family Protector",
        confidence: { longTerm: 3, today: 2 },
        joy: "Security",
        goals: [
          { t: "Protect the family if something happens to me", when: "< 12 months" },
          { t: "Kids' education fully funded", when: "5–10 yrs" },
        ],
        concern: "Almost everything we have is tied up in my company. If it goes wrong, we're exposed.",
        futureYou: "Still building things, but without the risk hanging over the family",
        lifeEvents: [{ e: "Company acquisition closing in ~60 days", daysAgo: 20, money: true }],
        questions: ["How much life insurance do we actually need?"],
        riskComfort: 2, workOptional: "Not before 60",
        playbook: ["Address protection first: insurance gap + concentration risk"],
      },
    },
    {
      id: "thomas", household: "whitfield", name: "Thomas Whitfield", first: "Thomas", age: 63,
      occupation: "Partner (retiring)", employer: "Civil engineering firm", location: "Naperville, IL",
      householdNote: "Married to Grace; 3 adult children, 5 grandchildren",
      crm: {
        stage: "Closed won", lifecycle: "Customer", source: "Webinar: \"Retiring with purpose\"",
        createdDaysAgo: 41, lastTouchDaysAgo: 0, touches: 9, emailsOpened: 14,
        meeting: null, incomeBand: "$300–400K", investable: 3200000, closedToday: true,
        notes: [
          "Promised: intro to an estate attorney by end of month.",
          "Wants the donor-advised fund opened BEFORE Dec 31 (tax year).",
          "Grace prefers email + morning calls. Thomas wants quarterly in-person reviews.",
          "Daughter Emma (34) just opened her own physical-therapy practice.",
        ],
      },
      knomee: {
        progress: 5, completedDaysAgo: 39,
        kq: 84, intent: 86, clarity: 85, receptivity: 81, niche: "Legacy & Giving",
        confidence: { longTerm: 4, today: 4 }, joy: "Giving back",
        goals: [
          { t: "Open a donor-advised fund for the family foundation idea", when: "< 12 months" },
          { t: "Help the grandkids with college", when: "5–10 yrs" },
          { t: "Retire in 18 months with no lifestyle change", when: "1–5 yrs" },
        ],
        concern: "We don't want our kids to argue about money when we're gone.",
        futureYou: "Summers with all the grandkids at the lake",
        lifeEvents: [{ e: "Retiring in 18 months", daysAgo: 30, money: true }],
        questions: ["How do we involve the kids without giving them everything now?"],
      },
    },
    {
      id: "grace", household: "whitfield", name: "Grace Whitfield", first: "Grace", age: 61,
      occupation: "Retired teacher · nonprofit board chair", employer: "", location: "Naperville, IL",
      householdNote: "Married to Thomas",
      crm: { stage: "Closed won", lifecycle: "Customer", source: "Webinar: \"Retiring with purpose\"", createdDaysAgo: 41, lastTouchDaysAgo: 0, touches: 9, emailsOpened: 11, meeting: null, investable: 3200000, closedToday: true, notes: [] },
      knomee: {
        progress: 5, completedDaysAgo: 38,
        kq: 80, intent: 78, clarity: 83, receptivity: 79, niche: "Legacy & Giving",
        confidence: { longTerm: 4, today: 3 }, joy: "Giving back",
        goals: [{ t: "A family giving tradition the grandkids join", when: "1–5 yrs" }],
        concern: "I want to be sure the giving doesn't put our own retirement at risk.",
        lifeEvents: [], questions: [],
      },
    },
    {
      id: "aisha", household: "okafor", name: "Aisha Okafor", first: "Aisha", age: 46,
      occupation: "Dentist · practice owner", employer: "Own practice (12 staff)", location: "Oak Park, IL",
      householdNote: "Single; one teenager",
      crm: {
        stage: "Discovery meeting held", lifecycle: "Opportunity", source: "LinkedIn ad → Knomee Adventure",
        createdDaysAgo: 33, lastTouchDaysAgo: 19, touches: 4, emailsOpened: 5,
        meeting: null, incomeBand: "$350–400K", investable: 1100000,
        notes: ["Discovery call: promised to send a lake-house affordability analysis by Friday."],
      },
      knomee: {
        progress: 5, completedDaysAgo: 30,
        kq: 78, intent: 82, clarity: 80, receptivity: 72, niche: "Real Estate Expander",
        confidence: { longTerm: 4, today: 3 }, joy: "Experiences",
        goals: [{ t: "Buy a lake house in Door County", when: "1–5 yrs" }, { t: "Practice that runs without me 2 days a week", when: "1–5 yrs" }],
        concern: "I don't want the practice to own my whole life.",
        futureYou: "Long weekends on the lake with her daughter",
        lifeEvents: [], questions: ["Can I buy the lake house without touching retirement?"],
      },
    },
    {
      id: "hannah", household: "kim", name: "Hannah Kim", first: "Hannah", age: 34,
      occupation: "Architect", employer: "Design studio", location: "Chicago, IL",
      householdNote: "Engaged",
      crm: {
        stage: "Engaged", lifecycle: "MQL", source: "LinkedIn ad → Knomee Adventure",
        createdDaysAgo: 14, lastTouchDaysAgo: 9, touches: 1, emailsOpened: 3, meeting: null,
        incomeBand: "$150–200K", investable: 280000, notes: [],
      },
      knomee: {
        progress: 2, stalledDaysAgo: 9, stalledAt: "Future You",
        kq: 64, provisional: true, intent: 70, clarity: 55, receptivity: 67, niche: "Lifestyle Designer",
        confidence: { longTerm: 3, today: 3 }, joy: "Experiences",
        goals: [{ t: "Buy our first home after the wedding", when: "1–5 yrs" }],
        concern: "We're about to combine finances and I don't know where to start.",
        lifeEvents: [{ e: "Getting married in the spring", daysAgo: -120 }], questions: [],
      },
    },
    {
      id: "omar", household: "haddad", name: "Omar Haddad", first: "Omar", age: 55,
      occupation: "Owner", employer: "HVAC company (40 employees)", location: "Schaumburg, IL",
      householdNote: "Married to Leila; two kids in college",
      crm: {
        stage: "Proposal sent", lifecycle: "Opportunity", source: "Seminar: \"Exit-ready\"",
        createdDaysAgo: 27, lastTouchDaysAgo: 4, touches: 6, emailsOpened: 8, meeting: null,
        incomeBand: "$600K+", investable: 1900000,
        notes: ["Proposal sent. He asked: \"what happens to my people after I sell?\""],
      },
      knomee: {
        progress: 5, completedDaysAgo: 24,
        kq: 83, intent: 88, clarity: 76, receptivity: 85, niche: "Work-Optional Seeker",
        confidence: { longTerm: 4, today: 4 }, joy: "Purpose",
        goals: [{ t: "Sell the business in ~2 years on good terms for the team", when: "1–5 yrs" }],
        concern: "I've worked 60-hour weeks for 25 years. I don't know who I am without it.",
        lifeEvents: [{ e: "Planning to sell his business (est. $8M) within 2 years", daysAgo: 24, money: true }],
        questions: ["What do people actually do after they sell?"],
      },
    },
    {
      id: "sofia", household: "marino", name: "Sofia Marino", first: "Sofia", age: 38,
      occupation: "UX researcher (remote)", employer: "", location: "Denver, CO", householdNote: "Married to Luca",
      crm: { stage: "Qualified", lifecycle: "SQL", source: "Client referral", createdDaysAgo: 18, lastTouchDaysAgo: 6, touches: 2, emailsOpened: 4, meeting: null, incomeBand: "$300–350K (household)", investable: 900000, notes: [] },
      knomee: {
        progress: 5, completedDaysAgo: 10, kq: 76, intent: 80, clarity: 82, receptivity: 66, niche: "Lifestyle Designer",
        confidence: { longTerm: 4, today: 4 }, joy: "Experiences",
        goals: [{ t: "Move to Portugal", when: "1–5 yrs" }], concern: "We don't want taxes in two countries to eat the dream.",
        lifeEvents: [], questions: [], riskComfort: 3, workOptional: "Not a goal",
      },
    },
    {
      id: "luca", household: "marino", name: "Luca Marino", first: "Luca", age: 40,
      occupation: "Software architect (remote)", employer: "", location: "Denver, CO", householdNote: "Married to Sofia",
      crm: { stage: "Qualified", lifecycle: "SQL", source: "Client referral", createdDaysAgo: 18, lastTouchDaysAgo: 6, touches: 2, emailsOpened: 1, meeting: null, investable: 900000, notes: [] },
      knomee: {
        progress: 5, completedDaysAgo: 9, kq: 79, intent: 84, clarity: 80, receptivity: 73, niche: "Lifestyle Designer",
        confidence: { longTerm: 4, today: 3 }, joy: "Experiences",
        goals: [{ t: "Move to Portugal", when: "1–5 yrs" }], concern: "Keeping US retirement accounts working after we move.",
        lifeEvents: [], questions: [], riskComfort: 3, workOptional: "Not a goal",
      },
    },
    {
      id: "daniel", household: "osei", name: "Daniel Osei", first: "Daniel", age: 47,
      occupation: "Engineering manager", employer: "Logistics company", location: "Evanston, IL", householdNote: "Married; three kids",
      crm: { stage: "Attempted contact", lifecycle: "Lead", source: "Seminar: \"Exit-ready\"", createdDaysAgo: 9, lastTouchDaysAgo: 2, touches: 1, emailsOpened: 3, meeting: null, incomeBand: "$250–300K", investable: 1300000, notes: ["Left voicemail."] },
      knomee: {
        progress: 5, completedDaysAgo: 3, kq: 80, intent: 84, clarity: 74, receptivity: 82, niche: "Confident Delegator",
        confidence: { longTerm: 4, today: 4 }, joy: "Security",
        goals: [{ t: "Retire at 60 with the house paid off", when: "10+ yrs" }],
        concern: "I manage 40 people all day. I don't want to manage our money too.",
        lifeEvents: [], questions: ["Is our 401(k) allocation too conservative?"],
      },
    },
    {
      id: "rachel", household: "stein", name: "Rachel Stein", first: "Rachel", age: 36,
      occupation: "Attorney", employer: "Law firm", location: "Chicago, IL", householdNote: "Married; newborn",
      crm: { stage: "Engaged", lifecycle: "MQL", source: "LinkedIn ad → Knomee Adventure", createdDaysAgo: 8, lastTouchDaysAgo: null, touches: 0, emailsOpened: 3, meeting: null, incomeBand: "$300–350K (household)", investable: 450000, notes: [] },
      knomee: {
        progress: 5, completedDaysAgo: 2, kq: 73, intent: 76, clarity: 70, receptivity: 73, niche: "Family Protector",
        confidence: { longTerm: 3, today: 2 }, joy: "Security",
        goals: [{ t: "Life insurance + will in place", when: "< 12 months" }],
        concern: "We have a baby now. If something happened to either of us, I don't know what would happen.",
        lifeEvents: [{ e: "New baby (3 weeks ago)", daysAgo: 21 }], questions: ["What should we do first?"],
      },
    },
    {
      id: "nadia", household: "petrova", name: "Nadia Petrova", first: "Nadia", age: 52,
      occupation: "Pharmacist", employer: "Hospital", location: "Skokie, IL", householdNote: "Divorced; one adult son",
      crm: { stage: "Meeting booked", lifecycle: "SQL", source: "Webinar: \"Retiring with purpose\"", createdDaysAgo: 15, lastTouchDaysAgo: 4, touches: 3, emailsOpened: 5, meeting: { inDays: 3, time: "2:00 PM", title: "Discovery: Nadia Petrova" }, incomeBand: "$150–200K", investable: 750000, notes: [] },
      knomee: {
        progress: 5, completedDaysAgo: 11, kq: 77, intent: 80, clarity: 72, receptivity: 79, niche: "Parent Caregiver",
        confidence: { longTerm: 3, today: 2 }, joy: "Security",
        goals: [{ t: "Pay for Mom's care without derailing retirement", when: "< 12 months" }],
        concern: "Mom's care costs more than my mortgage now.",
        lifeEvents: [{ e: "Mother moving into assisted living next month", daysAgo: -30, money: true }], questions: [],
      },
    },
    {
      id: "ben", household: "carter", name: "Ben Carter", first: "Ben", age: 39,
      occupation: "Software engineer", employer: "Tech company", location: "Chicago, IL", householdNote: "Married; two kids",
      crm: { stage: "Nurture", lifecycle: "Lead", source: "LinkedIn ad → Knomee Adventure", createdDaysAgo: 21, lastTouchDaysAgo: 12, touches: 1, emailsOpened: 1, meeting: null, incomeBand: "$250–300K", investable: 350000, notes: [] },
      knomee: {
        progress: 5, completedDaysAgo: 15, kq: 54, intent: 50, clarity: 48, receptivity: 64, niche: "Cash Flow Stressed",
        confidence: { longTerm: 4, today: 2 }, joy: "Enjoying the moment",
        goals: [{ t: "Figure out where the money goes every month", when: "< 12 months" }],
        concern: "Our spending crept up and I can't see where it goes.",
        lifeEvents: [], questions: [],
      },
    },
  ],

  // Already-converted client used for referral context.
  clients: [
    { id: "wallace", name: "James & Kendra Wallace", since: "4 years", aum: 2100000 },
  ],

  /* Closed prospects over the last 12 months (won or lost), used for
     "time to convert" and "household group" comparisons. Fictional. */
  history: [
    // niche, source, knomee (completed Adventure before 1st meeting), both partners, days to close, won, assets ($K)
    ["Confident Delegator", "Referral", true, false, 21, true, 1800],
    ["Confident Delegator", "LinkedIn ad", true, false, 29, true, 1200],
    ["Confident Delegator", "Seminar", true, true, 24, true, 2600],
    ["Confident Delegator", "Webinar", true, false, 33, true, 950],
    ["Confident Delegator", "Referral", false, false, 48, true, 1400],
    ["Confident Delegator", "LinkedIn ad", true, false, 40, false, 0],
    ["Work-Optional Seeker", "LinkedIn ad", true, true, 31, true, 1500],
    ["Work-Optional Seeker", "Seminar", true, false, 38, true, 2200],
    ["Work-Optional Seeker", "Referral", true, true, 27, true, 3100],
    ["Work-Optional Seeker", "Webinar", false, false, 70, false, 0],
    ["Legacy & Giving", "Webinar", true, true, 41, true, 3400],
    ["Legacy & Giving", "Referral", true, true, 36, true, 2800],
    ["Legacy & Giving", "Seminar", false, false, 82, true, 1900],
    ["Legacy & Giving", "Webinar", true, false, 55, false, 0],
    ["Family Protector", "LinkedIn ad", true, true, 44, true, 700],
    ["Family Protector", "LinkedIn ad", true, false, 52, true, 520],
    ["Family Protector", "Referral", false, false, 66, true, 800],
    ["Family Protector", "LinkedIn ad", true, false, 60, false, 0],
    ["Family Protector", "Webinar", false, false, 75, false, 0],
    ["Real Estate Expander", "LinkedIn ad", true, false, 46, true, 1100],
    ["Real Estate Expander", "Referral", true, true, 39, true, 1600],
    ["Real Estate Expander", "LinkedIn ad", false, false, 90, false, 0],
    ["Lifestyle Designer", "Referral", true, true, 49, true, 900],
    ["Lifestyle Designer", "LinkedIn ad", true, false, 58, false, 0],
    ["Lifestyle Designer", "Webinar", false, false, 71, false, 0],
    ["Parent Caregiver", "Webinar", true, false, 47, true, 650],
    ["Parent Caregiver", "Seminar", false, false, 64, true, 700],
    ["Cash Flow Stressed", "LinkedIn ad", true, false, 88, true, 300],
    ["Cash Flow Stressed", "LinkedIn ad", true, false, 95, false, 0],
    ["Cash Flow Stressed", "Webinar", false, false, 110, false, 0],
    ["Cash Flow Stressed", "LinkedIn ad", false, false, 120, false, 0],
    ["Confident Delegator", "Webinar", false, false, 61, true, 1100],
  ].map(([niche, source, knomee, both, days, won, assetsK]) => ({ niche, source, knomee, both, days, won, assets: assetsK * 1000 })),

  /* Activation toolkit content the agent can recommend (fictional titles). */
  toolkit: [
    { id: "halfway", title: "\"You're halfway there\" nudge email", kind: "Email template", fits: "Started the Adventure but stopped" },
    { id: "video", title: "60-second personal video script", kind: "Video script", fits: "Opened emails but no reply" },
    { id: "cashflow", title: "Cash-flow clarity one-pager", kind: "Guide", fits: "Cash Flow Stressed prospects" },
    { id: "couples", title: "\"Planning as a couple\" invitation", kind: "Email template", fits: "Only one partner has done Knomee" },
    { id: "nextgen", title: "Next-generation invitation", kind: "Email template", fits: "Clients' adult children" },
  ],

  /* Firm-approved talking points (firm-level nudges, set by the firm). */
  firmPlaybook: {
    "Work-Optional Seeker": "Firm approach: show a \"work-optional date\" on one page before discussing investments.",
    "Family Protector": "Firm approach: run the protection checklist (insurance, will, guardianship) in meeting 1.",
    "Legacy & Giving": "Firm approach: introduce our estate-planning partner within 30 days of onboarding.",
    "Real Estate Expander": "Firm approach: use the property affordability template, not a generic projection.",
    "Confident Delegator": "Firm approach: offer the 'we handle it' onboarding package with a single checklist.",
  },
};

/* Insight types an advisor can prioritise (used in setup, settings, brief and feedback). */
KA.INSIGHTS = [
  { id: "ready", label: "Who's ready to call", short: "Ready to call", icon: "target", desc: "Prospects with high readiness (KQ) whom you haven't spoken to yet" },
  { id: "convert", label: "Time to convert", short: "Time to convert", icon: "clock", desc: "How fast prospects become clients, and what speeds it up" },
  { id: "household", label: "Household comparison", short: "Households", icon: "house", desc: "Where partners agree/disagree, and which household groups convert best" },
  { id: "cold", label: "Prospects going cold", short: "Going cold", icon: "warn", desc: "Ready prospects with no touch in 14+ days, and promises not yet kept" },
  { id: "events", label: "Life events & money in motion", short: "Life events", icon: "bell", desc: "Business sales, inheritances, job changes, new babies" },
  { id: "meeting", label: "Meeting prep briefs", short: "Meeting prep", icon: "calendar", desc: "What matters to them, in their words, before every meeting" },
  { id: "handoff", label: "Prospect → client handoff", short: "Handoff", icon: "bolt", desc: "Carries Knomee + HubSpot context into Salesforce when a deal closes" },
  { id: "activation", label: "Unfinished Adventures + what to send", short: "Activation", icon: "mail", desc: "Who stopped mid-Adventure and which toolkit content to send" },
  { id: "pipeline", label: "Pipeline & growth forecast", short: "Pipeline", icon: "chart", desc: "Expected new assets and conversions this quarter" },
];

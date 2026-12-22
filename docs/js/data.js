/* ------------------------------------------------------------------
   Synthetic demo data. EVERY person and firm here is fictional; the
   people follow the Knomee demo book (Sarah Mitchell, the Watsons).
   Three sources are modelled, the same three the real agent would join:
     knomee  → what Knomee learns in the check-in (KQ, goals, their words)
     crm     → HubSpot, the prospect-phase CRM (stage, touches, notes…)
     sf      → Salesforce, the client-phase CRM (households)
   Dates are stored as "days ago" so the story clock places them.
   ------------------------------------------------------------------ */
window.KA = window.KA || {};

KA.DATA = {
  prospects: [
    {
      id: "sarah", household: "mitchell", name: "Sarah Mitchell", first: "Sarah", age: 54,
      occupation: "Business owner", employer: "Design studio (14 staff)", location: "San Francisco, CA",
      householdNote: "Married to Vic; two kids (16 and 19)", phone: "(415) 555-0142",
      partner: { name: "Vic Mitchell", note: "Not on Knomee yet" },
      knomeeUrl: "https://victor-mascaro-ux.github.io/knomee-demo/#/prospects/sarah-mitchell",
      crm: {
        stage: "New lead", lifecycle: "Lead", source: "Webinar: “Working less, on your terms”",
        createdDaysAgo: 6, lastTouchDaysAgo: null, touches: 0, emailsOpened: 2,
        meeting: null, incomeBand: "$400–500K", investable: 1600000,
        notes: ["Asked in the webinar Q&A: “How do I know when I can stop working?”"],
      },
      knomee: {
        progress: 0, kq: 81, intent: 80, clarity: 65, receptivity: 97,
        niche: "Work-Optional Seeker",
        confidence: { longTerm: 4, today: 4 },
        joy: "Choice & freedom",
        goals: [
          { t: "Work less within 5 years", when: "1–5 yrs" },
          { t: "Family beach vacation to Oahu", when: "< 6 months" },
          { t: "Save for a down payment on a second home", when: "1–3 yrs" },
        ],
        concern: "I've worked since I was 13. I'm ready for some adventures.",
        futureYou: "Near loved ones, traveling, and staying active with family",
        lifeEvents: [{ e: "Targeting a wind-down from 2027", daysAgo: 0, money: true }],
        /* From knomee-demo's Prospect Playbook (readiness.ts), word for word */
        tier: "Ready Now", velocity: "High velocity",
        /* knomee-demo's Prospect Readiness (readiness.ts), word for word */
        readiness: {
          velocity: { title: "How Quickly Will This Prospect Move?", verdict: "High velocity", points: ["Sarah Mitchell is primed to move quickly.", "Her primary goal has a <12 month timeline.", "She has already taken initial steps.", "Has ideas but lacks a concrete plan."] },
          motivators: [
            ["Family as anchor", "Her children are her primary source of joy and purpose. Every financial decision connects back to being present for them and leaving a legacy."],
            ["Values alignment", "She wants her money to reflect who she is — humble, generous, intentional. She is motivated by meaning, not just returns."],
            ["Early retirement vision", "Retiring at 55 is a clear, compelling north star that gives urgency and structure to planning."],
          ],
          apprehensions: [
            ["Spending guilt", "Sarah Mitchell worries she spends too much and feels guilty enjoying things she has earned. This emotional blocker can create decision paralysis and delay commitment if not addressed early."],
            ["Lack of concrete plan", "She has ideas but is unsure of specific steps. Without a clear path forward, motivation may stall."],
            ["Discipline concern", "She identifies daily practice and discipline as her biggest challenge. She may fear that a financial plan requires perfection she cannot sustain."],
          ],
        },
        topAction: "“Worked since 13, ready for adventures”; lead with Future You vision.",
        starters: [
          { tags: ["Positive Talk"], why: "Get Sarah talking positively about her future and what’s possible.", quote: "You mentioned wanting to leave a lasting legacy for your child. I’d love to hear more about what that means to you — is it financial security, values you want to pass on, or something else entirely?" },
          { tags: ["Demonstrate Curiosity", "Acknowledge and Validate"], why: "Show genuine interest through follow-up questions. Curiosity is a predictor of likeability.", quote: "I noticed you said you sometimes feel guilty enjoying things, even though you know you’ve earned them. That tension is more common than you might think, and it tells me you care deeply about doing the right thing. What if we built a plan that gave you full permission to enjoy life — because you’d know the important things are covered?" },
          { tags: ["Self-Reinforcement", "Positive Talk"], why: "Get Sarah to convince herself that financial planning and a long-term advisor relationship matter.", quote: "You mentioned that you want to be wise with your income and that working with an advisor improves your confidence. Can you tell me more about what that confidence would look like for you day-to-day? What would change?" },
          { tags: ["Acknowledge and Validate"], why: "Use what Sarah shared to make her feel heard, and help her see the value of advice.", quote: "You wrote that your greatest financial joy was seeing the smiles on your kids’ faces and how hard they worked. That’s a beautiful way to think about what money can do. What other moments like that do you want to create?" },
        ],
        questions: [
          "Can you show me how I can realistically work less in the next 1–5 years?",
          "How would keeping two homes fit into a long-term plan like mine?",
          "Can we afford private school tuition?",
        ],
        apprehension: "Spending guilt",
        words: { use: ["Security", "Independence", "Simplicity", "Confidence", "Enjoy"], avoid: ["Complex", "Aggressive", "Returns", "Products", "Abstract Jargon"] },
        playbook: [
          "Top Action: “Worked since 13, ready for adventures”; lead with Future You vision.",
          "Answer her question: how she can realistically work less in 1–5 years",
          "Watch for spending guilt: she feels guilty enjoying things she has earned",
        ],
        avoid: "Complex, Aggressive, Returns, Products, Abstract Jargon",
      },
    },
    {
      id: "emma", household: "rossi", name: "Emma Rossi", first: "Emma", age: 47,
      occupation: "Clinic owner", employer: "Physical-therapy clinic", location: "Oakland, CA",
      householdNote: "Caring for her father; one teenager",
      crm: {
        stage: "Attempted contact", lifecycle: "Lead", source: "Client referral",
        createdDaysAgo: 9, lastTouchDaysAgo: 3, touches: 1, emailsOpened: 4, meeting: null,
        incomeBand: "$250–300K", investable: 1200000, notes: ["Left a voicemail."],
      },
      knomee: {
        progress: 5, completedDaysAgo: 2, kq: 88, intent: 86, clarity: 90, receptivity: 88,
        niche: "Parent Caregiver", confidence: { longTerm: 4, today: 3 }, joy: "Supporting my family",
        goals: [{ t: "A home and estate plan in place", when: "< 12 months" }, { t: "Pay for Dad's care without touching retirement", when: "< 12 months" }],
        concern: "Dad's care is my whole week now. I need the paperwork to stop being one more thing.",
        lifeEvents: [{ e: "Her father moves in with her next month", daysAgo: -30, money: true }],
        questions: ["What should we put in place first for Dad?"],
      },
    },
    {
      id: "jorday", household: "ray", name: "Jorday Ray", first: "Jorday", age: 63,
      occupation: "Retired school principal", employer: "", location: "Sacramento, CA",
      householdNote: "Married; three grandchildren",
      crm: {
        stage: "Proposal sent", lifecycle: "Opportunity", source: "Seminar: “Leaving a legacy”",
        createdDaysAgo: 50, lastTouchDaysAgo: 2, touches: 7, emailsOpened: 11, meeting: null,
        incomeBand: "$150–200K", investable: 1200000, notes: ["Proposal sent: family trust and gifting plan."],
      },
      knomee: {
        progress: 5, completedDaysAgo: 44, kq: 76, intent: 80, clarity: 74, receptivity: 74,
        niche: "Legacy & Giving", confidence: { longTerm: 4, today: 4 }, joy: "Supporting my family",
        goals: [{ t: "Set up a trust for the grandchildren", when: "1–5 yrs" }],
        concern: "I want what we built to outlast us.", lifeEvents: [], questions: [],
      },
    },
    {
      id: "barbara", household: "dean", name: "Barbara Dean", first: "Barbara", age: 61,
      occupation: "Retired nurse", employer: "", location: "San Jose, CA", householdNote: "Mother of Sophie",
      crm: { stage: "Attempted contact", lifecycle: "Lead", source: "Website: check-in", createdDaysAgo: 20, lastTouchDaysAgo: 6, touches: 2, emailsOpened: 3, meeting: null, incomeBand: "$100–150K", investable: 900000, notes: [] },
      knomee: {
        progress: 5, completedDaysAgo: 12, kq: 68, intent: 70, clarity: 69, receptivity: 65, niche: "Lifestyle Designer",
        confidence: { longTerm: 3, today: 3 }, joy: "Enjoying the moment",
        goals: [{ t: "Open a pottery studio", when: "1–5 yrs" }], concern: "I'd like my days to be mine again.",
        lifeEvents: [], questions: [], riskComfort: 2, workOptional: "Already retired",
      },
    },
    {
      id: "sophie", household: "dean", name: "Sophie Dean", first: "Sophie", age: 34,
      occupation: "Product designer", employer: "", location: "San Jose, CA", householdNote: "Daughter of Barbara",
      crm: { stage: "Attempted contact", lifecycle: "Lead", source: "Website: check-in", createdDaysAgo: 20, lastTouchDaysAgo: 6, touches: 2, emailsOpened: 1, meeting: null, investable: 900000, notes: [] },
      knomee: {
        progress: 5, completedDaysAgo: 11, kq: 62, intent: 60, clarity: 64, receptivity: 62, niche: "Lifestyle Designer",
        confidence: { longTerm: 4, today: 3 }, joy: "Independence",
        goals: [{ t: "A year of travel before 40", when: "1–5 yrs" }], concern: "I want to see the world before life gets complicated.",
        lifeEvents: [], questions: [], riskComfort: 4, workOptional: "Not a goal",
      },
    },
    {
      id: "janet", household: "murphy", name: "Janet Murphy", first: "Janet", age: 41,
      occupation: "Sales director", employer: "Software company", location: "Fremont, CA", householdNote: "Single",
      crm: { stage: "New lead", lifecycle: "Lead", source: "Paid social → check-in", createdDaysAgo: 5, lastTouchDaysAgo: null, touches: 0, emailsOpened: 0, meeting: null, incomeBand: "$150–200K", investable: 300000, notes: [] },
      knomee: {
        progress: 5, completedDaysAgo: 4, kq: 28, intent: 30, clarity: 25, receptivity: 29, niche: "Cash Flow Stressed",
        confidence: { longTerm: 3, today: 2 }, joy: "Security",
        goals: [{ t: "Pay off the car loan", when: "< 12 months" }], concern: "I earn well but it never feels like enough.",
        lifeEvents: [], questions: [],
      },
    },
    {
      id: "anna", household: "abbot", name: "Anna Abbot", first: "Anna", age: 45,
      occupation: "Architect", employer: "Design firm", location: "Berkeley, CA", householdNote: "Married; one child",
      crm: { stage: "New lead", lifecycle: "Lead", source: "LinkedIn ad", createdDaysAgo: 8, lastTouchDaysAgo: 6, touches: 1, emailsOpened: 1, meeting: null, incomeBand: "$200–250K", investable: 650000, notes: [] },
      knomee: {
        progress: 0, invitedDaysAgo: 6, kq: null, intent: 0, clarity: 0, receptivity: 0, niche: "",
        confidence: { longTerm: 0, today: 0 }, joy: "", goals: [], concern: "", lifeEvents: [], questions: [],
      },
    },
  ],

  /* Clients in Salesforce. The Watsons follow the Knomee demo's Watson Family page. */
  clients: [
    {
      id: "watson", name: "Watson Household", since: "Mar 12, 2025", aum: 1850000, source: "Client referral", review: "Fri, Dec 18",
      knomeeUrl: "https://victor-mascaro-ux.github.io/knomee-demo/#/clients/watson-family",
      members: [
        {
          id: "emily", name: "Emily Watson", first: "Emily", role: "Primary", occupation: "Marketing consultant", location: "Denver, CO",
          mood: "Great", kr: 87, lastCheckIn: "Nov 6",
          values: "Family, freedom, meaningful connection, and a life that feels grounded and joyful.",
          motivation: "Travel, enjoying the moment, and the flexibility to live generously and on her own terms.",
          worry: "Balancing college costs for her kids with future health needs and aging-family responsibilities.",
        },
        {
          id: "sebastian", name: "Sebastian Watson", first: "Sebastian", role: "Spouse", occupation: "Operations director", location: "Denver, CO",
          mood: "Neutral", kr: 65, lastCheckIn: "May 28", after: { mood: "Good", kr: 74 },
          values: "Family, stability, and keeping his word, to the kids and to her.",
          motivation: "Time outdoors, fishing with the kids, and work that leaves room for the rest of his life.",
          worry: "Staying on track for the kids' college without giving up their own retirement.",
        },
      ],
      /* From knomee-demo's Family Playbook (familyInsights.ts), word for word */
      top: "Anchor them in their shared family-centered future, then help them sequence college, retirement, lifestyle-property goals, and time freedom into one coordinated household plan.",
      starters: [
        { tags: ["Finding Common Ground", "Clarify Shared Priorities"], why: "Start with the emotional overlap in their visions, so the conversation begins from shared meaning rather than from tradeoffs.", quote: "You both paint a future that is less about status and more about time together — family, nature, travel, and a place that helps everyone slow down. What part of that shared picture feels most important to protect first?" },
        { tags: ["Clarify Shared Priorities", "Aligning Tradeoffs"], why: "Frame the planning conversation around sequencing and tradeoffs, not either/or choices.", quote: "You both care deeply about creating options for your kids, and you each have a strong picture of the life you want later. How should we think about balancing college, retirement and a future home in a way that feels responsible to both of you?" },
        { tags: ["Addressing Differences", "Finding Common Ground"], why: "Use the difference in their lifestyle imagery to help them articulate a joint vision rather than leaving it implied.", quote: "Emily, your future vision feels coastal, restorative and open-ended; Sebastian, yours feels outdoorsy, rooted and tradition-oriented. What does the shared version of that life look like when you put the two pictures together?" },
      ],
      goals: [
        { t: "Kids' college, fully funded", who: ["Emily Watson", "Sebastian Watson"], stage: 3 },
        { t: "Save for a down payment on a second home", who: ["Emily Watson"], stage: 3, tag: "Sensitive" },
        { t: "Buy a house by the beach", who: ["Sebastian Watson"], stage: 3 },
        { t: "Build a year of living expenses in cash", who: ["Emily Watson"], stage: 5 },
      ],
      similar: ["Both are strongly family-centered, and both use money as a way to create security, choice and meaningful experiences together.", "Both hold a vivid future lifestyle vision: more time with family, less stress, and a home base near nature or water.", "Both seem motivated more by quality of life than by wealth for its own sake."],
      differ: ["Emily appears to be in an active phase of reinvention: a career change, wellness, freedom, and possibly a new venture.", "Sebastian appears more focused on structure, stability, family provision, and preserving time with the kids while managing college and retirement.", "Her future picture leans coastal, restorative and flexible; his leans mountains, lakes, fishing and a rooted family retreat."],
      sensitive: ["College vs. retirement vs. lifestyle goals", "Frame it as sequencing rather than sacrifice. Show what can happen now, what can happen later, and what changes under different scenarios."],
      // knomee-demo's sensitive topics for the brief, topic and how to handle it, word for word
      sensitiveTopics: [
        ["College vs. retirement vs. lifestyle goals", "Frame it as sequencing rather than sacrifice. Show what can happen now, what can happen later, and what changes under different scenarios."],
        ["Different future-life imagery", "Work from the shared values underneath the images first: family, nature, peace, and time together."],
        ["Time, work and presence", "Help them define what a better-balanced household life means in practical terms over the next one to three years."],
      ],
      acts: [
        { d: "Nov 12", title: "Email · Your Q3 summary", by: "Alex Advisor" },
        { d: "Jun 18", title: "Meeting · Mid-year review", by: "Alex Advisor" },
      ],
    },
  ],

  /* Closed prospects over the last 12 months (won or lost), used for
     "time to convert" and "household group" comparisons. Fictional. */
  history: [
    // niche, source, knomee (finished the check-in before the 1st meeting), both partners, days to close, won, assets ($K)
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
    ["Parent Caregiver", "Seminar", false, false, 52, true, 700],
    ["Cash Flow Stressed", "LinkedIn ad", true, false, 88, true, 300],
    ["Cash Flow Stressed", "LinkedIn ad", true, false, 95, false, 0],
    ["Cash Flow Stressed", "Webinar", false, false, 110, false, 0],
    ["Cash Flow Stressed", "LinkedIn ad", false, false, 120, false, 0],
    ["Confident Delegator", "Webinar", false, false, 56, true, 1100],
  ].map(([niche, source, knomee, both, days, won, assetsK]) => ({ niche, source, knomee, both, days, won, assets: assetsK * 1000 })),

  /* The firm's toolkit plays (Knomee's open toolkit pages, Acme edition).
     The agent picks the play, fills it in and drafts it in the right channel. */
  toolkit: [
    { id: "hot-text", kit: "Prospect Toolkit", lead: "Hot", title: "Text · Before we meet", url: "https://activation.knomee.com/prospect-playbook.html#hot" },
    { id: "hot-email", kit: "Prospect Toolkit", lead: "Hot", title: "Email · Before we meet", url: "https://activation.knomee.com/prospect-playbook.html#hot" },
    { id: "hot-follow", kit: "Prospect Toolkit", lead: "Hot", title: "Email · Meeting follow-up", url: "https://activation.knomee.com/prospect-playbook.html#hot" },
    { id: "warm-nurture", kit: "Prospect Toolkit", lead: "Warm", title: "Email · Nurture", url: "https://activation.knomee.com/prospect-playbook.html#warm" },
    { id: "cold-edu", kit: "Prospect Toolkit", lead: "Cold", title: "Email · Curiosity", url: "https://activation.knomee.com/prospect-playbook.html#cold" },
    { id: "eng-invite", kit: "Client Toolkit", lead: "Engaged", title: "Email · Pre-meeting invite", url: "https://activation.knomee.com/client-playbook.html#engaged" },
    { id: "dis-annual", kit: "Client Toolkit", lead: "Disengaged", title: "Annual check-in", url: "https://activation.knomee.com/client-playbook.html#disengaged" },
  ],

  /* The toolkit's sample copy, word for word; {{…}} gets filled in.
     Texts keep straight apostrophes: a curly one sends an SMS as Unicode. */
  samples: {
    "hot-text": "Hi {{First Name}}, this is {{Advisor Name}} from {{Firm Name}}. Great connecting {{How You Met}}. Before we meet, take this 8-minute check-in: {{Link}} You'll leave with your top 3 money questions and a personal summary to keep, so our time goes to what matters most to you. No documents needed.",
    "hot-email": { subject: "Before we meet", body: "Hi {{First Name}},\n\nI’m looking forward to meeting you. Before we do, take about 8 minutes for this short check-in. It helps you organize your thoughts and uncover your top three money questions, and you’ll get a personal summary to keep.\n\nWe’ll skip the basic fact-finding and spend our time on the questions and goals that matter most to you.\n\n[Start Your Check-In →]\n\nBest,\n{{Advisor Name}}\n{{Firm Name}}" },
    "eng-invite": { subject: "A quick check-in before we connect", body: "Hi {{First Name}},\n\nBefore we meet, I’d like to know what’s top of mind for you, so we spend our time on what matters most.\n\nThis short check-in takes a few minutes. You’ll come in clearer on what you want from our meeting, and you’ll get a personal summary to keep.\n\n[Start Your Check-In →]\n\nBest,\n{{Advisor Name}}\n{{Firm Name}}" },
    "dis-annual-text": "Hi {{First Name}}, it's {{Advisor Name}} at {{Firm Name}}. It's been a while, and I don't want to assume your priorities are the same. Before our review on {{Day}}, this quick check-in shows what's top of mind for you now: {{Link}} You'll get a personal summary to keep.",
    "warm-nurture": { subject: "A few minutes, just for you", body: "Hi {{First Name}},\n\nNo meeting needed. This 8-minute check-in helps you see what you want your money to make possible, and your top three money questions. You’ll get a personal summary to keep.\n\n[Start Your Check-In →]\n\nBest,\n{{Advisor Name}}\n{{Firm Name}}" },
  },

  /* Firm-approved talking points (firm-level nudges, set by the firm). */
  firmPlaybook: {
    "Work-Optional Seeker": "Firm approach: show a \"work-optional date\" on one page before discussing investments.",
    "Family Protector": "Firm approach: run the protection checklist (insurance, will, guardianship) in meeting 1.",
    "Legacy & Giving": "Firm approach: introduce our estate-planning partner within 30 days of onboarding.",
    "Parent Caregiver": "Firm approach: bring the caregiving checklist (power of attorney, care costs, home) to meeting 1.",
    "Confident Delegator": "Firm approach: offer the 'we handle it' onboarding package with a single checklist.",
  },
};

/* Insight types an advisor can prioritise (used in setup, settings, brief and feedback). */
KA.INSIGHTS = [
  { id: "ready", label: "Who's ready to call", short: "Ready to call", icon: "target", desc: "Prospects with high readiness (KQ) whom you haven't spoken to yet" },
  { id: "checkin", label: "Check-ins before meetings", short: "Check-ins", icon: "mail", desc: "Who has a meeting coming and hasn't done the check-in, and the play to send" },
  { id: "follow", label: "Follow-ups", short: "Follow-ups", icon: "mail", desc: "A follow-up written from their own answers after every meeting" },
  { id: "household", label: "Household reviews", short: "Households", icon: "house", desc: "Where partners agree and differ, before every review" },
  { id: "cold", label: "Leads gone quiet", short: "Gone quiet", icon: "warn", desc: "Ready prospects with no touch in 14+ days, and promises not yet kept" },
  { id: "convert", label: "Time to convert", short: "Time to convert", icon: "clock", desc: "How fast prospects become clients, and what speeds it up" },
  { id: "events", label: "Life events & money in motion", short: "Life events", icon: "bell", desc: "Business sales, inheritances, job changes, new babies" },
  { id: "meeting", label: "Meeting prep briefs", short: "Meeting prep", icon: "calendar", desc: "What matters to them, in their words, before every meeting" },
  { id: "handoff", label: "Prospect → client handoff", short: "Handoff", icon: "bolt", desc: "Carries Knomee + HubSpot context into Salesforce when a deal closes" },
  { id: "activation", label: "Check-ins not finished + what to send", short: "Activation", icon: "mail", desc: "Who hasn't finished the check-in, and which toolkit play to send" },
  { id: "pipeline", label: "Pipeline & growth forecast", short: "Pipeline", icon: "chart", desc: "Expected new assets and conversions this quarter" },
];

/* Fill a toolkit sample's {{placeholders}} */
KA.fill = (text, vars) => text.replace(/\{\{([^}]+)\}\}/g, (m, k) => (vars[k] != null ? vars[k] : m));

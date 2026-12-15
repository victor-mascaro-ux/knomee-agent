# How the Knomee agent works (and what it takes to build)

A plain-language guide for the Knomee team. No AI background needed.
The live demo shows the *experience*; this page explains what sits behind it,
the MCP question, and a realistic build plan.

---

## 1. The idea in one paragraph

Advisors won't open another dashboard. So instead of asking them to come to Knomee,
**Knomee goes to them**: a small assistant that lives in the tools they already use
(Teams or Slack, Outlook or Gmail, HubSpot and Salesforce). It joins what Knomee knows
about a prospect (KQ, Financial ID, goals, concerns, life events) with what the CRM knows
(stage, meetings, assets, notes), and speaks up **only when it matters**:
a prospect just became ready, a meeting starts in 30 minutes, a hot prospect is going quiet,
a deal just closed and the context is about to get lost between systems.

Goal: help advisors convert **more, better** prospects, **faster**.

## 2. What makes it an "agent" and not a chatbot

| | Dashboard | Chatbot | **Knomee agent** |
|---|---|---|---|
| Who starts? | Advisor opens it | Advisor asks | **The agent, when something happens** (and the advisor can still ask) |
| Where? | A new tab | A new window | **Inside Teams/Slack, email and the CRM** |
| What does it do? | Shows numbers | Answers | **Notices, explains, drafts, and (with permission) updates the CRM** |

The key word is **push**. The value isn't answering questions; it's surfacing the right
insight at the right moment, without being asked.

## 3. Every moment runs the same 5 steps

```mermaid
flowchart LR
  subgraph Data["Data the agent reads"]
    K[Knomee<br/>KQ, profile, goals,<br/>life events]
    H[Prospect CRM<br/>HubSpot]
    S[Client CRM<br/>Salesforce, Redtail,<br/>Wealthbox]
    C[Calendar & email<br/>Microsoft or Google]
  end

  subgraph Agent["Knomee agent (hosted by Knomee)"]
    A1[1 · Listen<br/>for moments] --> A2[2 · Match<br/>the person] --> A3[3 · Decide<br/>if it matters] --> A4[4 · Write it<br/>with Claude] --> A5[5 · Check<br/>guardrails]
  end

  subgraph Out["Where the advisor sees it"]
    T[Teams / Slack]
    E[Outlook / Gmail]
    R[Notes & tasks<br/>in the CRM]
  end

  K & H & S & C --> A1
  A5 --> T & E & R
```

1. **Listen for moments.** Knomee and the CRMs send a signal when something happens
   (an Adventure is finished, a deal moves to *Closed won*, a meeting is coming up,
   nobody has touched a prospect in 14 days). Technically these are *webhooks* and
   scheduled checks.
2. **Match the person.** The same email in Knomee, HubSpot and Salesforce means the
   same person. Spouses are grouped into a household. When a match is unsure, the agent asks.
3. **Decide if it matters.** Plain, testable rules decide: Is the KQ above this advisor's
   bar? Is this one of their top priorities? Does the firm playbook say something about it?
   *No AI here*, so numbers are always right and behavior is predictable.
4. **Write it.** Claude turns the facts into a short message, a meeting brief or an email
   draft, in the advisor's voice. It only uses facts handed to it.
5. **Check guardrails.** Never send anything to a client or prospect. Only write to the CRM
   the way the advisor chose. Log everything.

> **Design principle:** rules decide, Claude writes. The AI is the voice, not the judge.

## 4. The data it joins

| From Knomee | From the CRM | Together, it can say… |
|---|---|---|
| KQ (Intent, Clarity, Receptivity) | Stage, last touch | "KQ 91 and no meeting booked: call today." |
| Financial ID, top goals, concerns | Meeting on the calendar | "Priya and Dev at 10:30. Her top goal: make work optional by 45." |
| Two partners' answers | Household in the CRM | "They disagree on risk (4 vs 2). Start there." |
| Adventures finished or stalled | Notes, promises | "You promised the lake-house analysis 19 days ago." |
| Life events (new baby, retirement) | Assets, income, occupation | "New baby, two incomes, no will yet: a protection conversation." |
| Niche (e.g. Confident Delegator) | Source, won/lost, days to close | "Prospects who used Knomee closed in 39 days, vs 64 without." |

## 5. "Should we build an MCP? Should the firm?"

**What MCP is, in one line:** a standard plug that lets AI assistants (Microsoft Copilot,
ChatGPT, Claude, Salesforce Agentforce) read data from other tools. A USB port for AI.

**Should firms build one?** **No.** That's the opposite of plug and play, and they don't
need to: HubSpot and Salesforce now run their own official MCP servers.

**Should Knomee build one?** **Yes, as a second door, not the main product.**

- An MCP connector is **pull**: the advisor has to open an assistant and ask.
  It can't tap them on the shoulder when Marcus finishes his Adventure.
- The **push** experience in the demo needs something running all the time, watching for
  moments. Only an agent that Knomee hosts can do that.
- But an MCP connector is cheap distribution: firms that already live in Copilot or
  ChatGPT get Knomee data there with no new app, and enterprise firms building their
  own AI can plug Knomee in.

**Recommendation**

1. **Agent first.** Morning brief by email (zero install) → Teams/Slack app with real-time
   moments → the HubSpot → Salesforce handoff.
2. **MCP connector in parallel**, read-only to start (look up a prospect, list who's ready,
   compare a household).
3. **Use the CRMs' own connections** where they help, rather than building everything.

What changed in 2026 (sources):

- HubSpot's remote MCP server is generally available, with standard OAuth sign-in.
  [HubSpot changelog](https://developers.hubspot.com/changelog/remote-hubspot-mcp-server-is-now-generally-available) ·
  [Docs](https://developers.hubspot.com/docs/build-with-ai/remote-mcp-server)
- Salesforce-hosted MCP servers are generally available (Enterprise edition and up;
  usage is billed in Salesforce credits). Salesforce also ships financial-services
  tools that bring advisor insights into Slack and Teams, which is worth watching
  as both a partner and a competitor.
  [Salesforce blog](https://developer.salesforce.com/blogs/2026/04/salesforce-hosted-mcp-servers-are-now-generally-available) ·
  [Trailhead](https://trailhead.salesforce.com/content/learn/modules/headless-360-use-cases-in-action/deliver-financial-intelligence-to-advisors)
- Microsoft 365 Copilot agents can use MCP servers, and admins can add MCP connectors for Teams.
  [Microsoft 365 dev blog](https://devblogs.microsoft.com/microsoft365dev/build-declarative-agents-for-microsoft-365-copilot-with-mcp/) ·
  [Teams agent connectors](https://learn.microsoft.com/en-us/microsoftteams/platform/m365-apps/agent-connectors)

## 6. Plug and play: who does what

**The firm (about 3 clicks, once)**

1. Approve the Knomee app in Teams or Slack (an IT admin, a few minutes).
2. Sign in to HubSpot and Salesforce to connect them (standard "Allow access" screens).
3. Optional: add firm-approved talking points (the *firm playbook*).

No servers, no MCP, no API keys, no data project.

**Each advisor (2 minutes)**

A short setup chat, the same one as in the demo: their goal, their top 3 insights,
how often they want to hear from the agent, and whether it may write to the CRM.
They can change everything later in Settings.

**Knomee**

Hosts and runs the agent, pays the AI costs (and prices them in), builds and maintains the
CRM connections, does identity matching, security and compliance logging, and ships
improvements to everyone at once.

## 7. Build plan

Sizes are rough T-shirt sizes for a small team, to compare options, not a commitment.

| Phase | What | Why this order | Size |
|---|---|---|---|
| **0 · Now** | This prototype + feedback from the team and a few advisors | Decide what matters before building | Done |
| **1 · Morning brief** | One email a day per advisor: who to call, today's meetings, who's going cold. Reads Knomee + HubSpot. Pilot with 3-5 advisors | Zero install, read-only, proves value fast | **S-M** |
| **2 · Chat app** | Teams and/or Slack app: real-time moments (Adventure finished, meeting soon), Q&A, drafts | Where "right moment" really happens | **M** |
| **3 · The handoff** | Deal won in HubSpot → household, Knomee context and tasks in Salesforce (then Redtail, Wealthbox) | Biggest pain ("where context breaks"), but needs write access and trust | **M-L** |
| **In parallel · MCP connector** | Read-only Knomee tools for Copilot, ChatGPT, Claude | Cheap reach into firms' own AI | **S-M** |
| **Later · Learning** | Weekly recap, conversion patterns, firm playbook admin | Needs enough closed deals to be trustworthy | **M** |

**What to measure in the pilot:** brief opens, "useful?" ratings, calls made from a
"ready" alert, days from first Knomee touch to close, handoffs approved without edits.

## 8. Guardrails and compliance

- **The agent never contacts clients or prospects.** It drafts; the advisor sends from
  their own email, which the firm already archives.
- **CRM writes are opt-in** (off, ask first, or notes only), and always shown before saving.
- **Every insight and draft is logged**: what data was used, which rule fired, what was written.
  Advisor communications are regulated (record-keeping, approved content), so the firm's
  compliance team should review the playbook and the draft templates.
- **Least access**: read-only by default, per-firm data separation, sign-in through each
  system's official OAuth (no shared passwords), tokens revocable by the firm at any time.
- **AI provider terms**: use a business API plan whose terms say customer data isn't used to
  train models (Anthropic's commercial terms work this way by default), and confirm data
  retention with security.
- **No surprises**: show where every fact came from (the colored source chips in the demo).

## 9. How Claude fits in

You don't need to train a model. Knomee calls Claude through an API, like any other service:

- **Short messages and drafts:** the agent sends Claude a small packet of facts
  ("Marcus, KQ 91, rollover, referral from the Wallaces, no meeting booked") plus style
  rules, and gets back two friendly sentences. One request per message.
- **Questions from the advisor** ("How do Priya and Dev compare?"): Claude gets a few
  *tools* (functions Knomee writes, such as *look up prospect*, *compare household*,
  *list ready to call*). Claude picks which ones to call, Knomee's code returns the
  real numbers, Claude writes the answer. Numbers always come from Knomee's code.
- **Talking to HubSpot or Salesforce through their MCP servers** is possible too, but for
  the core moments, direct, tested API connections are more predictable.
- **Model choice:** a smaller, faster model for short alerts, a more capable one for
  questions and meeting briefs. Easy to change later.
- **Cost:** at today's list prices, a brief or alert costs around a cent or a few cents.
  A heavy user (daily brief, a few alerts and questions a day) is in the range of a few
  dollars per advisor per month. Check current prices on Anthropic's pricing page before
  committing to numbers.

Ways to host it, from simplest to most flexible: a single API call per message (most moments),
an API call with tools for Q&A, or Anthropic's hosted agent service (it runs the agent loop for
you) if the Q&A grows into longer tasks. Start with the first two.

## 10. Turning on live AI in this demo (later)

The demo's chat is scripted on purpose: no keys, no cost, no surprises in front of advisors.
To try real answers:

1. Someone on engineering creates a tiny server function (for example a serverless function)
   that receives `{ "question": "...", "settings": {...} }`, calls Claude with the demo's
   fictional data and a few tools, and returns `{ "text": "..." }`.
2. The API key stays **on that server**. Never put a key in `docs/`: this site is public.
3. Paste the function's URL into `liveAiEndpoint` in [`docs/js/config.js`](../docs/js/config.js).
   If the call fails, the demo quietly falls back to the scripted answers.

## 11. Open decisions for the team

1. **First channel:** email brief first, or go straight to a Teams/Slack app?
2. **First CRMs:** HubSpot → Salesforce only, or Redtail/Wealthbox from day one?
3. **Default insights:** which 3 are on for a new advisor? (See the *Wrap-up* tab in the feedback Sheet.)
4. **CRM writing default:** off, ask first, or notes only?
5. **Firm vs advisor control:** what can a firm lock (playbook, thresholds) and what can each advisor change?
6. **Pricing:** is the agent included, an add-on, or per seat? Who absorbs AI costs?
7. **MCP scope:** which read-only tools ship first, and for which assistants?
8. **Pilot:** which firms and advisors, and what result would make us go ahead?

## Glossary

- **Agent:** software that watches for events, decides what to do and acts (here: tells the advisor), not just answers.
- **Push / pull:** push = it comes to you at the right moment; pull = you go and ask.
- **MCP (Model Context Protocol):** a standard way for AI assistants to connect to other tools' data.
- **Webhook:** a "something just happened" message one system sends another.
- **OAuth:** the "Sign in with… / Allow access" screens. Lets Knomee connect without anyone's password.
- **Tool (in AI):** a function the AI is allowed to call, like *look up prospect*.
- **Guardrail:** a hard rule the agent can't break, like *never email a client*.
- **KQ (Knomee Quotient):** 0-100 readiness score, the average of Intent, Clarity and Receptivity.
- **Household:** partners or family members the advisor serves together.

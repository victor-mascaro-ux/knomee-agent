# Knomee Agent · prototype

A clickable prototype of a **Knomee agent**: an assistant that lives inside the tools
advisors already use (Teams or Slack, Outlook or Gmail, HubSpot and Salesforce) and
surfaces the best insight at the right moment, so advisors convert **more, better**
prospects, **faster**.

**▶ Live demo:** https://victor-mascaro-ux.github.io/knomee-agent/
(after GitHub Pages is turned on, see [Publishing](#publishing))

> All people, firms and numbers in the demo are **fictional**. Every app screen
> (Teams, Slack, Outlook, Gmail, HubSpot, Salesforce) is a simulation.

## What's in the demo

A day in the life of a fictional advisor, Jordan, at a fictional firm:

| # | Moment | What it shows |
|---|---|---|
| 1 | **2-minute setup** | The advisor picks their goal, top 3 insights and how often to hear from the agent, in a chat |
| 2 | **Morning brief** (7:30) | One email, ordered by the advisor's priorities: who to call, today's meetings, who's going cold |
| 3 | **Ready-now alert** (8:55) | A prospect just finished their Knomee Adventure with KQ 91. Call today |
| 4 | **Meeting prep** (10:00) | Brief for a couple: where they agree, where they don't, what to ask |
| 5 | **Prospect → client handoff** (1:15) | Deal won in HubSpot → household, Knomee context and tasks in Salesforce. "Where context breaks", fixed |
| 6 | **Nudges** (3:00) | Going cold, stalled Adventure, nurture, each with a ready-to-edit draft |
| 7 | **Weekly growth recap** (Fri) | Conversion with vs without Knomee, best niches and sources, pipeline |
| 8 | **Ask anything** | Chat with the agent ("Who should I call today?", "Compare Priya and Dev") |
| 9 | **Settings** | Everything the advisor can turn on, off and reorder, with a live preview |
| 10 | **How it works** | Architecture, who does what, and the MCP question (for the Knomee team) |
| 11 | **Your feedback** | Short wrap-up survey |

Use the **Microsoft / Google + Slack** switch at the top to see both tool sets.

## Feedback built in

- **Rate each moment:** Must-have / Nice to have / Not for me, with an optional note.
- **Comment anywhere:** click **💬 Comment** (or press **C**), then click on the page. Name is asked once.
- **Questions typed in the chat are recorded**, including the ones the prototype can't answer yet (great for learning what advisors want).
- **Wrap-up survey:** top 3 insights, channel, frequency, likelihood to use, pilot interest.

Everything goes to a **Google Sheet** once it's connected (10 minutes, no coding):
see [guides/feedback-setup.md](guides/feedback-setup.md). Until then, feedback stays in
each visitor's browser and can be downloaded as a CSV from the Comments panel.

## Running a session with an advisor (about 20 minutes)

1. Send the link. Ask them to share their screen and think out loud.
2. **Welcome:** they type their name once (it's attached to every comment).
3. **Setup (2 min):** let them answer in their own words. Their choices reorder the whole demo.
4. **Walk the day** with ← → keys or the left menu. At each moment ask:
   *"Would this change what you do today?"* and have them rate it.
5. **Ask anything:** "What would you ask it?" Unanswered questions are gold; they're logged.
6. **Settings:** "What would you turn off first?"
7. **Wrap-up survey** at the end (2 min).

Keyboard: **C** comment mode · **← →** previous/next moment · **Esc** close.

## Folder map

```
docs/                  ← the website (GitHub Pages serves this folder)
  index.html
  css/knomee-tokens.css ← Knomee design system tokens (colours, type, radius, motion)
  css/app.css          ← layout and components, built on those tokens
  css/motion.css       ← animations and micro-interactions
  fonts/               ← Poppins, self-hosted (SIL Open Font License, see fonts/OFL.txt)
  js/icons.js          ← line icons and the knomee mark (inline SVG, no emoji)
  js/config.js         ← Google Sheet URL, demo persona, live-AI switch
  js/data.js           ← fictional prospects, households, closed deals
  js/engine.js         ← the "brain": rules for ready, cold, compare, pipeline…
  js/surfaces.js       ← simulated Teams/Slack, Outlook/Gmail, HubSpot, Salesforce
  js/chat.js           ← scripted chat answers and the setup conversation
  js/moments.js        ← every moment (text and layout)
  js/feedback.js       ← ratings, comments, sending to Google Sheets
  js/app.js            ← navigation, settings, actions
feedback/apps-script.gs        ← paste into Google Sheets (collector)
guides/feedback-setup.md       ← how to connect the Sheet
guides/how-the-agent-works.md  ← architecture, MCP decision, build plan, glossary
```

## Publishing

One time, in this repo on GitHub:

1. **Settings → Pages**.
2. **Source:** *Deploy from a branch*. **Branch:** `main`, folder **`/docs`** (or `/ (root)`: the root page forwards to the demo). **Save**.
3. Wait 1-2 minutes. The link appears at the top of that page:
   `https://victor-mascaro-ux.github.io/knomee-agent/`

Every change committed to `main` updates the live demo within a couple of minutes.

The demo also works offline: download the repo and open `docs/index.html` in a browser.

## Editing it

No build step, no installs. Edit a file on GitHub (✏️ pencil), commit, done.

- **Change wording of a moment:** `docs/js/moments.js`
- **Change people or numbers:** `docs/js/data.js` (keep it fictional)
- **Change what the chat can answer:** `docs/js/chat.js` (the `INTENTS` list)
- **Connect the feedback Sheet:** `docs/js/config.js` → `sheetUrl`
- **Change colours or type:** `docs/css/knomee-tokens.css` (values come from the Knomee design system)

## Next steps

1. Connect the feedback Sheet and run 5-8 sessions (team + a few advisors).
2. Review the Sheet: which moments are *must-have*, which insights make the top 3, what people asked that the prototype couldn't answer.
3. Decide the open questions in [guides/how-the-agent-works.md](guides/how-the-agent-works.md#11-open-decisions-for-the-team) (first channel, first CRMs, CRM writing default, pricing, MCP scope).
4. Build phase 1: a real morning brief by email for a small pilot.

## Important

- This repository is **public** (so the demo can be hosted for free). Don't add real
  client or prospect data, internal links, or API keys.
- The chat is scripted. Nothing here calls an AI or a real CRM.

# Knomee Agent · prototype

A simulation of the **Knomee agent** at work. It lives in the tools an advisor already
uses, their CRM (HubSpot for prospects, Salesforce for clients) and their work chat
(Teams or Slack), and joins what Knomee learns with what the CRM knows.

**▶ Live demo:** https://victor-mascaro-ux.github.io/knomee-agent/

> All people, firms and numbers are **fictional**. HubSpot, Salesforce, Teams and
> Slack are simulated.

## The story

Two weeks of a fictional advisor, Alex, at Acme Advisors, played forward on a clock.
CRM on the left, chat on the right. Nothing explains itself: the product does the work
and HubSpot's own numbers show the result.

| When | What happens |
|---|---|
| Mon 7:25 | The agent is connected. Alex picks what to flag first and how it logs to HubSpot |
| Mon 8:55 | Marcus Bell finishes Knomee (KQ 91). The intro email writes itself in HubSpot. Sent |
| Mon 11:40 | Marcus replies. Meeting booked, Jamie invited to Knomee. The deal moves |
| Tue 9:05 | Aisha Okafor is going cold. The promised analysis is drafted. Sent |
| Wed 3:00 | Hannah Kim stopped mid-Adventure. A nudge goes out. Thursday she finishes and books |
| Thu 12:00 | Brief before the Bell meeting: open with, offer, avoid |
| Thu 1:40 | Meeting notes become a HubSpot note and 3 tasks |
| Fri 10:00 | The Ramans: where Priya and Dev agree, and where they don't |
| Wed Dec 9 → Fri | The Bells, Aisha and the Ramans sign. Each household is set up in Salesforce |
| Fri 4:00 | Recap: 3 new clients, $5.1M, 27 days to close against 52 last quarter |

**Controls** (top bar): restart · autoplay · next · a one-line status (what's happening; hover it for your next step) · Teams / Slack · Comment · the simulated date.

The demo starts paused. On a first visit a short tour points out the controls, and when the story ends a tip points at
**Give feedback**. Both show again after **Restart** (or with `?tour` in the address); a plain reload skips them.
The step the story is waiting for pulses; click it yourself or press **→**.
Keyboard: **→** next · **Space** autoplay on/off · **C** comment · **?** next step · **Esc** close.
Maximize a window with its green dot or by double-clicking its title bar.

Free text works too: type into the chat ("Who should I call next?", "Compare the Marinos").

## Feedback built in

- **Thumbs up / down** on the agent's messages.
- **Comment anywhere:** **Comment** (or **C**), then click. Name is asked once.
- **Questions typed in the chat** are recorded, including the ones it can't answer yet.
- **Settings changes** (in the setup chat and the agent's Settings tab).
- **Survey** at the end: the agent's recap has a **Give feedback** button that opens a Teams dialog or
  Slack modal in the chat window (top 3, channel, frequency, the moment that mattered, pilot interest).

Everything goes to a **Google Sheet** once it's connected:
see [guides/feedback-setup.md](guides/feedback-setup.md). Until then, feedback stays in
each visitor's browser and can be downloaded as a CSV from the comments panel.

## Running a session with an advisor (about 20 minutes)

1. Send the link. Ask them to share their screen and think out loud.
2. Let them click each pulsing step (autoplay is off until they press **Space** or ▶).
3. At each step ask: *"Would this change what you do today?"*
4. Let them type their own question to the agent.
5. At the end they click **Give feedback** in the chat (2 minutes).

## Folder map

```
docs/                    ← the website (GitHub Pages serves this folder)
  index.html             ← the desk: menu bar, CRM window, chat window
  css/knomee-tokens.css  ← Knomee design system tokens + Poppins
  css/product.css        ← copied from the Knomee prototype (chat frame, windows, notifications)
  css/sim.css            ← everything else: layout, HubSpot, Salesforce, the Knomee card
  fonts/                 ← Poppins and Lato, self-hosted (SIL Open Font License)
  js/config.js           ← Google Sheet URL, demo persona
  js/data.js             ← fictional prospects, households, closed deals
  js/engine.js           ← the rules: ready, cold, compare, pipeline…
  js/chat.js             ← answers to free-text questions, and email drafts
  js/crm.js              ← simulated HubSpot (board, record, composer) and Salesforce
  js/work.js             ← simulated Teams / Slack with the Knomee app
  js/story.js            ← the two weeks, beat by beat, and the controls
  js/feedback.js         ← comments, thumbs, survey, sending to Google Sheets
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

- **Change the story (order, timing, what the agent says):** `docs/js/story.js`
- **Change people or numbers:** `docs/js/data.js` (keep it fictional)
- **Change what the chat can answer:** `docs/js/chat.js` (the `INTENTS` list)
- **Connect the feedback Sheet:** `docs/js/config.js` → `sheetUrl`
- **Change colours or type:** `docs/css/knomee-tokens.css` (values come from the Knomee design system)

## Next steps

1. Connect the feedback Sheet and run 5-8 sessions (team + a few advisors).
2. Review the Sheet: which moments are *must-have*, which insights make the top 3, what people asked that the prototype couldn't answer.
3. Decide the open questions in [guides/how-the-agent-works.md](guides/how-the-agent-works.md#11-open-decisions-for-the-team) (first channel, first CRMs, CRM writing default, pricing, MCP scope).
4. Build phase 1: a real agent in one chat tool and one CRM for a small pilot.

## Important

- This repository is **public** (so the demo can be hosted for free). Don't add real
  client or prospect data, internal links, or API keys.
- The chat is scripted. Nothing here calls an AI or a real CRM.

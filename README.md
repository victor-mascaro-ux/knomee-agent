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
| Mon 7:25 | The agent is connected (Knomee, HubSpot, Salesforce, calendar, Jump, the Acme toolkit, business texting). Alex picks what to flag first and how it logs to HubSpot |
| Mon 8:40 | Sarah Mitchell books an intro call. The toolkit's "Before we meet" text, filled in for her, goes from Alex's business line (or as an email). The deal moves |
| Mon 8:49 | Sarah replies in 9 minutes (the agent shows her reply) and finishes her check-in in 8. HubSpot's Knomee card fills: KQ 81, Top Action, highlights. The reminder is skipped |
| Thu 10:30 | Brief before her meeting, from her Prospect Playbook in Knomee: KQ, Intent, Clarity, Receptivity, Top Action, the four conversation starters, her question, words to use and avoid. Jump has no past meetings |
| Thu 11:52 | Jump's notes become a HubSpot note and 3 tasks, plus what the meeting missed from her check-in |
| Thu 11:52 | The follow-up: five angles, each from her own answers. Alex picks one, it writes itself in HubSpot. Sent |
| Fri 9:00 | The Watsons' review is in two weeks: a pre-review email for Emily (Engaged), an annual check-in by text for Sebastian (quiet since May) |
| Fri 9:06 | Sebastian replies in 5 minutes; the agent shows his reply and logs it in Salesforce |
| Fri 8:40 PM | Both Watsons check in. Sebastian's KR goes 65 → 74 on the Salesforce household card. Review brief from their Family Playbook: Top Action, starters, similarities, differences, a sensitive topic |
| Mon → Wed | Jorday Ray signs. Sarah signs; the Mitchell household is set up in Salesforce with her Knomee profile |
| Fri Dec 11 | Recap: 2 new clients, $2.8M, 2 meetings to sign, what Alex sent and logged, and how fast texts and emails got answered (7 minutes vs. 12 hours). No "before" number: advisors don't track one |

**Controls** (top bar): restart · autoplay · back · next · a one-line status (what's happening; hover it for your next step, e.g. "Press → to go to Dec 4, 9:00 AM (the Watsons' review)") · Teams / Slack · Comment · the simulated date.

The demo starts paused. On a first visit a short tour points out the controls, and when the story ends a tip points at
**Give feedback**. Both show again after **Restart** (or with `?tour` in the address); a plain reload skips them.
The step the story is waiting for pulses; click it yourself or press **→**. **Back** (or **←**) returns to the step before,
on the spot, with the choices you made kept.
Keyboard: **→** next · **←** back · **Space** autoplay on/off · **C** comment · **?** next step · **Esc** close.
Maximize a window with its green dot or by double-clicking its title bar.

Free text works too: type into the chat ("Who should I call next?", "What should I send Anna?").

The plays come from Knomee's open toolkit pages (activation.knomee.com); every play the agent drafts links
back to its page. People follow the Knomee demo's book: Sarah Mitchell (prospect) and the Watsons (clients),
and "Open in Knomee" links open their pages there.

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
  js/data.js             ← fictional prospects, the Watson household, closed deals, toolkit plays and their sample copy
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

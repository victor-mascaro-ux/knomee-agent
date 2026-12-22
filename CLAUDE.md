# knomee-agent: working notes

## Design rule: show, don't tell

The demo is a simulation of the product in use, not a presentation about it.

- No explanatory text, guide panels, hints, "why" boxes or rationale on screen.
- The agent's messages stay short and product-like (one or two lines plus a card).
- The point is made by what visibly happens in the tools: a deal card moves, an
  email writes itself, Salesforce fills in, HubSpot's numbers change.
- Every choice the agent offers names the task, and every button says exactly what happens when clicked, readable
  without the question above it ("I'll approve them first" / "Save without asking", "Save, and don't ask next time").
  Never bare labels like "Just do it", "Ask me first" or "Always do this".
- The agent lives in the advisor's CRM and work chat.
- Links to Knomee and the toolkit open as tabs in the demo's own browser window (`KA.crm.webOpen`), which the viewer
  can switch between and close; never a real new browser tab. When the story works in the CRM, `live("crm")` brings
  the CRM tab back to the front.
- A long brief folds (`fold()` in story.js): the essentials open (Top Action, Key Highlights, Goals, her questions,
  Conversation Starters), the rest closed with a one-line peek (velocity, motivators, apprehensions). Knomee's own pages are one click away
  ("Open in Knomee", "Open Prospect Playbook", "Open Family Playbook" link to the live knomee-demo),
  but the story never takes place on a Knomee dashboard.

## Facts to keep

- Fictional data only. This repo is public: no real people, clients, internal links or keys.
- No build step: plain HTML/CSS/JS in `docs/`, served by GitHub Pages.
- `docs/css/product.css` is copied from the Knomee prototype; re-copy it rather than edit it.
- The Knomee cards follow the Knomee prototype's profile pages: HubSpot (prospects) uses the
  prospect view (Knomee Quotient, Top Action, Key Highlights, Goals, Life Events; purple),
  Salesforce (clients) uses the household view after the prototype's Watson Family page (each
  member's check-in and Knomee Relationship, household Top Action, Key Highlights side by side,
  shared goals with tags, Similarities / Differences / Sensitive Topics; ocean).
- Feedback lives where it would in real life: the agent offers it in chat and it opens as a
  Teams dialog / Slack modal only after a click. No feedback button in the demo's top bar.
- The demo never autoplays on load. A short tour of the controls (`docs/js/tour.js`) shows on the first
  visit and after every Restart (not on a plain reload); feedback is pointed out only when the story ends.
- Back (←) returns to the step before, in place: it resets the CRM, chat and data and replays the story with the same
  choices (`KA.fast`: no waits, no animation) within one frame, so it simply looks like the step before. So beat code
  waits only through `sleep`, `lapse`, `say`, `arm`, `hold` and `keep(...)`, any other timer honors `KA.fast` and
  `KA.gen`, and a choice made inside a message (not a button press) needs `record`/`restore` on its `arm`.
- The status line's second line names where Next goes ("Press → to go to Dec 4, 9:00 AM (the Watsons' review)"):
  give every `hold` its `[when, what]`.
- The cast follows knomee-demo: Sarah Mitchell (prospect, KQ 81) and the Watsons (Emily KR 87, Sebastian KR 65,
  "set up, then quiet"). Use knomee-demo's wording for their highlights, top actions and playbooks.
- Scores: KQ (Knomee Quotient) = how ready a prospect is to become a client. KR (Knomee Relationship) = a
  client's relationship. Advisor Readiness is only for recruits (advisors deciding to move), never prospects.
- Plays come from the toolkit (activation.knomee.com, Acme edition): the agent picks the play, fills the
  toolkit's sample copy word for word, drafts it in the right channel, and the advisor taps Send. Link the
  open toolkit pages only (the editor is password-protected; never put its password anywhere).
- Before-meeting invites go by text first (from the advisor's business line); after a meeting the follow-up
  is custom, written from the person's own answers, never generic and never evaluating them.
- The promise is the 8-minute check-in. Advisors log their activity (for compliance) but don't add it up, and firms
  have no good baseline for close rate or time to close. So the advisor never sees a "before" number as if it were
  theirs: the agent shows Knomee's own numbers (new clients, meetings to sign, how fast texts and emails got answered).
  The website's ~30% faster and before/after CAC are averages and assumptions, for the marketing view, labeled so.

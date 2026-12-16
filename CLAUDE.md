# knomee-agent: working notes

## Design rule: show, don't tell

The demo is a simulation of the product in use, not a presentation about it.

- No explanatory text, guide panels, hints, "why" boxes or rationale on screen.
- The agent's messages stay short and product-like (one or two lines plus a card).
- The point is made by what visibly happens in the tools: a deal card moves, an
  email writes itself, Salesforce fills in, HubSpot's numbers change.
- The agent lives only in the advisor's CRM and work chat. No Knomee dashboard.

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

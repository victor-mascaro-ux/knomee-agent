# Collecting feedback in Google Sheets

The demo already records every thumbs up/down, comment, question, settings change and survey answer.
Until you connect a Sheet, that feedback stays in each visitor's browser
(they can download it as a CSV from the **Comments** panel). Connect a Sheet
once and everything arrives in one place, live.

About 10 minutes. No coding.

## What you'll get

One Google Sheet with a tab per kind of feedback:

| Tab | One row per… | Useful for |
|---|---|---|
| **People** | person who starts the demo | Who saw it |
| **Ratings** | thumbs up or down on one of the agent's messages | Which moments matter |
| **Comments** | pinned comment (with where they clicked) | Specific reactions |
| **Questions asked** | question typed in the chat, and whether the prototype could answer | What advisors really want to ask |
| **Wrap-up** | survey the agent offers at the end of the story (**Give feedback**) | Top 3 insights, channel, frequency, pilot interest |
| **Preferences** | setup answer in the chat, or a change in the agent's Settings tab | What people would switch on and off |

Every row has the person's name, role, the time and the moment they were on.

## Step by step

### 1. Create the Sheet

1. Go to [sheets.new](https://sheets.new) (creates a blank Google Sheet).
2. Name it something like **Knomee Agent prototype · feedback**.

### 2. Add the collector script

1. In the Sheet, open **Extensions → Apps Script**.
2. Delete the little `function myFunction() {}` that's there.
3. Open [`feedback/apps-script.gs`](../feedback/apps-script.gs) in this repo, copy all of it and paste it in.
4. Click the 💾 **Save** icon.

### 3. Create the tabs (and give permission)

1. In the function menu at the top (next to **Debug**), pick **setupSheet**.
2. Click **▶ Run**.
3. Google asks for permission the first time: **Review permissions → choose your account**.
   If you see "Google hasn't verified this app", click **Advanced → Go to (project name)**.
   It's your own script, only touching this Sheet.
4. Go back to the Sheet: the 7 tabs are there, with headers (the 6 above plus **Clicks**).

### 4. Publish it as a web app

1. In Apps Script, click **Deploy → New deployment**.
2. Click the ⚙️ next to "Select type" and choose **Web app**.
3. Fill in:
   - **Description:** `Knomee Agent feedback`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`. This is needed so people outside Knomee (like advisors) can send feedback. They can only *add* rows; they can't see the Sheet.
4. Click **Deploy** and copy the **Web app URL** (it ends in `/exec`).
5. Check it: open that URL in a new tab. You should see
   *"Knomee Agent feedback endpoint is running."*

### 5. Connect the demo

1. In this repo, open [`docs/js/config.js`](../docs/js/config.js) on GitHub and click the ✏️ pencil.
2. Paste the URL between the quotes:
   ```js
   sheetUrl: "https://script.google.com/macros/s/XXXXXXXX/exec",
   ```
3. **Commit changes**. GitHub Pages updates the live demo in a minute or two.
4. Open the demo, give one of the agent's messages a thumbs up, and check the **Ratings** tab. The Comments panel
   in the demo now says "Sent to the team's Google Sheet."

## Good to know

- **Changing the script later?** Use **Deploy → Manage deployments → ✏️ → Version: New version → Deploy**.
  That keeps the same URL. Creating a *new* deployment gives a new URL you'd have to paste again.
- **Nothing is lost before you connect.** Feedback given earlier stays in that person's
  browser; they can use **Download my feedback (CSV)** in the Comments panel and send it to you.
- **The URL is public** (it's in the demo's code). Anyone who finds it could add junk rows,
  but no one can read or change the Sheet. The script also neutralizes formulas and
  cuts very long text. If spam ever shows up, deploy a new version and swap the URL.
- **Privacy.** Only ask people to type their name, role and firm. Don't put
  client or prospect details in comments: the demo uses fictional data for that reason.
- **Why don't I see errors in the browser?** The demo sends feedback in a "fire and forget"
  way (a browser limitation with Google Apps Script). If rows don't arrive, re-check step 4:
  *Execute as: Me* and *Who has access: Anyone*.

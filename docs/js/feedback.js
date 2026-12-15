/* ------------------------------------------------------------------
   Feedback: name asked once, comments pinned anywhere on the desk,
   thumbs on the agent's messages, and a short survey the agent
   offers at the end (a Teams dialog / Slack modal in the chat window).
   Everything is kept in the browser AND (when KA.CONFIG.sheetUrl is
   set) sent to Google Sheets.
   ------------------------------------------------------------------ */
window.KA = window.KA || {};

(function () {
  const esc = (s) => KA.ui.esc(s);
  const $ = (s) => document.querySelector(s);
  const LS = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  let session = sessionStorage.getItem("ka_session");
  if (!session) { session = Math.random().toString(36).slice(2, 10); sessionStorage.setItem("ka_session", session); }
  const momentName = (id) => (KA.story && KA.story.names[id]) || id || "";

  const fb = (KA.fb = {
    LS,
    me: () => LS.get("ka_me", {}),
    setMe(o) { LS.set("ka_me", o); fb.renderMe(); },
    renderMe() {
      const n = fb.comments().length, c = $("#btn-comments .count");
      if (c) { c.textContent = n; c.hidden = !n; }
    },

    /* Ask for a name once, then run cb */
    ensureName(cb) {
      if (fb.me().name) return cb && cb();
      const me = fb.me();
      KA.modal(`<h3>Who's giving feedback?</h3><p class="note">Asked once, so the team can follow up.</p>
        <form id="name-form" style="margin-top:12px">
          <div class="field"><label for="n-name">Your name</label><input id="n-name" required autocomplete="name" value="${esc(me.name || "")}"></div>
          <div class="grid2"><div class="field"><label for="n-role">Role</label><select id="n-role">${["Financial advisor", "Firm leader / operations", "Marketing / growth", "Knomee team", "Other"].map((r) => `<option ${me.role === r ? "selected" : ""}>${r}</option>`).join("")}</select></div>
          <div class="field"><label for="n-firm">Firm (optional)</label><input id="n-firm" autocomplete="organization" value="${esc(me.firm || "")}"></div></div>
          <div class="foot"><button type="button" class="k-btn" data-close>Cancel</button><button class="k-btn pri" type="submit">Continue</button></div>
        </form>`, (box) => {
        box.querySelector("#n-name").focus();
        box.querySelector("#name-form").addEventListener("submit", (e) => {
          e.preventDefault();
          fb.setMe({ name: box.querySelector("#n-name").value.trim(), role: box.querySelector("#n-role").value, firm: box.querySelector("#n-firm").value.trim() });
          KA.closeModal();
          fb.send("name", {});
          cb && cb();
        });
      });
    },

    /* Send one row of feedback */
    send(type, data) {
      const me = fb.me(), now = new Date();
      const row = Object.assign({
        type, timestamp: now.toISOString(), localTime: now.toLocaleString(),
        name: me.name || "", role: me.role || "", firm: me.firm || "",
        session, platform: KA.state && KA.state.platform === "ms" ? "Teams" : "Slack", moment: momentName(KA.state && KA.state.moment),
      }, data);
      const log = LS.get("ka_log", []); log.push(row); LS.set("ka_log", log.slice(-1000));
      const url = KA.CONFIG.sheetUrl;
      if (url) {
        // text/plain + no-cors = a "simple" request that Google Apps Script accepts from any site.
        fetch(url, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(row) }).catch(() => {});
      }
    },

    /* ---------- Comments pinned anywhere ------------------------------ */
    comments: () => LS.get("ka_comments", []),
    toggleMode(on) {
      const want = on == null ? !document.body.classList.contains("commenting") : on;
      document.body.classList.toggle("commenting", want);
      const b = $("#btn-comment");
      if (b) b.setAttribute("aria-pressed", want);
      if (!want) fb.closePop();
    },
    closePop() { document.querySelectorAll(".pop").forEach((p) => p.remove()); },

    /* Capture-phase click on the desk while in comment mode */
    handleStageClick(e) {
      if (!document.body.classList.contains("commenting")) return;
      if (e.target.closest(".pop")) return;
      e.preventDefault(); e.stopPropagation();
      const desk = $("#desk"), r = desk.getBoundingClientRect();
      const x = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
      const y = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100));
      const t = e.target.closest("p,li,dd,dt,td,h1,h2,h3,h4,button,.hs-card,.hs-ev,.kn-card,.sf-card,.sk-m") || e.target;
      const target = (t.innerText || "").replace(/\s+/g, " ").trim().slice(0, 90);
      fb.toggleMode(false);
      fb.openPop(x, y, { target });
    },

    openPop(x, y, { target, comment }) {
      fb.closePop();
      const desk = $("#desk"), pop = document.createElement("div");
      pop.className = "pop";
      pop.style.left = Math.min(x, 72) + "%"; pop.style.top = "calc(" + Math.min(y, 70) + "% + 12px)";
      if (comment) {
        pop.innerHTML = `<div class="meta"><b>${esc(comment.name)}</b> · ${esc(new Date(comment.ts).toLocaleString())}</div><div>${esc(comment.text)}</div>
          ${comment.target ? `<div class="meta" style="margin-top:6px">On: “${esc(comment.target)}”</div>` : ""}<div class="row2"><button class="k-btn sm" data-x>Close</button></div>`;
      } else {
        pop.innerHTML = `<div class="meta">Comment${target ? ` on “${esc(target.slice(0, 50))}${target.length > 50 ? "…" : ""}”` : ""}</div>
          <textarea aria-label="Your comment" placeholder="What do you think?"></textarea>
          <div class="row2"><button class="k-btn sm" data-x>Cancel</button><button class="k-btn sm pri" data-save>Comment</button></div>`;
      }
      desk.appendChild(pop);
      pop.querySelector("[data-x]").addEventListener("click", () => pop.remove());
      const ta = pop.querySelector("textarea");
      if (!ta) return;
      ta.focus();
      const save = () => {
        const text = ta.value.trim();
        if (!text) return ta.focus();
        fb.ensureName(() => {
          const me = fb.me();
          const c = { id: Date.now(), moment: KA.state.moment, x, y, target, text, name: me.name, ts: new Date().toISOString(), platform: KA.state.platform };
          LS.set("ka_comments", [...fb.comments(), c]);
          fb.send("comment", { comment: text, target, position: Math.round(x) + "%, " + Math.round(y) + "%" });
          pop.remove(); fb.renderPins(); fb.renderMe(); KA.toast("Comment saved");
        });
      };
      pop.querySelector("[data-save]").addEventListener("click", save);
      ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) save(); });
    },

    renderPins() {
      const desk = $("#desk");
      if (!desk) return;
      desk.querySelectorAll(".pin").forEach((p) => p.remove());
      fb.comments().filter((c) => c.moment === KA.state.moment).forEach((c, i) => {
        const pin = document.createElement("button");
        pin.className = "pin"; pin.type = "button";
        pin.style.left = c.x + "%"; pin.style.top = c.y + "%";
        pin.setAttribute("aria-label", "Comment " + (i + 1) + ": " + c.text);
        pin.innerHTML = `<span>${i + 1}</span>`;
        pin.addEventListener("click", (e) => { e.stopPropagation(); fb.openPop(c.x, c.y, { comment: c, target: c.target }); });
        desk.appendChild(pin);
      });
    },

    openDrawer() {
      const d = $("#drawer"), list = fb.comments();
      d.querySelector(".content").innerHTML = `
        <p class="note">${KA.CONFIG.sheetUrl ? KA.icon("check", { size: 12 }) + " Sent to the team's Google Sheet." : KA.icon("warn", { size: 14 }) + " Saved in this browser only (no Google Sheet connected)."}</p>
        ${list.length ? list.slice().reverse().map((c) => `<div class="c-item"><div class="meta"><b>${esc(c.name)}</b> · ${esc(momentName(c.moment))} · ${esc(new Date(c.ts).toLocaleString())}</div>${esc(c.text)}</div>`).join("") : `<p class="muted">No comments yet. Click <b>Comment</b> (or press C), then click anywhere.</p>`}
        <p style="margin-top:14px"><button class="k-btn sm" data-act="export">Download my feedback (CSV)</button></p>`;
      d.classList.add("open");
    },

    exportCSV() {
      const rows = LS.get("ka_log", []);
      const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))];
      const q = (v) => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
      const csv = [cols.map(q).join(","), ...rows.map((r) => cols.map((c) => q(r[c])).join(","))].join("\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      a.download = "knomee-agent-feedback.csv"; a.click();
    },
  });

  /* ---------- The survey: a native dialog in the work chat -------------
     Teams opens a dialog, Slack a modal, only after the advisor clicks
     Give feedback in the agent's message. One question per screen. */
  const INSIGHTS = [["ready", "Who's ready to call"], ["convert", "Time to convert"], ["household", "Household comparison"], ["cold", "Going cold"], ["meeting", "Meeting briefs"], ["activation", "Unfinished Adventures"], ["handoff", "Salesforce setup"], ["logging", "Logging to the CRM"]];
  const CHANNELS = ["Microsoft Teams", "Slack", "Inside HubSpot", "Inside Salesforce", "Inside Redtail / Wealthbox", "Outlook / Gmail", "My AI assistant", "Text / mobile"];
  const ROLES = ["Financial advisor", "Firm leader / operations", "Marketing / growth", "Knomee team", "Other"];
  const X = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

  let dlg = null; // { at, a: answers, from: the Give feedback button }
  const teams = () => KA.state.platform === "ms";
  const win = () => $('.win[data-app="chat"]');

  function steps() {
    const moments = Object.entries((KA.story && KA.story.names) || {}).filter(([id]) => !/setup|week-two/.test(id)).map(([, n]) => n);
    const list = [];
    if (!fb.me().name) list.push({ id: "me", q: "Who's answering?" });
    list.push(
      { id: "top", q: "Which 3 matter most?", sub: "In order", multi: INSIGHTS, max: 3 },
      { id: "ch", q: "Where should it show up for you?", multi: CHANNELS.map((c) => [c, c]) },
      { id: "freq", q: "How often?", one: ["Real-time + daily", "Daily only", "Weekly only", "Only when I ask"] },
      { id: "best", q: "Which moment mattered most?", one: moments },
      { id: "likely", q: "Would you use this every week?", scale: true },
      { id: "missing", q: "What's missing, or what would stop you?", text: "Compliance, Redtail, mobile…" },
      { id: "pilot", q: "Try it for 4 weeks with real prospects?", one: ["Yes", "Maybe", "No"] },
    );
    return list;
  }

  function field(st) {
    const a = dlg.a, v = a[st.id];
    if (st.id === "me") {
      const me = a.me || {};
      return `<label class="nd-l" for="nd-name">Name</label><input class="nd-in" id="nd-name" autocomplete="name" value="${esc(me.name || "")}">
        <label class="nd-l" for="nd-role">Role</label><select class="nd-in" id="nd-role">${ROLES.map((r) => `<option ${me.role === r ? "selected" : ""}>${r}</option>`).join("")}</select>
        <label class="nd-l" for="nd-firm">Firm <span>(optional)</span></label><input class="nd-in" id="nd-firm" autocomplete="organization" value="${esc(me.firm || "")}">`;
    }
    if (st.multi) {
      const on = v || [];
      return `<div class="nd-opts">${st.multi.map(([id, l]) => `<label class="nd-o"><input type="checkbox" value="${esc(id)}" ${on.includes(id) ? "checked" : ""}><i class="box"></i><span>${esc(l)}</span>${st.max ? `<b class="rank">${on.includes(id) ? on.indexOf(id) + 1 : ""}</b>` : ""}</label>`).join("")}</div>`;
    }
    if (st.one) return `<div class="nd-opts">${st.one.map((o) => `<label class="nd-o"><input type="radio" name="nd-${st.id}" value="${esc(o)}" ${v === o ? "checked" : ""}><i class="dot"></i><span>${esc(o)}</span></label>`).join("")}</div>`;
    if (st.scale) return `<div class="nd-scale" role="radiogroup" aria-label="${esc(st.q)}">${Array.from({ length: 11 }, (_, i) => `<button type="button" role="radio" aria-checked="${String(v) === String(i)}" data-v="${i}">${i}</button>`).join("")}</div><div class="nd-ends"><span>Not at all</span><span>Definitely</span></div>`;
    if (st.text) return `<textarea class="nd-in nd-ta" id="nd-text" placeholder="${esc(st.text)}">${esc(v || "")}</textarea>`;
    return "";
  }

  function paint() {
    if (!dlg) return;
    const host = win(); if (!host) return;
    const list = steps(), st = list[dlg.at], last = dlg.at === list.length - 1, T = teams();
    let back = host.querySelector(".nd-back");
    const fresh = !back;
    if (fresh) { back = document.createElement("div"); host.appendChild(back); }
    back.className = "nd-back " + (T ? "teams" : "slack") + (fresh ? " in" : "");
    back.innerHTML = `<div class="nd" role="dialog" aria-modal="true" aria-labelledby="nd-t">
      <header><span class="kav">${KA.icon("kmark", { size: 14 })}</span><h2 id="nd-t">Feedback</h2><button type="button" class="nd-x" data-nd="x" aria-label="Close">${X}</button></header>
      <div class="nd-body">${T ? "" : `<p class="nd-ctx">${dlg.at + 1} of ${list.length}</p>`}<p class="nd-q">${esc(st.q)}${st.sub ? ` <span>${esc(st.sub)}</span>` : ""}</p>${field(st)}</div>
      <footer>${T ? `<span class="nd-n">${dlg.at + 1} of ${list.length}</span>` : ""}<button type="button" class="nd-b" data-nd="back">${dlg.at ? "Back" : "Cancel"}</button><button type="button" class="nd-b pri" data-nd="${last ? "send" : "next"}">${last ? "Submit" : "Next"}</button></footer>
    </div>`;
    const box = back.querySelector(".nd");
    // keep answers as they change
    box.querySelectorAll('input[type="checkbox"]').forEach((cb) => cb.addEventListener("change", () => {
      const on = dlg.a[st.id] = dlg.a[st.id] || [];
      if (cb.checked) { if (st.max && on.length >= st.max) { cb.checked = false; return; } on.push(cb.value); }
      else on.splice(on.indexOf(cb.value), 1);
      if (st.max) box.querySelectorAll(".nd-o").forEach((l) => { const i = on.indexOf(l.querySelector("input").value); l.querySelector(".rank").textContent = i < 0 ? "" : i + 1; });
    }));
    box.querySelectorAll('input[type="radio"]').forEach((r) => r.addEventListener("change", () => (dlg.a[st.id] = r.value)));
    box.querySelectorAll(".nd-scale button").forEach((b) => b.addEventListener("click", () => {
      dlg.a[st.id] = b.dataset.v;
      box.querySelectorAll(".nd-scale button").forEach((x) => x.setAttribute("aria-checked", x === b));
    }));
    const ta = box.querySelector("#nd-text"); if (ta) ta.addEventListener("input", () => (dlg.a[st.id] = ta.value));
    box.querySelector("footer").addEventListener("click", (e) => { const b = e.target.closest("[data-nd]"); if (b) act(b.dataset.nd); });
    box.querySelector(".nd-x").addEventListener("click", close);
    back.addEventListener("click", (e) => { if (e.target === back) close(); });
    const first = box.querySelector("input:not([type=checkbox]):not([type=radio]), textarea") || box.querySelector(".nd-b.pri");
    setTimeout(() => first && first.focus({ preventScroll: true }), fresh ? 220 : 0);
  }

  function act(k) {
    const list = steps(), st = list[dlg.at];
    if (st.id === "me" && k !== "x") {
      const box = win().querySelector(".nd"), name = box.querySelector("#nd-name");
      dlg.a.me = { name: name.value.trim(), role: box.querySelector("#nd-role").value, firm: box.querySelector("#nd-firm").value.trim() };
      if (k === "next" && !dlg.a.me.name) { name.classList.add("bad"); name.focus(); return; }
    }
    if (k === "back") { if (!dlg.at) return close(); dlg.at--; return paint(); }
    if (k === "next") {
      if (st.id === "me") { fb.setMe(dlg.a.me); fb.send("name", {}); return paint(); } // the name step drops out of the list
      dlg.at++; return paint();
    }
    if (k === "send") submit();
  }

  function submit() {
    const a = dlg.a, name = (id) => (INSIGHTS.find(([i]) => i === id) || ["", ""])[1], top = a.top || [];
    fb.send("wrapup", { top1: name(top[0]), top2: name(top[1]), top3: name(top[2]), channels: (a.ch || []).join(", "), frequency: a.freq || "", best: a.best || "", likely: a.likely || "", missing: a.missing || "", pilot: a.pilot || "" });
    LS.set("ka_survey_sent", true);
    const from = dlg.from;
    close();
    if (from && KA.work) KA.work.done(from, "Feedback sent");
    const first = (fb.me().name || "").split(" ")[0];
    if (KA.work) KA.work.agent(`<p>Thanks${first ? ", " + esc(first) : ""}. Sent to the Knomee team.</p>`);
    KA.story && KA.story.refresh();
  }

  function close() {
    const back = win() && win().querySelector(".nd-back");
    if (back) { back.classList.add("out"); setTimeout(() => back.remove(), 160); }
    dlg = null;
  }

  KA.feedback = {
    sent: () => !!LS.get("ka_survey_sent", false),
    open(from) { if (dlg) return; dlg = { at: 0, a: {}, from }; paint(); },
    close() { if (dlg) close(); },
    repaint() { if (dlg) { const b = win().querySelector(".nd-back"); if (b) b.remove(); paint(); } },
  };
})();

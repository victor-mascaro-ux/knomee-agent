/* ------------------------------------------------------------------
   Feedback: name asked once, comments pinned anywhere on the desk,
   thumbs on the agent's messages, a short survey at the end.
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

  /* ---------- The survey (one question at a time) -------------------- */
  const INSIGHTS = [["ready", "Who's ready to call"], ["convert", "Time to convert"], ["household", "Household comparison"], ["cold", "Going cold"], ["meeting", "Meeting briefs"], ["activation", "Unfinished Adventures"], ["handoff", "Salesforce setup"], ["logging", "Logging to the CRM"]];
  const CHANNELS = ["Microsoft Teams", "Slack", "Inside HubSpot", "Inside Salesforce", "Inside Redtail / Wealthbox", "Outlook / Gmail", "My AI assistant", "Text / mobile"];

  KA.feedback = {
    sent: () => !!LS.get("ka_survey_sent", false),
    open() {
      fb.ensureName(() => {
        const moments = Object.entries((KA.story && KA.story.names) || {}).filter(([id]) => !/setup|week-two/.test(id));
        KA.modal(`<h3>${KA.icon("kmark", { size: 22 })} Your turn</h3>
          <form class="wq" id="wq"><div class="wq-progress"><span></span></div>
            <div class="wrap-q"><b>Which 3 matter most? <span class="muted">In order</span></b><div class="pick">${INSIGHTS.map(([id, l]) => `<label><input type="checkbox" name="top" value="${id}"><span>${esc(l)}</span><span class="rank"></span></label>`).join("")}</div></div>
            <div class="wrap-q"><b>Where should it show up for you?</b><div class="pick">${CHANNELS.map((c) => `<label><input type="checkbox" name="ch" value="${esc(c)}"><span>${esc(c)}</span></label>`).join("")}</div></div>
            <div class="wrap-q"><b>How often?</b><div class="radio-cards">${["Real-time + daily", "Daily only", "Weekly only", "Only when I ask"].map((o) => `<label><input type="radio" name="freq" value="${o}"><span>${o}</span></label>`).join("")}</div></div>
            <div class="wrap-q"><b>Which moment mattered most?</b><div class="radio-cards">${moments.map(([, n]) => `<label><input type="radio" name="best" value="${esc(n)}"><span>${esc(n)}</span></label>`).join("")}</div></div>
            <div class="wrap-q"><b>Would you use this every week?</b><div class="scale">${Array.from({ length: 11 }, (_, i) => `<label><input type="radio" name="likely" value="${i}">${i}</label>`).join("")}</div><div class="scale-ends"><span>Not at all</span><span>Definitely</span></div></div>
            <div class="wrap-q"><b>What's missing, or what would stop you?</b><textarea name="missing" placeholder="Compliance, Redtail, mobile…"></textarea></div>
            <div class="wrap-q"><b>Try it for 4 weeks with real prospects?</b><div class="radio-cards">${["Yes", "Maybe", "No"].map((o) => `<label><input type="radio" name="pilot" value="${o}"><span>${o}</span></label>`).join("")}</div></div>
            <div class="wq-nav"><button type="button" class="k-btn" data-wq="-1">Back</button><span class="wq-count" aria-live="polite"></span><button type="button" class="k-btn pri" data-wq="1">Next</button><button class="k-btn pri" type="submit" data-wq-send>Send</button></div>
          </form>`, (box) => {
          const f = box.querySelector("#wq"), order = [];
          const qs = [...f.querySelectorAll(".wrap-q")];
          let at = 0;
          const show = (i) => {
            at = Math.max(0, Math.min(qs.length - 1, i));
            qs.forEach((q, n) => q.classList.toggle("on", n === at));
            f.querySelector(".wq-progress span").style.width = ((at + 1) / qs.length) * 100 + "%";
            f.querySelector(".wq-count").textContent = at + 1 + " of " + qs.length;
            f.querySelector('[data-wq="-1"]').style.visibility = at ? "" : "hidden";
            f.querySelector('[data-wq="1"]').hidden = at === qs.length - 1;
            f.querySelector("[data-wq-send]").hidden = at !== qs.length - 1;
          };
          f.querySelectorAll("[data-wq]").forEach((b) => b.addEventListener("click", () => show(at + +b.dataset.wq)));
          qs.forEach((q, n) => q.querySelectorAll('input[type="radio"]').forEach((inp) => inp.addEventListener("change", () => { if (n === at && n < qs.length - 1) setTimeout(() => show(n + 1), 380); })));
          f.querySelectorAll('input[name="top"]').forEach((cb) => cb.addEventListener("change", () => {
            if (cb.checked) { if (order.length >= 3) { cb.checked = false; return; } order.push(cb.value); }
            else order.splice(order.indexOf(cb.value), 1);
            f.querySelectorAll('input[name="top"]').forEach((x) => (x.closest("label").querySelector(".rank").textContent = order.includes(x.value) ? order.indexOf(x.value) + 1 : ""));
          }));
          f.addEventListener("submit", (e) => {
            e.preventDefault();
            const fd = new FormData(f), name = (id) => (INSIGHTS.find(([i]) => i === id) || ["", ""])[1];
            fb.send("wrapup", { top1: name(order[0]), top2: name(order[1]), top3: name(order[2]), channels: fd.getAll("ch").join(", "), frequency: fd.get("freq") || "", best: fd.get("best") || "", likely: fd.get("likely") || "", missing: fd.get("missing") || "", pilot: fd.get("pilot") || "" });
            LS.set("ka_survey_sent", true);
            box.innerHTML = `<div class="thanks">${KA.icon("kmark", { size: 40 })}<h3>Thank you${fb.me().name ? ", " + esc(fb.me().name.split(" ")[0]) : ""}</h3><p>Sent to the Knomee team.</p><div class="foot" style="justify-content:center"><button class="k-btn" data-close>Close</button></div></div>`;
            box.querySelector("[data-close]").addEventListener("click", KA.closeModal);
          });
          show(0);
        });
      });
    },
  };
})();

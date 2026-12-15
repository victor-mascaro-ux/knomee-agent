/* ------------------------------------------------------------------
   Feedback: name asked once, per-moment verdicts, comments pinned
   anywhere, chat questions, wrap-up survey. Everything is kept in the
   browser AND (when KA.CONFIG.sheetUrl is set) sent to Google Sheets.
   ------------------------------------------------------------------ */
window.KA = window.KA || {};

(function () {
  const esc = (s) => KA.ui.esc(s);
  const LS = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  let session = sessionStorage.getItem("ka_session");
  if (!session) { session = Math.random().toString(36).slice(2, 10); sessionStorage.setItem("ka_session", session); }

  const fb = (KA.fb = {
    LS,
    me: () => LS.get("ka_me", {}),
    setMe(o) { LS.set("ka_me", o); KA.app && KA.app.renderMe(); },

    /* Ask for a name once, then run cb */
    ensureName(cb) {
      if (fb.me().name) return cb && cb();
      const me = fb.me();
      KA.app.modal(`<h3>Who's giving feedback?</h3><p class="note">Asked once. Your name is attached to your ratings and comments so the team can follow up.</p>
        <form id="name-form" style="margin-top:12px">
          <div class="field"><label for="n-name">Your name</label><input id="n-name" required autocomplete="name" value="${esc(me.name || "")}"></div>
          <div class="grid2"><div class="field"><label for="n-role">Role</label><select id="n-role">${["Financial advisor", "Firm leader / operations", "Marketing / growth", "Knomee team", "Other"].map((r) => `<option ${me.role === r ? "selected" : ""}>${r}</option>`).join("")}</select></div>
          <div class="field"><label for="n-firm">Firm (optional)</label><input id="n-firm" autocomplete="organization" value="${esc(me.firm || "")}"></div></div>
          <div class="foot"><button type="button" class="btn" data-close>Cancel</button><button class="btn primary" type="submit">Save</button></div>
        </form>`, (root) => {
        root.querySelector("#n-name").focus();
        root.querySelector("#name-form").addEventListener("submit", (e) => {
          e.preventDefault();
          fb.setMe({ name: root.querySelector("#n-name").value.trim(), role: root.querySelector("#n-role").value, firm: root.querySelector("#n-firm").value.trim() });
          KA.app.closeModal();
          fb.send("start", {});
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
        session, platform: KA.state.platform === "ms" ? "Microsoft" : "Google+Slack", moment: KA.state.moment || "",
      }, data);
      const log = LS.get("ka_log", []); log.push(row); LS.set("ka_log", log.slice(-1000));
      const url = KA.CONFIG.sheetUrl;
      if (url) {
        // text/plain + no-cors = a "simple" request that Google Apps Script accepts from any site.
        fetch(url, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(row) }).catch(() => {});
      }
    },

    /* ---------- Verdict bar ------------------------------------------- */
    verdictHTML(id) {
      const v = LS.get("ka_verdicts", {})[id] || {};
      const opt = (val, label) => `<button type="button" data-verdict="${val}" aria-pressed="${v.verdict === val}">${label}</button>`;
      return `<div class="verdict${v.verdict ? " has-v" : ""}" data-vid="${esc(id)}">
        <div class="q">Would this help you grow? <span class="saved" data-vsaved>${v.verdict ? KA.icon("check", { size: 12 }) + " Saved" : ""}</span></div>
        <div class="opts">${opt("must", "Must-have")}${opt("nice", "Nice to have")}${opt("no", "Not for me")}</div>
        <form class="why"><input placeholder="Why? (optional)" value="${esc(v.note || "")}" aria-label="Why"><button class="btn sm" type="submit">Save note</button></form>
      </div>`;
    },
    bindVerdict(el) {
      const box = el.querySelector(".verdict");
      if (!box) return;
      const id = box.dataset.vid;
      const store = (patch) => { const all = LS.get("ka_verdicts", {}); all[id] = Object.assign(all[id] || {}, patch); LS.set("ka_verdicts", all); return all[id]; };
      box.querySelectorAll("[data-verdict]").forEach((b) => b.addEventListener("click", () => fb.ensureName(() => {
        box.querySelectorAll("[data-verdict]").forEach((x) => x.setAttribute("aria-pressed", x === b));
        box.classList.add("has-v");
        const v = store({ verdict: b.dataset.verdict });
        fb.send("verdict", { verdict: { must: "Must-have", nice: "Nice to have", no: "Not for me" }[b.dataset.verdict], note: v.note || "" });
        box.querySelector("[data-vsaved]").innerHTML = KA.icon("check", { size: 12 }) + " Saved";
        KA.app.renderRail();
      })));
      box.querySelector("form").addEventListener("submit", (e) => {
        e.preventDefault();
        fb.ensureName(() => {
          const note = box.querySelector("input").value.trim();
          const v = store({ note });
          const label = { must: "Must-have", nice: "Nice to have", no: "Not for me" }[v.verdict] || "";
          fb.send("verdict", { verdict: label, note });
          box.querySelector("[data-vsaved]").innerHTML = KA.icon("check", { size: 12 }) + " Note saved";
        });
      });
    },
    rated: (id) => !!(LS.get("ka_verdicts", {})[id] || {}).verdict,

    /* ---------- Comments pinned anywhere ------------------------------ */
    comments: () => LS.get("ka_comments", []),
    toggleMode(on) {
      const want = on == null ? !document.body.classList.contains("commenting") : on;
      document.body.classList.toggle("commenting", want);
      const b = document.getElementById("btn-comment");
      if (b) b.classList.toggle("on", want);
      if (!want) fb.closePop();
    },
    closePop() { document.querySelectorAll(".pop").forEach((p) => p.remove()); },

    /* Capture-phase click on the stage while in comment mode */
    handleStageClick(e) {
      if (!document.body.classList.contains("commenting")) return;
      if (e.target.closest(".pop")) return;
      e.preventDefault(); e.stopPropagation();
      const mo = document.querySelector(".moment");
      if (!mo) return;
      const r = mo.getBoundingClientRect();
      const x = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
      const y = Math.max(0, e.clientY - r.top);
      const t = e.target.closest("h1,h3,h4,p,li,td,button,.person-row,.card,.msg,.step,.panel,.sf-card") || e.target;
      const target = (t.innerText || "").replace(/\s+/g, " ").trim().slice(0, 90);
      fb.toggleMode(false);
      fb.openPop(mo, x, y, { target });
    },

    openPop(mo, x, y, { target, comment }) {
      fb.closePop();
      const pop = document.createElement("div");
      pop.className = "pop";
      const left = Math.min(x, 70);
      pop.style.left = left + "%"; pop.style.top = y + 10 + "px";
      if (comment) {
        pop.innerHTML = `<div class="meta"><b>${esc(comment.name)}</b> · ${esc(new Date(comment.ts).toLocaleString())}</div><div>${esc(comment.text)}</div>
          ${comment.target ? `<div class="meta" style="margin-top:6px">On: “${esc(comment.target)}”</div>` : ""}<div class="row2"><button class="btn sm" data-x>Close</button></div>`;
      } else {
        pop.innerHTML = `<div class="meta">Comment${target ? ` on “${esc(target.slice(0, 50))}${target.length > 50 ? "…" : ""}”` : ""}</div>
          <textarea aria-label="Your comment" placeholder="What do you think? What's missing?"></textarea>
          <div class="row2"><button class="btn sm" data-x>Cancel</button><button class="btn sm primary" data-save>Comment</button></div>`;
      }
      mo.appendChild(pop);
      pop.querySelector("[data-x]").addEventListener("click", () => pop.remove());
      const ta = pop.querySelector("textarea");
      if (ta) {
        ta.focus();
        const save = () => {
          const text = ta.value.trim();
          if (!text) return ta.focus();
          fb.ensureName(() => {
            const me = fb.me();
            const c = { id: Date.now(), moment: KA.state.moment, x, y, target, text, name: me.name, ts: new Date().toISOString(), platform: KA.state.platform };
            LS.set("ka_comments", [...fb.comments(), c]);
            fb.send("comment", { comment: text, target, position: Math.round(x) + "%, " + Math.round(y) + "px" });
            pop.remove(); fb.renderPins(); KA.app.renderMe(); KA.app.toast("Comment saved");
          });
        };
        pop.querySelector("[data-save]").addEventListener("click", save);
        ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) save(); });
      }
    },

    renderPins() {
      const mo = document.querySelector(".moment");
      if (!mo) return;
      mo.querySelectorAll(".pin").forEach((p) => p.remove());
      fb.comments().filter((c) => c.moment === KA.state.moment).forEach((c, i) => {
        const pin = document.createElement("button");
        pin.className = "pin"; pin.type = "button";
        pin.style.left = c.x + "%"; pin.style.top = c.y + "px";
        pin.setAttribute("aria-label", "Comment " + (i + 1) + ": " + c.text);
        pin.innerHTML = `<span>${i + 1}</span>`;
        pin.addEventListener("click", (e) => { e.stopPropagation(); fb.openPop(mo, c.x, c.y, { comment: c, target: c.target }); });
        mo.appendChild(pin);
      });
    },

    openDrawer() {
      const d = document.getElementById("drawer");
      const list = fb.comments();
      const name = (id) => (KA.MOMENTS.find((m) => m.id === id) || {}).nav || id;
      d.querySelector(".content").innerHTML = `
        <p class="note">${KA.CONFIG.sheetUrl ? KA.icon("check", { size: 12 }) + " Connected: comments, ratings and answers are sent to the team's Google Sheet." : KA.icon("warn", { size: 14 }) + " Google Sheet not connected yet. Feedback is saved in this browser only (see guides/feedback-setup.md)."}</p>
        ${list.length ? list.slice().reverse().map((c) => `<div class="c-item" data-go="${esc(c.moment)}"><div class="meta"><b>${esc(c.name)}</b> · ${esc(name(c.moment))} · ${esc(new Date(c.ts).toLocaleString())}</div>${esc(c.text)}</div>`).join("") : `<p class="muted">No comments yet. Click <b>Comment</b> (or press C), then click anywhere on the page.</p>`}
        <p style="margin-top:14px"><button class="btn sm" data-act="export">Download all my feedback (CSV)</button></p>`;
      d.querySelectorAll("[data-go]").forEach((x) => x.addEventListener("click", () => { KA.app.go(x.dataset.go); d.classList.remove("open"); }));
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
})();

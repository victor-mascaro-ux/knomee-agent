/* ------------------------------------------------------------------
   App shell: state, routing between moments, platform toggle, actions,
   toasts, modals and draft emails.
   ------------------------------------------------------------------ */
window.KA = window.KA || {};

(function () {
  const LS = KA.fb.LS, esc = KA.ui.esc;
  const clone = (o) => JSON.parse(JSON.stringify(o));

  const saved = LS.get("ka_settings", null);
  KA.state = {
    platform: LS.get("ka_platform", "ms"),
    settings: Object.assign(clone(KA.DEFAULT_SETTINGS), saved || {}),
    moment: null, setupDone: {}, handoffSynced: false, handoffView: "with", wrapDone: false,
  };

  const $ = (s, r = document) => r.querySelector(s);
  const app = (KA.app = {});

  app.saveSettings = (silent) => {
    LS.set("ka_settings", KA.state.settings);
    clearTimeout(app._setT);
    app._setT = setTimeout(() => {
      const s = KA.state.settings;
      KA.fb.send("settings", { goal: s.goal, priorities: KA.engine.activePriorities().map((i) => i.id).join(" > "), off: s.off.join(", "), threshold: s.threshold, realtime: s.realtime, briefTime: s.briefTime, weekly: s.weekly, writeBack: s.writeBack, firmPlaybook: s.firmPlaybook });
    }, 4000);
    if (!silent) app.toast("Settings updated");
  };

  /* ---------- Rendering --------------------------------------------- */
  app.renderRail = () => {
    let group = null, html = "";
    KA.MOMENTS.forEach((m) => {
      if (m.group && m.group !== group) { group = m.group; html += `<h2>${esc(group)}</h2>`; }
      html += `<a href="#/${m.id}" title="${esc(m.nav)}" ${KA.state.moment === m.id ? 'aria-current="page"' : ""}><span class="t">${esc(m.t)}</span><span class="lbl">${esc(m.nav)}</span><span class="done">${KA.fb.rated(m.id) ? KA.icon("check", { size: 12 }) : ""}</span><span class="ic" aria-hidden="true">${KA.icon(m.icon || "dots", { size: 18 })}</span></a>`;
    });
    html += `<div class="rail-foot"><kbd>C</kbd> comment · <kbd>←</kbd><kbd>→</kbd> move<br>Fictional data</div>`;
    $("#rail").innerHTML = html;
  };

  app.renderMe = () => {
    const me = KA.fb.me();
    $("#btn-me").innerHTML = me.name ? `${KA.icon("user")} <span class="lbl">${esc(me.name)}</span>` : `${KA.icon("user")} <span class="lbl">Add your name</span>`;
    const n = KA.fb.comments().length, c = $("#btn-comments .count");
    if (n > (+c.textContent || 0)) KA.motion.bump(c);
    c.textContent = n;
    $("#btn-comments .count").style.display = n ? "" : "none";
  };

  app.applyPlatform = () => {
    document.body.classList.toggle("p-ms", KA.state.platform === "ms");
    document.body.classList.toggle("p-google", KA.state.platform !== "ms");
    document.querySelectorAll("[data-platform]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.platform === KA.state.platform));
  };

  app.render = (keepScroll) => {
    const id = (location.hash.match(/^#\/([\w-]+)/) || [])[1] || "welcome";
    const m = KA.MOMENTS.find((x) => x.id === id) || KA.MOMENTS[0];
    const changed = KA.state.moment !== m.id;
    KA.state.moment = m.id;
    const i = KA.MOMENTS.indexOf(m), prev = KA.MOMENTS[i - 1], next = KA.MOMENTS[i + 1];
    const y = window.scrollY;
    const stage = $("#stage");
    stage.innerHTML = `<section class="moment" data-moment="${m.id}">${m.render()}
      ${m.rate ? KA.fb.verdictHTML(m.id) : ""}
      ${m.id === "welcome" ? "" : `<div class="m-nav">${prev ? `<a class="btn" href="#/${prev.id}">← ${esc(prev.nav)}</a>` : "<span></span>"}${next ? `<a class="btn primary" href="#/${next.id}">${esc(next.nav)} <span class="arr">${KA.icon("arrowRight", { size: 15 })}</span></a>` : ""}</div>`}</section>`;
    const el = stage.firstElementChild;
    m.after && m.after(el);
    KA.fb.bindVerdict(el);
    KA.fb.renderPins();
    app.renderRail();
    if (changed) KA.motion.enter(el);
    document.title = (m.nav === "Welcome" ? "" : m.nav + " · ") + "Knomee Agent prototype";
    if (changed && !keepScroll) window.scrollTo(0, 0); else window.scrollTo(0, y);
  };
  app.rerender = () => app.render(true);
  app.go = (id) => { if (location.hash === "#/" + id) app.render(); else location.hash = "#/" + id; };

  /* ---------- Toast & modal ----------------------------------------- */
  app.toast = (msg) => {
    const t = $("#toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(app._toastT); app._toastT = setTimeout(() => t.classList.remove("show"), 2600);
  };
  app.modal = (html, after) => {
    const back = $("#modal");
    clearTimeout(app._modalT); back.classList.remove("closing");
    back.querySelector(".modal").innerHTML = html;
    back.classList.add("open");
    back.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", app.closeModal));
    after && after(back);
  };
  app.closeModal = () => {
    const back = $("#modal");
    if (!back.classList.contains("open") || back.classList.contains("closing")) return;
    back.classList.add("closing");
    app._modalT = setTimeout(() => back.classList.remove("open", "closing"), 160);
  };

  /* ---------- Collapsible left menu --------------------------------- */
  app.setRail = (collapsed) => {
    document.body.classList.toggle("rail-collapsed", collapsed);
    const b = $("#btn-rail");
    b.setAttribute("aria-expanded", String(!collapsed));
    b.title = (collapsed ? "Show menu" : "Collapse menu") + " ([)";
    LS.set("ka_rail", collapsed ? "collapsed" : "open");
  };

  /* ---------- Drafts: the agent drafts, the advisor sends ----------- */
  app.openDraft = (pid) => {
    const d = KA.drafts.build(pid), mail = KA.ui.names().mail;
    app.modal(`<h3>${KA.icon("mail", { size: 18 })} Draft for ${esc(d.to)}</h3>
      <div class="guard">${KA.icon("lock")} <span>Written by your Knomee agent from Knomee + CRM data. <b>Nothing is sent automatically.</b> Edit it, then send it from your own ${esc(mail)}.</span></div>
      <div class="field" style="margin-top:12px"><label>Subject</label><input value="${esc(d.subject)}" aria-label="Subject"></div>
      <textarea class="draft-box" aria-label="Email body">${esc(d.body)}</textarea>
      <div class="foot"><button class="btn" data-close>Discard</button><button class="btn" data-copy>Copy</button><button class="btn primary" data-save>Save to my ${esc(mail)} drafts</button></div>`, (root) => {
      root.querySelector("[data-save]").addEventListener("click", () => { app.closeModal(); app.toast(`Saved to your ${mail} drafts (simulated)`); KA.fb.send("action", { action: "draft-saved", detail: pid }); });
      root.querySelector("[data-copy]").addEventListener("click", () => { navigator.clipboard && navigator.clipboard.writeText(root.querySelector("textarea").value); app.toast("Copied"); });
    });
  };

  /* ---------- Actions (buttons inside surfaces) ---------------------- */
  const ACTIONS = {
    draft: (arg) => app.openDraft(arg),
    ask: (arg) => {
      const comp = document.querySelector("#stage [data-composer]");
      if (comp) return KA.chat.ask(comp.dataset.composer, arg);
      app.go("ask"); setTimeout(() => KA.chat.ask("ask-msgs", arg), 300);
    },
    log: (arg, btn) => { btn.classList.add("done"); btn.innerHTML = KA.icon("check", { size: 12 }) + " " + esc(btn.textContent.trim()); app.toast(arg || "Done"); },
    toast: (arg) => app.toast(arg),
    goto: (arg) => app.go(arg),
    "setup-step": (arg, btn) => {
      KA.state.setupDone[arg] = true;
      const step = btn.closest(".step");
      step.classList.add("done"); step.querySelector(".num").innerHTML = KA.icon("check", { size: 12 });
      btn.classList.remove("primary"); btn.classList.add("on");
      btn.innerHTML = (arg === "app" ? "Added " : "Connected ") + KA.icon("check", { size: 12 });
      app.toast(arg === "app" ? `Knomee Agent added for the whole firm (simulated)` : "HubSpot and Salesforce connected with a normal sign-in (simulated)");
    },
    "handoff-sync": () => { KA.state.handoffSynced = true; app.rerender(); KA.motion.reveal(document.querySelector("#stage .crm-sf")); app.toast("Synced to Salesforce: household, Knomee context, 4 tasks"); KA.fb.send("action", { action: "handoff-approved" }); },
    "handoff-view": (arg) => { KA.state.handoffView = arg; app.rerender(); },
    "prio-up": (arg) => move(arg, -1),
    "prio-down": (arg) => move(arg, 1),
    connect: (arg) => { KA.state.settings.connected[arg] = true; app.saveSettings(true); app.rerender(); app.toast("Connected with a normal sign-in (simulated)"); },
    "reset-settings": () => { KA.state.settings = clone(KA.DEFAULT_SETTINGS); app.saveSettings(true); app.rerender(); app.toast("Settings reset"); },
    "wrap-again": () => { KA.state.wrapDone = false; app.rerender(); },
    export: () => KA.fb.exportCSV(),
  };
  function move(id, dir) {
    const p = KA.state.settings.priorities, i = p.indexOf(id), j = i + dir;
    if (j < 0 || j >= p.length) return;
    [p[i], p[j]] = [p[j], p[i]];
    const before = KA.motion.snap(".prio-item[data-id]");
    app.saveSettings(true); app.rerender();
    KA.motion.flip(before, ".prio-item[data-id]");
  }

  /* ---------- Boot ---------------------------------------------------- */
  function boot() {
    document.querySelector(".brand .pill").textContent = KA.CONFIG.label;
    app.applyPlatform();
    app.renderMe();
    app.setRail(LS.get("ka_rail", "open") === "collapsed");
    $("#btn-rail").addEventListener("click", () => app.setRail(!document.body.classList.contains("rail-collapsed")));

    document.addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]");
      if (!b || document.body.classList.contains("commenting") && b.closest("#stage")) return;
      const fn = ACTIONS[b.dataset.act];
      if (fn) { e.preventDefault(); fn(b.dataset.arg, b); }
    });
    $("#stage").addEventListener("click", KA.fb.handleStageClick, true);

    document.querySelectorAll("[data-platform]").forEach((b) => b.addEventListener("click", () => {
      KA.state.platform = b.dataset.platform; LS.set("ka_platform", KA.state.platform);
      app.applyPlatform(); app.rerender(); KA.motion.swap();
      KA.fb.send("action", { action: "platform", detail: KA.state.platform });
    }));
    $("#btn-comment").addEventListener("click", () => KA.fb.toggleMode());
    $("#btn-comments").addEventListener("click", () => KA.fb.openDrawer());
    $("#drawer [data-close-drawer]").addEventListener("click", () => $("#drawer").classList.remove("open"));
    $("#btn-me").addEventListener("click", () => { const me = KA.fb.me(); KA.fb.setMe({ ...me, name: "" }); KA.fb.ensureName(() => app.rerender()); });
    $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") app.closeModal(); });

    document.addEventListener("keydown", (e) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
      if (e.key === "Escape") { KA.fb.toggleMode(false); app.closeModal(); $("#drawer").classList.remove("open"); return; }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "c" || e.key === "C") { e.preventDefault(); KA.fb.toggleMode(); }
      if (e.key === "[") { e.preventDefault(); app.setRail(!document.body.classList.contains("rail-collapsed")); }
      const i = KA.MOMENTS.findIndex((m) => m.id === KA.state.moment);
      if (e.key === "ArrowRight" && KA.MOMENTS[i + 1]) app.go(KA.MOMENTS[i + 1].id);
      if (e.key === "ArrowLeft" && KA.MOMENTS[i - 1]) app.go(KA.MOMENTS[i - 1].id);
    });

    window.addEventListener("hashchange", () => app.render());
    app.render();
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", boot) : boot();
})();

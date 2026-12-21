/* ------------------------------------------------------------------
   First visit: a short tour of the demo's own controls. Shown once.
   When the story ends, one more tip points at Give feedback (also once).
   Restart (or ?tour in the address) shows both again; a plain reload doesn't.
   ------------------------------------------------------------------ */
window.KA = window.KA || {};

(function () {
  const store = {
    seen: (k) => { try { return !!localStorage.getItem(k); } catch (e) { return true; } },
    mark: (k) => { try { localStorage.setItem(k, "1"); } catch (e) { /* private mode */ } },
  };
  // ?tour, or the Restart button (it sets a one-shot flag before reloading), shows the tours again
  let replay = false;
  try { replay = sessionStorage.getItem("ka_replay_tour") === "1"; sessionStorage.removeItem("ka_replay_tour"); } catch (e) { /* private mode */ }
  const force = replay || /[?&]tour\b/.test(location.search);
  const NEXT = '<svg viewBox="0 0 16 16" aria-label="Next"><path d="M3 2.8v10.4L10.5 8z" fill="currentColor"/><rect x="11.4" y="3" width="2" height="10" rx=".8" fill="currentColor"/></svg>';
  const PLAY = '<svg viewBox="0 0 16 16" aria-label="Play"><path d="M4 2.6v10.8L12.6 8z" fill="currentColor"/></svg>';

  const INTRO = [
    { at: "#btn-restart, #btn-play, #btn-back, #btn-next, #step", t: "Play the story", d: `Click <kbd class="ic">${NEXT}</kbd> or press <kbd>→</kbd> for each step, <kbd>←</kbd> to go back, <kbd class="ic">${PLAY}</kbd> to autoplay. Hover the line for what to do next.` },
    { at: ".os-seg", t: "Teams or Slack", d: "Same story, in your work chat." },
    { at: "#btn-comment, #btn-comments", t: "Comment anywhere", d: "Click it (or press <kbd>C</kbd>), then click anything to pin a note." },
    { at: "#clock", t: "Two weeks, sped up", d: "Mon, Nov 30 to Fri, Dec 11." },
  ];

  let i = 0, els = null, cur = { steps: INTRO, key: "ka_toured", solo: false };
  const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden"; };
  const targets = (st) => (typeof st.at === "string" ? [...document.querySelectorAll(st.at)] : [st.at]).filter((el) => el && el.isConnected && visible(el));
  const list = () => cur.steps.filter((st) => targets(st).length);

  function place() {
    if (!els) return;
    const steps = list(), st = steps[i]; if (!st) return end();
    const rs = targets(st).map((e) => e.getBoundingClientRect());
    const vw = innerWidth, vh = innerHeight;
    const L = Math.min(...rs.map((x) => x.left)), T = Math.min(...rs.map((x) => x.top)), R = Math.max(...rs.map((x) => x.right)), B = Math.max(...rs.map((x) => x.bottom));
    // same padding on opposite sides, so the frame stays centred on what it shows even at the screen's edge
    const px = Math.max(0, Math.min(6, L - 2, vw - 2 - R)), py = Math.max(0, Math.min(6, T - 2, vh - 2 - B));
    const r = { l: L - px, t: T - py, r: R + px, b: B + py };
    Object.assign(els.hole.style, { left: r.l + "px", top: r.t + "px", width: r.r - r.l + "px", height: r.b - r.t + "px" });

    const tip = els.tip, w = tip.offsetWidth, h = tip.offsetHeight, cx = (r.l + r.r) / 2;
    let side = "below", top = r.b + 12, left = Math.max(10, Math.min(vw - w - 10, cx - w / 2));
    if (top + h > vh - 8) { side = "above"; top = r.t - 12 - h; }
    if (top < 8) {
      // a big target: sit beside it, else inside its top
      top = Math.max(10, Math.min(vh - h - 10, r.t + 70));
      if (r.l - w - 14 >= 8) { side = "left"; left = r.l - w - 14; }
      else if (r.r + w + 14 <= vw - 8) { side = "right"; left = r.r + 14; }
      else { side = "inside"; top = Math.min(vh - h - 16, r.t + 56); }
    }
    tip.dataset.side = side;
    tip.style.left = left + "px"; tip.style.top = top + "px";
    tip.style.setProperty("--ax", Math.max(18, Math.min(w - 18, cx - left)) + "px");
  }

  function paint() {
    const steps = list(), st = steps[i], last = i === steps.length - 1;
    const dots = steps.length > 1 ? steps.map((_, n) => `<i class="${n === i ? "on" : ""}"></i>`).join("") : "";
    els.tip.innerHTML = `<b class="tt">${st.t}</b><p>${st.d}</p>
      <div class="tf"><span class="dots" aria-label="Step ${i + 1} of ${steps.length}">${dots}</span>
        ${last ? "" : `<button type="button" class="skip" data-t="skip">Skip</button>`}<button type="button" class="go" data-t="next">${cur.solo ? "Got it" : last ? "Start" : "Next"}</button></div>`;
    place();
    els.tip.querySelector(".go").focus({ preventScroll: true });
  }

  function go(d) {
    const n = list().length;
    if (i + d >= n) return end();
    i = Math.max(0, i + d); paint();
  }

  function end() {
    store.mark(cur.key);
    if (!els) return;
    const e = els; els = null;
    e.root.classList.add("out");
    setTimeout(() => e.root.remove(), 220);
    removeEventListener("resize", place); removeEventListener("scroll", place, true); removeEventListener("keydown", keys, true);
    document.removeEventListener("click", outside, true);
    KA.story && KA.story.refresh && KA.story.refresh();
  }

  function keys(e) {
    if (!els) return;
    const k = e.key;
    if (k === "ArrowRight" || k === "Enter") go(1);
    else if (k === "ArrowLeft") go(-1);
    else if (k === "Escape") end();
    else if (k !== "Tab") return;
    if (k === "Tab") { e.preventDefault(); const b = [...els.tip.querySelectorAll("button")]; const at = b.indexOf(document.activeElement); b[(at + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); }
    e.preventDefault(); e.stopImmediatePropagation();
  }
  /* A single tip doesn't block the page: clicking its target (or anywhere) closes it */
  function outside(e) { if (els && !e.target.closest(".tour-tip")) end(); }

  function start(steps, opt = {}) {
    if (els) return;
    i = 0; cur = { steps, key: opt.key, solo: !!opt.solo };
    if (!list().length) return;
    const root = document.createElement("div");
    root.className = "tour" + (cur.solo ? " solo" : "");
    root.innerHTML = `<div class="tour-catch"></div><div class="tour-hole"></div><div class="tour-tip" role="dialog" aria-label="Tip" aria-live="polite"></div>`;
    document.body.appendChild(root);
    els = { root, hole: root.querySelector(".tour-hole"), tip: root.querySelector(".tour-tip") };
    els.tip.addEventListener("click", (e) => { const b = e.target.closest("[data-t]"); if (b) b.dataset.t === "skip" ? end() : go(1); });
    addEventListener("resize", place); addEventListener("scroll", place, true); addEventListener("keydown", keys, true);
    if (cur.solo) setTimeout(() => document.addEventListener("click", outside, true), 0);
    paint();
  }

  KA.tour = {
    start: () => start(INTRO, { key: "ka_toured" }),
    /* Point at one element once, e.g. Give feedback when the story ends */
    point(el, t, d, key) {
      if (store.seen(key) && !force) return;
      el.scrollIntoView({ block: "nearest" });
      setTimeout(() => start([{ at: el, t, d }], { key, solo: true }), 350);
    },
    end, active: () => !!els,
  };
  const boot = () => { if (force || !store.seen("ka_toured")) setTimeout(KA.tour.start, 900); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();

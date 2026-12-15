/* ------------------------------------------------------------------
   Motion helpers: staggered page entrance, number count-ups, smooth
   re-ordering (FLIP) and small "bump" feedback. All of it is skipped
   when the visitor's system asks for reduced motion.
   ------------------------------------------------------------------ */
window.KA = window.KA || {};

(function () {
  const reduce = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const M = (KA.motion = {});

  /* Stagger the blocks of a freshly opened moment. */
  M.enter = (el) => {
    if (!el || reduce()) return;
    [...el.children].forEach((c, i) => c.style.setProperty("--i", Math.min(i, 8)));
    el.querySelectorAll(".msgs").forEach((list) => [...list.children].forEach((c, j) => c.style.setProperty("--j", Math.min(j, 6))));
    el.querySelectorAll(".panel, .steps > *, .arch .col").forEach((c, j) => c.style.setProperty("--j", Math.min(j, 10)));
    el.querySelectorAll(".bars").forEach((b) => b.querySelectorAll(".bar").forEach((c, j) => c.style.setProperty("--j", j)));
    el.querySelectorAll("table.data").forEach((t) => t.querySelectorAll(".mini-bar").forEach((c, j) => c.style.setProperty("--j", Math.min(j, 8))));
    el.classList.add("enter");
    M.countUp(el);
  };

  /* Count numbers up from zero: KQ badges and [data-count] figures. */
  M.countUp = (root) => {
    if (!root || reduce()) return;
    root.querySelectorAll(".kq, [data-count]").forEach((node, idx) => {
      const m = node.textContent.trim().match(/^([^\d]*)(\d+(?:\.\d+)?)(.*)$/);
      if (!m) return;
      const [, pre, num, post] = m, target = parseFloat(num), dec = (num.split(".")[1] || "").length;
      const dur = 700, delay = 250 + Math.min(idx, 10) * 40;
      node.textContent = pre + (0).toFixed(dec) + post;
      node.classList.add("counting");
      setTimeout(() => {
        const t0 = performance.now();
        const step = (t) => {
          const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
          node.textContent = pre + (target * e).toFixed(dec) + post;
          if (k < 1) requestAnimationFrame(step);
          else { node.textContent = pre + num + post; node.classList.remove("counting"); }
        };
        requestAnimationFrame(step);
      }, delay);
    });
  };

  /* FLIP: remember positions, re-render, then glide items to their new place. */
  M.snap = (sel) => {
    const map = new Map();
    document.querySelectorAll(sel).forEach((n) => map.set(n.dataset.id, n.getBoundingClientRect()));
    return map;
  };
  M.flip = (before, sel) => {
    if (reduce()) return;
    document.querySelectorAll(sel).forEach((n) => {
      const a = before.get(n.dataset.id);
      if (!a) return;
      const b = n.getBoundingClientRect(), dy = a.top - b.top;
      if (!dy) return;
      n.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" });
      if (Math.abs(dy) > 2) n.animate([{ boxShadow: "0 8px 24px rgba(90,63,209,.25)" }, { boxShadow: "0 0 0 rgba(0,0,0,0)" }], { duration: 600 });
    });
  };

  /* Re-trigger a little "pop" on an element (counters, badges). */
  M.bump = (node) => {
    if (!node || reduce()) return;
    node.classList.remove("bump"); void node.offsetWidth; node.classList.add("bump");
  };

  /* Stagger the children of a block that just appeared (e.g. Salesforce record). */
  M.reveal = (node) => {
    if (!node || reduce()) return;
    node.querySelectorAll(":scope > * > *").forEach((c, j) => c.style.setProperty("--j", Math.min(j, 10)));
    node.classList.add("reveal");
  };

  /* Quick cross-fade of the simulated apps when switching tool sets. */
  M.swap = () => {
    if (reduce()) return;
    const s = document.getElementById("stage");
    s.classList.remove("swap"); void s.offsetWidth; s.classList.add("swap");
  };
})();

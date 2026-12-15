/* ------------------------------------------------------------------
   Icons. The Knomee design system uses hand-drawn inline SVG icons
   and no emoji. Glyphs marked "DS" are copied from the design system's
   icon set. Glyphs marked "addition" are new and drawn the way the
   system asks (1.6 stroke, round caps, square viewBox): check them
   with the design team before they go anywhere near the product.
   Every icon uses currentColor, so it takes the colour of its text.
   ------------------------------------------------------------------ */
window.KA = window.KA || {};

(function () {
  const S = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  const G = {
    /* DS */
    house: ["0 0 24 24", `<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11 12 4l9 7"/><path d="M5.5 9.2V19h13V9.2"/><path d="M10 19v-3.4a2 2 0 0 1 4 0V19"/></g>`],
    chart: ["0 0 18 18", `<path d="M2 15.5h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><rect x="3" y="9" width="2.6" height="5" rx=".6" fill="currentColor"/><rect x="7.7" y="5.5" width="2.6" height="8.5" rx=".6" fill="currentColor"/><rect x="12.4" y="2.5" width="2.6" height="11.5" rx=".6" fill="currentColor"/>`],
    bolt: ["0 0 18 18", `<path d="M9.8 1.5 3.5 10h4.2l-1.5 6.5L14 7.5H9.3l.5-6z" fill="currentColor"/>`],
    target: ["0 0 16 16", `<g fill="none"><circle cx="8" cy="8" r="7" stroke="currentColor" stroke-width="1.6"/><circle cx="8" cy="8" r="3.4" stroke="currentColor" stroke-width="1.6"/><circle cx="8" cy="8" r="1.1" fill="currentColor"/></g>`],
    info: ["0 0 12 12", `<g fill="none"><circle cx="6" cy="6" r="5.2" stroke="currentColor" stroke-width="1"/><path d="M6 5.2v3" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/><circle cx="6" cy="3.6" r=".7" fill="currentColor"/></g>`],
    plus: ["0 0 16 16", `<path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/>`],
    megaphone: ["0 0 16 16", `<path d="M2 6.5v3l2 .5v2.5l2 .3V10l7 2.5v-9L6 6H4a2 2 0 0 0-2 .5z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" fill="none"/>`],
    lock: ["0 0 24 24", `<g fill="none"><rect x="5" y="11" width="14" height="9" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></g>`],
    warn: ["0 0 24 24", `<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" fill="#f59e0b"/><line x1="12" y1="9" x2="12" y2="13" stroke="#fff" stroke-width="2" stroke-linecap="round"/><line x1="12" y1="17" x2="12.01" y2="17" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`],
    check: ["0 0 24 24", `<polyline points="20 6 9 17 4 12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`],
    close: ["0 0 24 24", `<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></g>`],
    clock: ["0 0 16 16", `<g fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="6.2"/><path d="M8 4.6V8l2.6 1.6" stroke-linecap="round" stroke-linejoin="round"/></g>`],
    arrowRight: ["0 0 16 16", `<path d="M3 8h9.2M8.6 4.4 12.2 8l-3.6 3.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`],
    chevronUp: ["0 0 14 14", `<path d="M3 8.5 7 4.5l4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`],
    chevronDown: ["0 0 14 14", `<path d="M3 5.5 7 9.5l4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`],
    dots: ["0 0 18 18", `<g fill="currentColor"><circle cx="4" cy="9" r="1.4"/><circle cx="9" cy="9" r="1.4"/><circle cx="14" cy="9" r="1.4"/></g>`],

    /* additions */
    sun: ["0 0 20 20", `<g ${S}><circle cx="10" cy="10" r="3.6"/><path d="M10 1.8v2M10 16.2v2M1.8 10h2M16.2 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M4.2 15.8l1.4-1.4M14.4 5.6l1.4-1.4"/></g>`],
    calendar: ["0 0 20 20", `<g ${S}><rect x="2.8" y="4" width="14.4" height="13" rx="2.4"/><path d="M2.8 8.2h14.4M6.6 2.4v3.2M13.4 2.4v3.2"/></g>`],
    mail: ["0 0 20 20", `<g ${S}><rect x="2.4" y="4.4" width="15.2" height="11.2" rx="2.2"/><path d="m3 5.6 7 5.2 7-5.2"/></g>`],
    chat: ["0 0 20 20", `<path ${S} d="M5.2 15.2 2.6 17.4V5.6a2.2 2.2 0 0 1 2.2-2.2h10.4a2.2 2.2 0 0 1 2.2 2.2V13a2.2 2.2 0 0 1-2.2 2.2z"/>`],
    comment: ["0 0 20 20", `<g ${S}><path d="M5.2 15.2 2.6 17.4V5.6a2.2 2.2 0 0 1 2.2-2.2h10.4a2.2 2.2 0 0 1 2.2 2.2V13a2.2 2.2 0 0 1-2.2 2.2z"/><path d="M10 6.6v5M7.5 9.1h5"/></g>`],
    list: ["0 0 20 20", `<g ${S}><path d="M7.4 5.6h9.6M7.4 10h9.6M7.4 14.4h9.6"/></g><g fill="currentColor"><circle cx="3.6" cy="5.6" r="1.1"/><circle cx="3.6" cy="10" r="1.1"/><circle cx="3.6" cy="14.4" r="1.1"/></g>`],
    sliders: ["0 0 20 20", `<g ${S}><path d="M3 6h8M15.4 6H17M3 14h1.6M9 14h8"/><circle cx="13.2" cy="6" r="2.1"/><circle cx="6.8" cy="14" r="2.1"/></g>`],
    star: ["0 0 20 20", `<path ${S} d="m10 2.6 2.3 4.7 5.1.7-3.7 3.6.9 5.1L10 14.3l-4.6 2.4.9-5.1L2.6 8l5.1-.7z"/>`],
    bell: ["0 0 20 20", `<g ${S}><path d="M5.2 13.6V9a4.8 4.8 0 0 1 9.6 0v4.6l1.4 1.6H3.8z"/><path d="M8.2 17.4a1.9 1.9 0 0 0 3.6 0"/></g>`],
    user: ["0 0 20 20", `<g ${S}><circle cx="10" cy="7" r="3.4"/><path d="M3.6 17.2a6.4 6.4 0 0 1 12.8 0"/></g>`],

    /* The knomee mark, from the brand logo files */
    kmark: ["0 0 23 23", `<g fill="currentColor"><path d="M13.0751 15.7081C13.0445 15.7081 13.0087 15.7081 12.978 15.7029C8.75303 15.2205 7.35668 13.5034 6.90145 12.5283C6.23139 11.086 6.5792 9.59725 7.79145 8.72582C8.8963 7.93211 10.3386 7.99433 11.2185 8.8762C11.5612 9.21862 11.5663 9.78407 11.2287 10.1316C10.891 10.4791 10.3337 10.4843 9.99084 10.1419C9.67372 9.8255 9.15198 9.91887 8.80419 10.1731C8.56384 10.3443 8.05744 10.8474 8.48707 11.7708C8.71722 12.2636 9.57149 13.4101 12.6353 13.8665C14.2363 11.1742 13.9038 9.77885 13.6787 9.28606C13.4895 8.88141 13.2286 8.62723 12.9013 8.5235C12.5944 8.43013 12.2312 8.47677 11.9345 8.65316C11.5202 8.90213 10.9832 8.76211 10.7377 8.34189C10.4921 7.92175 10.6303 7.37705 11.0446 7.12806C11.7658 6.69231 12.6353 6.58338 13.4127 6.82719C13.9753 7.00356 14.7529 7.4393 15.2592 8.52864C15.7145 9.50909 16.1339 11.6878 13.8118 15.3034C13.648 15.5577 13.3718 15.7081 13.0803 15.7081H13.0751Z"/><path d="M14.4625 22.5287C14.038 22.5287 13.6441 22.2486 13.5111 21.8128C13.3525 21.2786 13.6491 20.7131 14.1709 20.5523C17.4803 19.5252 19.9713 16.7551 20.6669 13.321C21.1733 10.8154 20.6873 8.26322 19.3012 6.13121C17.915 3.99918 15.7924 2.54152 13.3218 2.02277C12.7848 1.90864 12.437 1.37435 12.5495 0.829662C12.6621 0.284979 13.1838 -0.0677675 13.7259 0.0463562C16.7131 0.668848 19.2858 2.43776 20.9635 5.02111C22.6412 7.60446 23.2295 10.6962 22.6156 13.7308C21.7717 17.8911 18.759 21.2474 14.754 22.4872C14.6569 22.5183 14.5596 22.5339 14.4625 22.5339V22.5287Z"/><path d="M9.32621 22.77C9.25972 22.77 9.19323 22.7648 9.12674 22.7492C6.13961 22.1267 3.5668 20.363 1.8891 17.7744C0.211402 15.1912 -0.376815 12.0994 0.236976 9.06475C1.1679 4.45833 4.71255 0.904949 9.26486 0.0178968C9.80699 -0.0858517 10.3287 0.272078 10.4311 0.816755C10.5333 1.36663 10.1804 1.89574 9.64333 1.9995C5.88386 2.73611 2.95812 5.66702 2.18577 9.47461C1.67939 11.9802 2.1653 14.5324 3.55146 16.6644C4.9376 18.7965 7.0603 20.2541 9.53075 20.7728C10.0679 20.8869 10.4158 21.4213 10.3032 21.9659C10.206 22.4432 9.79165 22.77 9.33135 22.77H9.32621Z"/><path d="M4.65135 10.7832C4.57975 10.7832 4.50813 10.7728 4.43653 10.7573C3.91991 10.6379 3.59768 10.1141 3.72043 9.59013C4.19613 7.49956 5.44417 5.72546 7.23951 4.58941C9.02973 3.45337 11.1524 3.09543 13.2138 3.57786C16.0372 4.24186 18.2775 6.4102 19.055 9.24771C19.1982 9.76652 18.9016 10.3007 18.39 10.446C17.8786 10.5913 17.3518 10.2852 17.2085 9.77166C16.6203 7.62406 14.9222 5.97964 12.779 5.47646C11.219 5.10816 9.61282 5.38309 8.25231 6.24421C6.89681 7.10533 5.95055 8.44887 5.58739 10.0311C5.48508 10.4824 5.09124 10.7832 4.65135 10.7832Z"/><path d="M11.4211 19.4239C10.8329 19.4239 10.2344 19.3566 9.64113 19.2164C6.51076 18.485 4.14766 15.9328 3.6157 12.7217C3.52875 12.1926 3.88169 11.6895 4.4034 11.6012C4.92513 11.5131 5.42128 11.871 5.50823 12.4001C5.91231 14.8331 7.70254 16.7628 10.0708 17.3178C13.2932 18.0701 16.5155 16.0261 17.2624 12.7633C17.3799 12.2393 17.8966 11.9125 18.4132 12.037C18.9298 12.1563 19.252 12.6803 19.1293 13.2041C18.2853 16.908 15.022 19.4239 11.4211 19.4239Z"/></g>`],
  };

  /* KA.icon("sun") or KA.icon("sun", { size: 16, cls: "x", label: "Morning" }) */
  KA.icon = (name, o) => {
    const g = G[name];
    if (!g) return "";
    o = o || {};
    const size = o.size || 16;
    const a11y = o.label ? `role="img" aria-label="${o.label}"` : `aria-hidden="true"`;
    return `<svg class="i${o.cls ? " " + o.cls : ""}" viewBox="${g[0]}" width="${size}" height="${size}" ${a11y} focusable="false">${g[1]}</svg>`;
  };
  KA.icon.names = Object.keys(G);
})();

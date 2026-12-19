// Case study: click-to-load Figma prototype, sections that settle in on scroll, and device screens that open larger.
(() => {
  const frame = document.querySelector(".proto-frame");
  const btn = frame && frame.querySelector(".proto-load");
  if (btn) btn.addEventListener("click", () => {
    const iframe = document.createElement("iframe");
    iframe.src = frame.dataset.embed;
    iframe.title = "Interactive Figma prototype of the Bubble Keyboard";
    iframe.allowFullscreen = true;
    iframe.setAttribute("allow", "fullscreen");
    frame.replaceChildren(iframe);
    iframe.focus();
  });

  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    items.forEach(el => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), {rootMargin: "0px 0px -10% 0px"});
  items.forEach(el => io.observe(el));
})();

// Coded device screens (phones, watches) open larger: click or tap one, then step through the rest
// with the arrow keys or the buttons. Keyboard users get a "view screens larger" button that shows on focus.
(() => {
  const mocks = [...document.querySelectorAll(".phone, .ll-screen, .watch")];
  if (!mocks.length || !window.HTMLDialogElement) return;
  const dlg = document.createElement("dialog");
  dlg.className = "zoom";
  dlg.setAttribute("aria-label", "Screen, enlarged");
  dlg.innerHTML =
    '<div class="zoom-bar">' +
    '<button type="button" class="zoom-prev" aria-label="Previous screen">PREV</button>' +
    '<span class="zoom-count" aria-live="polite"></span>' +
    '<button type="button" class="zoom-next" aria-label="Next screen">NEXT</button>' +
    '<button type="button" class="zoom-x">CLOSE</button></div><div class="zoom-stage"></div>';
  document.body.appendChild(dlg);
  const stage = dlg.querySelector(".zoom-stage"), count = dlg.querySelector(".zoom-count");
  let at = 0, opener = null;
  function show(i) {
    at = (i + mocks.length) % mocks.length;
    const el = mocks[at], r = el.getBoundingClientRect();
    const copy = el.cloneNode(true);
    copy.querySelectorAll(".zoom-badge").forEach(b => b.remove());
    copy.classList.remove("can-zoom");
    copy.classList.add("zoomed");
    copy.style.zoom = Math.max(1, Math.min((innerHeight - 120) / r.height, (innerWidth - 32) / r.width, 3.2)).toFixed(3);
    stage.replaceChildren(copy);
    count.textContent = (at + 1) + " / " + mocks.length;
  }
  function open(i, from) { opener = from || null; show(i); if (!dlg.open) dlg.showModal(); }
  mocks.forEach((el, i) => {
    el.classList.add("can-zoom");
    const badge = document.createElement("span");
    badge.className = "zoom-badge"; badge.setAttribute("aria-hidden", "true"); badge.textContent = "+";
    el.appendChild(badge);
    el.addEventListener("click", () => open(i, null));
  });
  dlg.querySelector(".zoom-prev").addEventListener("click", () => show(at - 1));
  dlg.querySelector(".zoom-next").addEventListener("click", () => show(at + 1));
  dlg.addEventListener("click", e => { if (e.target === dlg || e.target.closest(".zoom-x")) dlg.close(); });
  dlg.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") show(at + 1);
    if (e.key === "ArrowLeft") show(at - 1);
  });
  dlg.addEventListener("close", () => { stage.replaceChildren(); if (opener) opener.focus(); });
  // one keyboard entry point, shown on focus like the skip link
  const kb = document.createElement("button");
  kb.type = "button"; kb.className = "zoom-kb"; kb.textContent = "VIEW SCREENS LARGER";
  kb.addEventListener("click", () => open(0, kb));
  let first = mocks[0].closest("figure, .phones, .ll-gallery, .screens") || mocks[0];
  for (let img = first.closest('[role="img"]'); img; img = img.parentElement && img.parentElement.closest('[role="img"]')) first = img;
  first.parentNode.insertBefore(kb, first);
})();

// Page nav: mark the section in view, and keep its link visible in the row.
(() => {
  const links = [...document.querySelectorAll(".case-toc a")];
  if (!links.length) return;
  const secs = links.map(a => document.getElementById(a.getAttribute("href").slice(1)));
  const row = document.querySelector(".case-toc ol");
  let cur = -1, t = 0;
  const set = i => {
    if (i === cur) return; cur = i;
    links.forEach((a, k) => k === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
    if (i >= 0) row.scrollTo({left: links[i].offsetLeft - row.offsetLeft - 40, behavior: "auto"});
  };
  const pick = () => { let best = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= innerHeight * 0.4) best = i; }); set(best); };
  addEventListener("scroll", () => { if (t) return; t = setTimeout(() => { t = 0; pick(); }, 80); }, {passive: true});
  pick();
})();

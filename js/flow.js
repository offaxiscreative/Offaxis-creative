// Flow player: runs a short sequence of real prototype frames inside a device frame.
// The first frame is an <img class="f">; the rest are <span class="f"> tiles of one sprite. Each takes optional data-fx (how it arrives: fade | push | pop | up | cut),
// data-hold (ms to stay), data-cap (caption) and data-tap ("x,y" in % of the screen, the tap that leaves it).
// It plays while on screen, pauses when scrolled away, and steps by tap, dots or the button.
// With reduced motion (or motion paused from the footer) nothing autoplays and steps change instantly.
(() => {
  const flows = [...document.querySelectorAll("[data-flow]")];
  if (!flows.length) return;

  /* 0ms tap ring shows · 200ms next frame starts · push/sheet 400ms · fade 240ms */
  const TIMING = { tap: 420, tapLead: 200, move: 400, fade: 240, hold: 1500, endHold: 2600 };
  const EASE_OUT = "cubic-bezier(0.32, 0.72, 0, 1)";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => reduce.matches || !!(window.OA && OA.motionOff);
  const pad = n => (n < 10 ? "0" : "") + n;

  flows.forEach(root => {
    const scr = root.querySelector(".scr");
    const frames = scr ? [...scr.querySelectorAll(".f")] : [];
    if (frames.length < 2) return;
    const cap = root.querySelector(".flow-cap");
    const last = frames.length - 1;
    let at = 0, timer = 0, playing = false, userPaused = false, visible = false, token = 0;

    const tap = document.createElement("span");
    tap.className = "flow-tap";
    tap.setAttribute("aria-hidden", "true");
    scr.appendChild(tap);

    const ctl = document.createElement("div");
    ctl.className = "flow-ctl";
    const play = document.createElement("button");
    play.type = "button";
    play.className = "flow-play";
    const dots = document.createElement("div");
    dots.className = "flow-dots";
    dots.setAttribute("role", "group");
    dots.setAttribute("aria-label", "Steps in this flow");
    const dotEls = frames.map((f, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "flow-dot";
      b.setAttribute("aria-label", "Step " + (i + 1) + " of " + frames.length + (f.dataset.cap ? ": " + f.dataset.cap : ""));
      b.addEventListener("click", () => { pause(true); loadSprite(); go(i); });
      dots.appendChild(b);
      return b;
    });
    ctl.append(play, dots);
    root.appendChild(ctl);

    function mark() {
      dotEls.forEach((d, i) => {
        d.classList.toggle("on", i === at);
        if (i === at) d.setAttribute("aria-current", "step"); else d.removeAttribute("aria-current");
      });
      if (cap) cap.textContent = pad(at + 1) + " / " + pad(frames.length) + (frames[at].dataset.cap ? " · " + frames[at].dataset.cap : "");
      const text = still() ? "NEXT" : playing ? "PAUSE" : at === last ? "REPLAY" : "PLAY";
      play.textContent = text;
      play.setAttribute("aria-label", text === "NEXT" ? "Next step" : text === "PAUSE" ? "Pause this flow" : text === "REPLAY" ? "Replay this flow" : "Play this flow");
    }

    function settle(to) {
      frames.forEach(f => { f.classList.toggle("on", f === to); f.classList.remove("top"); f.setAttribute("aria-hidden", f === to ? "false" : "true"); });
    }

    function go(i) {
      i = (i + frames.length) % frames.length;
      if (i === at) return;
      const my = ++token;
      const from = frames[at], to = frames[i];
      scr.getAnimations({ subtree: true }).forEach(a => a.cancel());
      const back = i < at;
      const fx = still() || !to.animate ? "cut" : back ? (i === 0 ? "fade" : "pop") : (to.dataset.fx || "fade");
      settle(from);
      to.classList.add("on");
      at = i;
      mark();
      if (fx === "cut") return settle(to);
      const done = () => { if (my === token) settle(to); };
      const move = { duration: TIMING.move, easing: EASE_OUT };
      let lead;
      if (fx === "push") {
        to.classList.add("top");
        lead = to.animate([{ transform: "translateX(100%)" }, { transform: "none" }], move);
        from.animate([{ transform: "none", filter: "brightness(1)" }, { transform: "translateX(-28%)", filter: "brightness(.72)" }], move);
      } else if (fx === "pop") {
        from.classList.add("top");
        lead = from.animate([{ transform: "none" }, { transform: "translateX(100%)" }], move);
        to.animate([{ transform: "translateX(-28%)", filter: "brightness(.72)" }, { transform: "none", filter: "brightness(1)" }], move);
      } else if (fx === "up") {
        to.classList.add("top");
        lead = to.animate([{ transform: "translateY(100%)" }, { transform: "none" }], move);
      } else {
        to.classList.add("top");
        lead = to.animate([{ opacity: 0 }, { opacity: 1 }], { duration: +to.dataset.dur || TIMING.fade, easing: "ease" });
      }
      lead.onfinish = done;
    }

    function showTap(spot) {
      const [x, y] = spot.split(",").map(Number);
      tap.style.left = x + "%";
      tap.style.top = y + "%";
      tap.animate([
        { opacity: 0, transform: "translate(-50%,-50%) scale(1.5)" },
        { opacity: 1, transform: "translate(-50%,-50%) scale(1)", offset: 0.45 },
        { opacity: 0, transform: "translate(-50%,-50%) scale(.86)" }
      ], { duration: TIMING.tap, easing: "ease-out" });
    }

    // Frames after the first live in one sprite. It is fetched when the player gets near the viewport.
    let sprite = null;
    function loadSprite() {
      if (sprite || !scr.dataset.sprite) return;
      const im = new Image();
      sprite = new Promise(r => { im.onload = im.onerror = r; });
      const url = new URL(scr.dataset.sprite, document.baseURI).href;   // absolute, so the stylesheet can't re-base it
      im.src = url;
      scr.style.setProperty("--sprite", 'url("' + url + '")');
    }
    function ready(el) {
      if (el.tagName !== "IMG") { loadSprite(); return sprite || Promise.resolve(); }
      return el.complete && el.naturalWidth ? Promise.resolve() : new Promise(r => { el.addEventListener("load", r, { once: true }); el.addEventListener("error", r, { once: true }); });
    }

    function queue() {
      clearTimeout(timer);
      if (!playing) return;
      const here = frames[at];
      timer = setTimeout(() => {
        if (!playing) return;
        if (still()) return pause(false);
        const next = at === last ? 0 : at + 1;
        ready(frames[next]).then(() => {
          if (!playing) return;
          const spot = at !== last && here.dataset.tap;
          if (spot) showTap(spot);
          timer = setTimeout(() => { if (playing) { go(next); queue(); } }, spot ? TIMING.tapLead : 0);
        });
      }, +here.dataset.hold || (at === last ? TIMING.endHold : TIMING.hold));
    }

    function start() { if (still() || playing) return; playing = true; mark(); queue(); }
    function pause(byUser) { if (byUser) userPaused = true; playing = false; clearTimeout(timer); mark(); }

    play.addEventListener("click", () => {
      if (still()) return go(at + 1);
      if (playing) return pause(true);
      userPaused = false;
      if (at === last) go(0);
      start();
    });
    scr.addEventListener("click", () => { pause(true); loadSprite(); go(at + 1); });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(entries => entries.forEach(e => {
        visible = e.isIntersecting;
        if (visible && !userPaused) start(); else if (!visible && playing) pause(false);
      }), { threshold: 0.55 }).observe(scr);      new IntersectionObserver((entries, io) => entries.forEach(e => {
        if (e.isIntersecting) { loadSprite(); io.disconnect(); }
      }), { rootMargin: "900px 0px" }).observe(scr);
    } else loadSprite();
    reduce.addEventListener && reduce.addEventListener("change", () => { if (still()) pause(false); else mark(); });
    document.addEventListener("visibilitychange", () => { if (document.hidden) pause(false); else if (visible && !userPaused) start(); });
    mark();
  });
})();

/* =========================================================
   KSP — Portfolio interactions
   ========================================================= */

(function () {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Theme ----------
     A switch at the end of the nav: on is dark. The swap runs as a view
     transition: one crossfade of a snapshot, done by the compositor, with
     the knob as its own layer sliding across. Easing the colour of every
     element instead (the theme-switching class, kept as the fallback) is a
     page-wide repaint each frame, and it stuttered. */
  const themeToggle = document.getElementById("themeToggle");
  const root = document.documentElement;

  let switchTimer = null;
  const SWITCH_MS = 500;

  const applyTheme = (name, animate) => {
    const eased = Boolean(animate) && !reduced;

    if (eased) {
      root.classList.add("theme-switching");
      clearTimeout(switchTimer);
      switchTimer = setTimeout(() => {
        root.classList.remove("theme-switching");
      }, SWITCH_MS);
    }

    root.dataset.theme = name;
    if (themeToggle) themeToggle.setAttribute("aria-checked", String(name === "dark"));
    document.dispatchEvent(new CustomEvent("themechange", {
      detail: { animate: eased, duration: SWITCH_MS }
    }));
  };

  // The inline head script already picked the starting theme; sync the switch.
  applyTheme(root.dataset.theme === "dark" ? "dark" : "light", false);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.dataset.theme === "light" ? "dark" : "light";
      if (!reduced && document.startViewTransition) {
        const swap = document.startViewTransition(() => applyTheme(next, false));
        // A swap is skipped when another one starts or the tab is hidden; the
        // theme still changes, so the rejection is expected and not an error.
        swap.ready.catch(() => {});
      } else {
        applyTheme(next, true);
      }
      try {
        localStorage.setItem("theme", next);
      } catch (e) {
        /* private mode: the choice just won't survive a reload */
      }
    });
  }


  /* ---------- Sticky nav state ----------
     Scrolling down hides the nav so the page gets the whole screen;
     scrolling back up brings it in again. It always shows at the top of
     the page, while the phone menu is open, and while focus is inside it. */
  const nav = document.getElementById("nav");
  let lastY = window.scrollY;
  const setStuck = () => {
    if (!nav) return;
    const y = window.scrollY;
    nav.classList.toggle("is-stuck", y > 24);
    // A few pixels of give, so a trackpad's jitter doesn't flicker it.
    if (Math.abs(y - lastY) < 6) return;
    const down = y > lastY;
    lastY = y;
    const keep = y < 120 || nav.classList.contains("is-open") || nav.contains(document.activeElement);
    nav.classList.toggle("is-hidden", down && !keep);
  };
  setStuck();
  window.addEventListener("scroll", setStuck, { passive: true });
  if (nav) nav.addEventListener("focusin", () => nav.classList.remove("is-hidden"));

  /* ---------- Mobile menu ---------- */
  const toggle = document.getElementById("navToggle");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });

    nav.querySelectorAll(".nav-links a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Rotating headline word ---------- */
  const wordList = document.getElementById("heroWords");

  if (wordList) {
    const items = [...wordList.querySelectorAll(".hero-word-item")];
    const HOLD = 2400; // dwell between words
    const ROLL = 1200; // must match the transition on .hero-word-item

    if (items.length > 1) {
      let index = 0;
      let timer;

      const advance = () => {
        const current = items[index];
        index = (index + 1) % items.length;
        const next = items[index];

        current.classList.remove("is-active");
        current.classList.add("is-leaving");
        next.classList.add("is-active");

        // Once it has rolled out of view, drop it back below the window with
        // the transition suppressed for a frame, ready for its next turn.
        setTimeout(() => {
          current.classList.add("no-anim");
          current.classList.remove("is-leaving");
          void current.offsetHeight; // flush the reflow before re-enabling
          current.classList.remove("no-anim");
        }, ROLL + 60);
      };

      const start = () => {
        clearInterval(timer);
        timer = setInterval(advance, HOLD);
      };
      const stop = () => clearInterval(timer);

      start();

      // Don't animate offscreen or in a hidden tab.
      document.addEventListener("visibilitychange", () => {
        document.hidden ? stop() : start();
      });

      if ("IntersectionObserver" in window) {
        new IntersectionObserver(
          (entries) => entries.forEach((e) => (e.isIntersecting ? start() : stop())),
          { threshold: 0 }
        ).observe(wordList);
      }
    }
  }

  /* ---------- Scroll reveal ---------- */
  const revealables = document.querySelectorAll(".reveal");

  if (reduced || !("IntersectionObserver" in window)) {
    revealables.forEach((el) => el.classList.add("in"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        });
      },
      // Any overlap at all, not a share of the element: a block taller than several
      // screens (a design-system bento on a phone) can never be 12% visible.
      { threshold: 0, rootMargin: "0px 0px -8% 0px" }
    );

    revealables.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- About scroll ----------
     One clipped copy of the portrait moves through three frames as the
     pinned track scrolls: a small panel, the full arches shot, then the
     left column (.as-slot), where it lands on the static image's spot.
     Each frame is a rect on the stage plus the region of the photo it
     shows; both are blended, and the photo is cover-fitted to the result.

     Smoothness: geometry is measured once (and on resize), so a frame
     only reads scrollY. Progress then eases toward the scroll position
     instead of jumping to it, which hides the steps of a mouse wheel.

     One way only: it plays on the way down. Once it has finished, or the
     moment you scroll back up, the section switches to "done": the pin is
     released and the finished frame sits in the normal flow, so scrolling
     up just scrolls. It re-arms out of sight, once no more than the empty
     top of the section shows again, ready to play on the next pass down. */
  const aboutTrack = document.getElementById("aboutScroll");
  if (aboutTrack && !reduced) {
    const section = aboutTrack.closest(".about-scroll");
    const stage = aboutTrack.querySelector(".as-stage");
    const panel = stage.querySelector(".as-panel");
    const photo = panel.querySelector("img");
    const name = panel.querySelector(".as-name");
    const shade = panel.querySelector(".as-shade");
    const slot = stage.querySelector(".as-slot");
    const ghost = stage.querySelector(".as-ghost");
    const grid = stage.querySelector(".as-grid");
    const items = [...stage.querySelectorAll(".as-item")];
    const nav = document.getElementById("nav");
    const wide = window.matchMedia("(min-width: 861px)");
    const PW = 1200, PH = 1600;
    // Regions of the photo, as fractions of the frame.
    const ME = { x: 0.22, y: 0.42, w: 0.64, h: 0.58 };
    const ARCHES = { x: 0, y: 0.2, w: 1, h: 0.8 };
    // Seconds for the eased progress to close most of the gap to the scroll.
    const LAG = 0.11;
    // Idle time after the last scroll before a finished scene unpins.
    const SETTLE_MS = 180;

    const clamp = (t) => Math.min(1, Math.max(0, t));
    const seg = (p, a, b) => clamp((p - a) / (b - a));
    const out = (t) => 1 - Math.pow(1 - t, 3);
    const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const lerp = (a, b, t) => a + (b - a) * t;
    const mix = (A, B, t) => ({ x: lerp(A.x, B.x, t), y: lerp(A.y, B.y, t), w: lerp(A.w, B.w, t), h: lerp(A.h, B.h, t) });

    section.classList.add("is-live");

    // ---- Geometry, in stage coordinates (constant while pinned).
    let G = null;
    const measure = () => {
      const vh = window.innerHeight;
      const navH = nav ? nav.offsetHeight : 0;
      stage.style.setProperty("--nav-h", navH + "px");
      const st = stage.getBoundingClientRect();
      const sl = slot.getBoundingClientRect();
      const tr = aboutTrack.getBoundingClientRect();
      const gs = getComputedStyle(grid);
      const gr = grid.getBoundingClientRect();
      const gl = gr.left - st.left + parseFloat(gs.paddingLeft);
      const gw = gr.width - parseFloat(gs.paddingLeft) - parseFloat(gs.paddingRight);
      const h0 = vh * 0.34;
      G = {
        vh,
        w: st.width,
        h: st.height,
        trackTop: tr.top + window.scrollY,
        run: tr.height - vh,
        slotTop: sl.top + window.scrollY,
        end: { x: sl.left - st.left, y: sl.top - st.top, w: sl.width, h: sl.height },
        // The open frame spans the page's content width, like the hero band.
        big: { x: gl, y: navH + 12, w: gw, h: vh - navH - 36 },
        start: { x: st.width / 2 - h0 * 0.4, y: navH + (vh - navH - h0) / 2, w: h0 * 0.8, h: h0 },
      };
      // How far down the stage nothing is drawn, in either state: the
      // top of the settled card, the small panel, or the ghost word.
      const gf = parseFloat(getComputedStyle(ghost).fontSize) || 0;
      G.quiet = Math.max(0, Math.min(G.end.y, G.start.y, (vh + navH) / 2 - gf * 0.5) - 8);
      // The name block at its 100px setting; script scales it from here.
      G.nameW = name.offsetWidth;
      G.nameH = name.offsetHeight;
    };

    // Where the scroll says we should be, 0..1.
    const target = () => {
      const y = window.scrollY;
      if (wide.matches) return G.run > 0 ? clamp((y - G.trackTop) / G.run) : 1;
      return clamp((G.vh - (G.slotTop - y)) / (G.vh * 0.8));
    };

    const paint = (p) => {
      let R, F, rad = 16, g = 0, t = null, b = 1, ni, n1, n2, sh;
      if (wide.matches) {
        const a = inOut(seg(p, 0, 0.36));
        b = inOut(seg(p, 0.5, 0.86));
        R = mix(mix(G.start, G.big, a), G.end, b);
        F = mix(mix(ME, ARCHES, a), ME, b);
        // Hero corners while open, card corners small and settled.
        rad = lerp(lerp(16, 8, a), 16, b);
        g = 1 - seg(p, 0.04, 0.28);
        // The name rises in as the frame opens, then stays with the photo.
        sh = seg(p, 0.12, 0.28);
        ni = out(seg(p, 0.16, 0.28));
        n1 = out(seg(p, 0.2, 0.34));
        n2 = out(seg(p, 0.25, 0.39));
        // However many items, the last one lands exactly at the end of the track.
        const step = 0.2 / Math.max(1, items.length - 1);
        t = (i) => out(seg(p, 0.62 + i * step, 0.8 + i * step));
      } else {
        // No pin: open from 72% to the full slot as it comes into view.
        const k = lerp(0.72, 1, out(p));
        const E = G.end;
        R = { x: E.x + (E.w * (1 - k)) / 2, y: E.y + (E.h * (1 - k)) / 2, w: E.w * k, h: E.h * k };
        F = ME;
        sh = seg(p, 0.2, 0.5);
        ni = out(seg(p, 0.3, 0.6));
        n1 = out(seg(p, 0.35, 0.7));
        n2 = out(seg(p, 0.4, 0.75));
      }

      // Name: about 62% of the open frame's width, 84% of the settled card's,
      // tucked into the bottom-left corner.
      const ns = (R.w * lerp(0.62, 0.84, b)) / G.nameW;
      const pad = R.w * lerp(0.03, 0.065, b);
      name.style.transform = `translate3d(${(R.x + pad).toFixed(2)}px, ${(R.y + R.h - pad - G.nameH * ns).toFixed(2)}px, 0) scale(${ns.toFixed(5)})`;
      shade.style.transform = `translate3d(${R.x.toFixed(2)}px, ${(R.y + R.h * 0.45).toFixed(2)}px, 0) scale(${(R.w / 100).toFixed(4)}, ${((R.h * 0.55) / 100).toFixed(4)})`;

      // Cover-fit region F into rect R.
      const s = Math.max(R.w / (F.w * PW), R.h / (F.h * PH));
      const px = R.x + R.w / 2 - (F.x + F.w / 2) * PW * s;
      // A squarer frame crops top and bottom. Settled, take most of that from
      // the bottom, so the hair keeps its headroom.
      const spare = F.h * PH - R.h / s;
      const py = R.y - (F.y * PH + spare * lerp(0.5, 0.1, b)) * s;
      const f = (n) => n.toFixed(2);
      panel.style.clipPath = `inset(${f(R.y)}px ${f(G.w - R.x - R.w)}px ${f(G.h - R.y - R.h)}px ${f(R.x)}px round ${f(rad)}px)`;
      photo.style.transform = `translate3d(${f(px)}px, ${f(py)}px, 0) scale(${s.toFixed(5)})`;
      stage.style.setProperty("--g", g.toFixed(3));
      stage.style.setProperty("--sh", sh.toFixed(3));
      stage.style.setProperty("--ni", ni.toFixed(3));
      stage.style.setProperty("--n1", n1.toFixed(3));
      stage.style.setProperty("--n2", n2.toFixed(3));
      items.forEach((el, i) => el.style.setProperty("--t", t ? t(i).toFixed(3) : "1"));
    };

    // ---- Modes. "armed": pinned and scroll-driven. "done": unpinned, final.
    let done = false;
    const finish = () => {
      if (done) return;
      // Keep the stage where it is on screen while the track collapses
      // under it: shift the scroll by however far the stage was pinned.
      const tr = aboutTrack.getBoundingClientRect().top;
      const st = stage.getBoundingClientRect().top;
      done = true;
      section.classList.add("is-done");
      window.scrollTo({ top: window.scrollY + (tr - st), behavior: "instant" });
      lastY = window.scrollY;
      measure();
      cur = 1;
      paint(1);
    };
    const rearm = () => {
      // Only ever called with the section below the screen, so growing the
      // track back moves nothing in view.
      done = false;
      section.classList.remove("is-done");
      measure();
      cur = 0;
      paint(0);
    };
    // Out of sight for re-arming: only the empty top of the stage (or, on
    // phones, none of the photo) is on screen, so the swap can't be seen.
    const below = () => wide.matches
      ? aboutTrack.getBoundingClientRect().top > window.innerHeight - G.quiet
      : slot.getBoundingClientRect().top > window.innerHeight;

    // ---- Eased loop: runs only while catching up, then stops. Progress
    // never moves backwards; scrolling up is handled by the modes instead.
    let cur = 0, running = false, last = 0, lastY = window.scrollY, idle = 0;
    const step = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const goal = Math.max(cur, target());
      cur += (goal - cur) * (1 - Math.exp(-dt / LAG));
      if (Math.abs(goal - cur) < 0.0004) cur = goal;
      paint(cur);
      if (cur !== goal) requestAnimationFrame(step);
      else { running = false; if (cur === 1) settle(); }
    };
    const kick = () => {
      if (!running) { running = true; last = performance.now(); requestAnimationFrame(step); }
    };

    // Played through: unpin once the glide has landed and scrolling has paused.
    const settle = () => {
      clearTimeout(idle);
      idle = setTimeout(() => { if (!done && wide.matches && cur === 1 && target() === 1) finish(); }, SETTLE_MS);
    };

    const onScroll = () => {
      const y = window.scrollY;
      const up = y < lastY - 1;
      lastY = y;
      if (below()) {
        if (done || cur > 0) rearm();
        return;
      }
      if (!wide.matches) { if (!up) kick(); return; }
      if (done) return;
      // On the way up: no rewinding. Jump to the finished frame and unpin.
      if (up && cur > 0.02) { finish(); return; }
      if (!up) kick();
      settle();
    };

    // Resizes and layout changes snap rather than glide.
    const reset = () => {
      if (done && !wide.matches) { done = false; section.classList.remove("is-done"); }
      measure();
      if (done) { paint(1); return; }
      cur = target();
      paint(cur);
      // Arriving part-way in or past it (a reload, a #work link) counts as
      // having played: show the finished frame without a pin.
      if (wide.matches && cur > 0) finish();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", reset);
    wide.addEventListener("change", reset);
    // Fonts and images above can shift the track once they load.
    window.addEventListener("load", reset);
    if (document.fonts) document.fonts.ready.then(reset);
    reset();
  }

  /* ---------- Capabilities accordion ---------- */
  const capList = document.getElementById("capList");

  if (capList) {
    const caps = [...capList.querySelectorAll(".cap")];

    const setOpen = (cap, open) => {
      const panel = cap.querySelector(".cap-panel");
      const trigger = cap.querySelector(".cap-trigger");
      cap.dataset.open = String(open);
      trigger.setAttribute("aria-expanded", String(open));
      // Fall back to "none" if the panel measures 0 (e.g. zero-width viewport),
      // so an opened panel is never stuck closed.
      const h = open ? panel.scrollHeight : 0;
      panel.style.maxHeight = open ? (h > 0 ? h + "px" : "none") : "0px";
    };

    // Apply the initial state declared in the markup.
    caps.forEach((cap) => setOpen(cap, cap.dataset.open === "true"));

    capList.addEventListener("click", (event) => {
      const trigger = event.target.closest(".cap-trigger");
      if (!trigger) return;

      const cap = trigger.closest(".cap");
      const willOpen = cap.dataset.open !== "true";

      caps.forEach((item) => setOpen(item, false));
      if (willOpen) setOpen(cap, true);
    });

    // Keep the open panel correctly sized when the text reflows: on resize,
    // and once the web fonts arrive, since the first measure used the
    // fallback font and wrapped to fewer lines.
    const refit = () => {
      // A zero-width viewport (tab hidden, window minimised) measures as 0.
      // Recomputing from that would silently collapse an open panel.
      if (!window.innerWidth) return;

      caps.forEach((cap) => {
        if (cap.dataset.open !== "true") return;
        const panel = cap.querySelector(".cap-panel");
        panel.style.maxHeight = "none";
        const h = panel.scrollHeight;
        panel.style.maxHeight = h > 0 ? h + "px" : "none";
      });
    };
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(refit, 150);
    });
    window.addEventListener("load", refit);
    if (document.fonts) document.fonts.ready.then(refit);
  }

  /* ---------- Seamless marquee ---------- */
  // The track is duplicated in markup; nothing to do unless it is
  // narrower than the viewport, in which case clone until it fills.
  document.querySelectorAll(".marquee").forEach((marquee) => {
    const track = marquee.querySelector(".marquee-track");
    if (!track) return;

    let guard = 0;
    while (track.scrollWidth < window.innerWidth && guard < 4) {
      marquee.querySelectorAll(".marquee-track").forEach((t) => {
        marquee.appendChild(t.cloneNode(true));
      });
      guard += 1;
    }
  });

  /* ---------- Hero photo carousel (small screens only) ---------- */
  const heroBand = document.querySelector(".hero-band");

  if (heroBand) {
    const panels = [...heroBand.querySelectorAll(".hero-panel")];
    const small = window.matchMedia("(max-width: 860px)");
    const HOLD = 5000; // dwell before the next photo breathes in

    let shown = 0;
    let cycle = null;

    const reveal = (i) => {
      panels.forEach((panel, n) => panel.classList.toggle("is-showing", n === i));
    };

    const advancePhoto = () => {
      shown = (shown + 1) % panels.length;
      reveal(shown);
    };

    const beginCycle = () => {
      clearInterval(cycle);
      cycle = null;
      // Reduced motion still gets a photo, just no cycling between them.
      if (!reduced && panels.length > 1) cycle = setInterval(advancePhoto, HOLD);
    };

    const enterCarousel = () => {
      heroBand.classList.add("is-carousel");
      shown = 0;
      reveal(0);
      beginCycle();
    };

    const exitCarousel = () => {
      clearInterval(cycle);
      cycle = null;
      heroBand.classList.remove("is-carousel");
      // Both panels sit side by side again, so no one photo is "showing".
      panels.forEach((panel) => panel.classList.remove("is-showing"));
    };

    const syncCarousel = () => {
      if (small.matches) {
        if (!heroBand.classList.contains("is-carousel")) enterCarousel();
      } else if (heroBand.classList.contains("is-carousel")) {
        exitCarousel();
      }
    };

    syncCarousel();

    if (small.addEventListener) small.addEventListener("change", syncCarousel);
    else small.addListener(syncCarousel); // Safari < 14

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        clearInterval(cycle);
        cycle = null;
      } else if (heroBand.classList.contains("is-carousel")) {
        beginCycle();
      }
    });
  }


  /* ---------- Colour options carousel ---------- */
  // Only present on case-study pages that have one; a no-op everywhere else.
  const track = document.getElementById("colourTrack");

  if (track) {
    const slides = Array.from(track.querySelectorAll(".swatch-slide"));
    const dots = Array.from(document.querySelectorAll(".swatch-dot"));
    const navs = Array.from(document.querySelectorAll(".swatch-nav"));
    const AUTO_MS = 4000;
    let auto = null;
    let ticking = false;

    // Index of whichever slide currently sits nearest the left edge.
    const currentIndex = () => {
      let best = 0;
      let bestGap = Infinity;
      slides.forEach((slide, i) => {
        const gap = Math.abs(slide.offsetLeft - track.scrollLeft);
        if (gap < bestGap) { bestGap = gap; best = i; }
      });
      return best;
    };

    const goTo = (i) => {
      const clamped = Math.max(0, Math.min(slides.length - 1, i));
      track.scrollTo({
        left: slides[clamped].offsetLeft,
        behavior: reduced ? "auto" : "smooth"
      });
    };

    const sync = () => {
      const i = currentIndex();
      dots.forEach((d, n) => d.classList.toggle("is-active", n === i));
      // Buttons disable at the ends rather than wrapping, so the scroll
      // position and the controls can never disagree.
      const atStart = track.scrollLeft <= 2;
      const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
      navs.forEach((b) => {
        const dir = Number(b.dataset.dir);
        b.disabled = dir < 0 ? atStart : atEnd;
      });
    };

    const stopAuto = () => { clearInterval(auto); auto = null; };
    const startAuto = () => {
      if (reduced || auto || slides.length < 2) return;
      auto = setInterval(() => {
        const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
        goTo(atEnd ? 0 : currentIndex() + 1);
      }, AUTO_MS);
    };

    track.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { sync(); ticking = false; });
    }, { passive: true });

    navs.forEach((b) => {
      b.addEventListener("click", () => {
        stopAuto();
        goTo(currentIndex() + Number(b.dataset.dir));
        startAuto();
      });
    });

    dots.forEach((d) => {
      d.addEventListener("click", () => {
        stopAuto();
        goTo(Number(d.dataset.index));
        startAuto();
      });
    });

    // Auto-advance is a convenience, never something that fights the reader.
    const shell = track.closest(".swatch-carousel") || track.parentElement;
    ["pointerenter", "focusin", "touchstart"].forEach((evt) =>
      shell.addEventListener(evt, stopAuto, { passive: true })
    );
    ["pointerleave", "focusout"].forEach((evt) =>
      shell.addEventListener(evt, startAuto)
    );
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopAuto(); else startAuto();
    });

    window.addEventListener("resize", sync);
    sync();
    startAuto();
  }

  /* ---------- Work filters ---------- */
  // The discipline buttons above the project grid. Counts come from the
  // cards' data-disciplines, so they stay right as projects are added.
  // Leaving cards fade out first, then the grid reflows and arrivals fade in.
  const filterBar = document.querySelector(".work-filter");
  const filterGrid = document.querySelector(".work-grid");

  if (filterBar && filterGrid) {
    const cards = [...filterGrid.querySelectorAll(".project[data-disciplines]")];
    const buttons = [...filterBar.querySelectorAll(".filter-btn")];
    const status = document.getElementById("workFilterStatus");
    const matches = (card, f) => f === "all" || card.dataset.disciplines.split(" ").includes(f);
    // A filter can set its own running order with data-order-<filter> on the
    // cards (1 first); cards without one follow in page order.
    const rankKey = (f) => "order" + f.charAt(0).toUpperCase() + f.slice(1);
    const hasOrder = (f) => f !== "all" && cards.some((c) => c.dataset[rankKey(f)]);
    const setOrder = (f) => {
      filterGrid.dataset.filter = f;
      cards.forEach((c) => { c.style.order = hasOrder(f) ? (c.dataset[rankKey(f)] || 99) : ""; });
    };
    let current = "all";
    let filterTimer = null;

    buttons.forEach((b) => {
      b.querySelector(".filter-n").textContent = "(" + cards.filter((c) => matches(c, b.dataset.filter)).length + ")";
    });

    const applyFilter = (f) => {
      buttons.forEach((b) => {
        const on = b.dataset.filter === f;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      const show = cards.filter((c) => matches(c, f));
      const label = buttons.find((b) => b.dataset.filter === f).querySelector(".filter-label").textContent;
      if (status) status.textContent = "Showing " + show.length + " " + (f === "all" ? "projects" : label + " projects");

      // Settle anything a quick earlier click left mid-animation.
      clearTimeout(filterTimer);
      cards.forEach((c) => { c.classList.remove("is-out"); c.style.transitionDelay = ""; });

      // When the running order changes, every visible card fades out and back
      // in around the re-sort, so nothing jumps to a new place in view.
      const reorder = hasOrder(f) || hasOrder(current);
      current = f;
      const leaving = cards.filter((c) => !c.hidden && (reorder || !show.includes(c)));
      const arriving = show.filter((c) => reorder || c.hidden);
      if (reduced) {
        setOrder(f);
        cards.forEach((c) => { c.hidden = !show.includes(c); c.classList.add("in"); });
        return;
      }
      filterGrid.classList.add("is-filtering");
      leaving.forEach((c) => c.classList.add("is-out"));
      filterTimer = setTimeout(() => {
        leaving.forEach((c) => { c.hidden = true; c.classList.remove("is-out"); });
        setOrder(f);
        arriving.forEach((c) => { c.classList.add("is-out", "in"); c.hidden = false; });
        // Stagger in the order they now appear.
        arriving.sort((a, b) => (+a.style.order || 0) - (+b.style.order || 0) || cards.indexOf(a) - cards.indexOf(b));
        requestAnimationFrame(() => requestAnimationFrame(() => {
          arriving.forEach((c, i) => { c.style.transitionDelay = i * 60 + "ms"; c.classList.remove("is-out"); });
        }));
        filterTimer = setTimeout(() => {
          filterGrid.classList.remove("is-filtering");
          arriving.forEach((c) => { c.style.transitionDelay = ""; });
        }, 800);
      }, leaving.length ? 300 : 0);
    };

    buttons.forEach((b) => b.addEventListener("click", () => applyFilter(b.dataset.filter)));
  }

  /* ---------- Photography reels ---------- */

  /* Every row should travel at the same speed whatever it holds, so the
     duration comes from the row's real width rather than a fixed number --
     adding photographs makes a row longer, not faster. The width is only
     final once the images have their intrinsic size, so this reruns on load
     and on resize. */
  const reels = [...document.querySelectorAll("[data-reel]")];

  if (reels.length) {
    const PX_PER_SECOND = 46;

    const pace = () => {
      reels.forEach((track) => {
        const group = track.firstElementChild;
        if (!group) return;
        const width = group.getBoundingClientRect().width;
        if (!width) return;
        track.style.setProperty("--dur", (width / PX_PER_SECOND).toFixed(2) + "s");
      });
    };

    pace();
    window.addEventListener("load", pace);

    let paceTimer;
    window.addEventListener("resize", () => {
      clearTimeout(paceTimer);
      paceTimer = setTimeout(pace, 150);
    });

    /* Hover slows a row to a drift instead of stopping it. Changing the CSS
       duration would jump the frame, so this eases the running animation's
       playback rate, which carries on from wherever the row is. */
    const HOVER_RATE = 0.22;
    const EASE_MS = 600;

    reels.forEach((track) => {
      const viewport = track.closest(".reel-viewport") || track;
      let rate = 1;
      let target = 1;
      let raf = 0;
      let last = 0;

      const tick = (now) => {
        const anim = track.getAnimations()[0];
        // Reduced motion: the row is a plain scroller with no animation.
        if (!anim) { raf = 0; return; }
        const dt = last ? now - last : 16;
        last = now;
        // Exponential approach: quick to respond, soft to settle.
        rate += (target - rate) * Math.min(1, dt / (EASE_MS / 4));
        if (Math.abs(target - rate) < 0.005) rate = target;
        anim.playbackRate = rate;
        raf = rate === target ? 0 : requestAnimationFrame(tick);
      };

      const ease = (to) => {
        target = to;
        if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
      };

      viewport.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse") ease(HOVER_RATE);
      });
      viewport.addEventListener("pointerleave", () => ease(1));
    });
  }

  /* ---------- Photograph lightbox ---------- */

  const lightbox = document.getElementById("lightbox");

  if (lightbox) {
    const stage = lightbox.querySelector(".lightbox-stage img");
    const counter = lightbox.querySelector(".lightbox-counter");
    const caption = lightbox.querySelector(".lightbox-caption");
    const playBtn = lightbox.querySelector("[data-lightbox-play]");
    const playLabel = playBtn.querySelector("[data-play-label]");
    const iconPlay = playBtn.querySelector("[data-icon-play]");
    const iconPause = playBtn.querySelector("[data-icon-pause]");

    const SLIDE_MS = 3200;

    let items = [];      // { src, alt } for the gallery currently open
    let index = 0;
    let timer = null;
    let lastFocus = null;
    let idleTimer = null;

    /* The slideshow is a wallpaper show rather than a viewer: it takes the
       whole screen the way a video player does, and shows nothing but the
       photograph until the mouse moves. */
    const goFullscreen = () => {
      const req = lightbox.requestFullscreen || lightbox.webkitRequestFullscreen;
      // Rejects when the document is not allowed to go fullscreen (an embed
      // without the permission, say). The panel already covers the viewport,
      // so the show still runs -- it just is not true fullscreen.
      if (req) { try { Promise.resolve(req.call(lightbox)).catch(() => {}); } catch (e) {} }
    };

    const leaveFullscreen = () => {
      const el = document.fullscreenElement || document.webkitFullscreenElement;
      if (!el) return;
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit) { try { Promise.resolve(exit.call(document)).catch(() => {}); } catch (e) {} }
    };

    const showControls = () => {
      lightbox.classList.add("show-controls");
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => lightbox.classList.remove("show-controls"), 2200);
    };

    /* A reel renders its photographs twice so the loop can be seamless, so the
       gallery is built from the first group only and a click on a duplicate
       maps back onto it by position. */
    const galleryOf = (root) => {
      const group = root.querySelector(".reel-group") || root;
      return [...group.querySelectorAll("img")].map((img) => ({
        src: img.currentSrc || img.src,
        alt: img.getAttribute("alt") || ""
      }));
    };

    /* Each change brings in a fresh <img> on top of the current one and
       cross-fades them in the same grid cell. The new frame is decoded before
       it appears, so it never pops in half-drawn; dir is -1 / 1 for the
       chevrons (a small drift that way) and 0 for a slideshow (fade only). */
    const figure = stage.parentElement;
    let current = stage;
    let renderToken = 0;

    const render = (dir = 0, instant = false) => {
      const item = items[index];
      if (!item) return;
      counter.textContent = (index + 1) + " / " + items.length;
      if (caption) caption.textContent = item.alt;

      const token = ++renderToken;
      const next = new Image();
      next.decoding = "async";
      next.alt = item.alt;
      next.src = item.src;

      const swap = () => {
        // A newer step started while this one was loading; let it win.
        if (token !== renderToken) return;
        const prev = current;
        figure.style.setProperty("--dir", String(dir));
        current = next;
        // Opening the viewer shows the frame outright; the panel's own fade
        // is the entrance, and last visit's photograph must not show through.
        if (instant) {
          figure.querySelectorAll("img").forEach((img) => img.remove());
          figure.appendChild(next);
          return;
        }
        next.classList.add("is-entering");
        figure.appendChild(next);
        // Commit the starting state before releasing it, or nothing animates.
        void next.offsetWidth;
        next.classList.remove("is-entering");

        if (prev && prev.parentNode) {
          prev.classList.add("is-leaving");
          const drop = () => prev.remove();
          prev.addEventListener("transitionend", drop, { once: true });
          setTimeout(drop, 700);
        }
      };

      (next.decode ? next.decode() : Promise.resolve()).then(swap, swap);
    };

    const go = (step, dir = 0) => {
      if (!items.length) return;
      index = (index + step + items.length) % items.length;
      render(dir);
    };

    const setPlaying = (on) => {
      clearInterval(timer);
      timer = on ? setInterval(() => go(1), SLIDE_MS) : null;
      // Starting a show switches the panel into wallpaper mode; pausing keeps
      // it there so the frame stays full-bleed while you look at it.
      if (on && !lightbox.classList.contains("is-slideshow")) {
        lightbox.classList.add("is-slideshow");
        goFullscreen();
        showControls();
      }
      playBtn.classList.toggle("lightbox-btn--playing", on);
      playBtn.setAttribute("aria-pressed", String(on));
      playLabel.textContent = on ? "Pause" : "Slideshow";
      // SVG elements have no .hidden property; set the attribute itself.
      iconPlay.toggleAttribute("hidden", on);
      iconPause.toggleAttribute("hidden", !on);
    };

    const open = (list, at, autoplay) => {
      if (!list.length) return;
      items = list;
      index = Math.max(0, Math.min(at, list.length - 1));
      lastFocus = document.activeElement;
      lightbox.hidden = false;
      document.body.classList.add("is-locked");
      render(0, true);
      // One frame before the class, or the opacity transition has nothing to
      // move from and the panel snaps in.
      requestAnimationFrame(() => lightbox.classList.add("is-open"));
      setPlaying(Boolean(autoplay));
      lightbox.querySelector(".lightbox-close").focus();
    };

    const close = () => {
      setPlaying(false);
      clearTimeout(idleTimer);
      leaveFullscreen();
      lightbox.classList.remove("is-slideshow", "show-controls");
      lightbox.classList.remove("is-open");
      document.body.classList.remove("is-locked");
      const done = () => {
        lightbox.hidden = true;
        lightbox.removeEventListener("transitionend", done);
      };
      lightbox.addEventListener("transitionend", done);
      // transitionend never fires when the transition is off (reduced motion).
      setTimeout(done, 400);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };

    /* Click a frame in any reel. */
    document.querySelectorAll("[data-reel]").forEach((track) => {
      const list = galleryOf(track);
      track.addEventListener("click", (event) => {
        const shot = event.target.closest(".shot");
        if (!shot || !track.contains(shot)) return;
        const group = shot.parentElement;
        const at = [...group.children].indexOf(shot);
        open(list, at, false);
      });
    });

    /* The slideshow button under a reel. */
    document.querySelectorAll("[data-reel-play]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const reel = btn.closest(".reel");
        const track = reel && reel.querySelector("[data-reel]");
        if (track) open(galleryOf(track), 0, true);
      });
    });

    /* Case-study carousels. */
    document.querySelectorAll("[data-shots]").forEach((shots) => {
      const track = shots.querySelector(".shots-track");
      if (!track) return;
      const list = [...track.querySelectorAll("img")].map((img) => ({
        src: img.currentSrc || img.src,
        alt: img.getAttribute("alt") || ""
      }));
      track.addEventListener("click", (event) => {
        const card = event.target.closest(".shot-card");
        if (!card) return;
        open(list, [...track.children].indexOf(card), false);
      });
      // The same from the keyboard. The picture is the button, named by its alt text.
      track.querySelectorAll(".shot-card img").forEach((img) => {
        img.tabIndex = 0;
        img.setAttribute("role", "button");
        img.setAttribute("aria-haspopup", "dialog");
        img.addEventListener("keydown", (event) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          event.stopPropagation();
          img.click();
        });
      });
    });

    /* The collection grid. */
    const pool = document.querySelector("[data-pool]");

    if (pool) {
      const list = [...pool.querySelectorAll("img")].map((img) => ({
        // The grid shows thumbnails; the lightbox should load the full frame.
        src: img.dataset.full || img.currentSrc || img.src,
        alt: img.getAttribute("alt") || ""
      }));
      pool.addEventListener("click", (event) => {
        const item = event.target.closest(".pool-item");
        if (!item) return;
        open(list, [...pool.children].indexOf(item), false);
      });
      const poolPlay = document.querySelector("[data-pool-play]");
      if (poolPlay) poolPlay.addEventListener("click", () => open(list, 0, true));
    }

    lightbox.querySelector(".lightbox-close").addEventListener("click", close);
    /* In the viewer a chevron means "I am steering now", so the show stops.
       In a wallpaper show it just skips, and the clock restarts so the new
       frame gets its full time. */
    const step = (dir) => {
      if (lightbox.classList.contains("is-slideshow")) {
        if (timer) { clearInterval(timer); timer = setInterval(() => go(1), SLIDE_MS); }
        showControls();
      } else {
        setPlaying(false);
      }
      go(dir, dir);
    };

    lightbox.querySelector(".lightbox-nav--prev").addEventListener("click", () => step(-1));
    lightbox.querySelector(".lightbox-nav--next").addEventListener("click", () => step(1));

    /* Controls surface on movement, then fade back out. */
    lightbox.addEventListener("mousemove", () => {
      if (lightbox.classList.contains("is-slideshow")) showControls();
    });

    /* Leaving fullscreen by Escape or F11 should end the show, not strand the
       panel in wallpaper mode. */
    ["fullscreenchange", "webkitfullscreenchange"].forEach((evt) => {
      document.addEventListener(evt, () => {
        const el = document.fullscreenElement || document.webkitFullscreenElement;
        if (!el && lightbox.classList.contains("is-slideshow") && !lightbox.hidden) close();
      });
    });
    playBtn.addEventListener("click", () => setPlaying(!timer));

    /* Clicking the backdrop closes; clicking the photograph or the chrome
       must not. */
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox || event.target.classList.contains("lightbox-stage")) close();
    });

    document.addEventListener("keydown", (event) => {
      if (lightbox.hidden) return;
      if (event.key === "Escape") { close(); return; }
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "ArrowRight") step(1);
      // Tab stays inside the viewer while it is open.
      if (event.key === "Tab") {
        const stops = [...lightbox.querySelectorAll("button")];
        const at = stops.indexOf(document.activeElement);
        const edge = event.shiftKey ? 0 : stops.length - 1;
        if (at === -1 || at === edge) {
          event.preventDefault();
          stops[event.shiftKey ? stops.length - 1 : 0].focus();
        }
      }
      // Space plays and pauses, unless a button has focus and wants it.
      if (event.key === " " && !event.target.closest("button")) {
        event.preventDefault();
        setPlaying(!timer);
      }
    });
  }

  /* ---------- Case-study image carousels ---------- */

  document.querySelectorAll("[data-shots]").forEach((shots) => {
    const track = shots.querySelector(".shots-track");
    const prev = shots.querySelector(".shots-nav--prev");
    const next = shots.querySelector(".shots-nav--next");
    const count = shots.querySelector(".shots-count");
    if (!track) return;

    const cards = [...track.querySelectorAll(".shot-card")];


    /* Measured against the track's own left edge. offsetLeft resolves to the
       nearest positioned ancestor, which is the wrapper rather than the
       scroller, so it reports the wrong card as soon as the two differ. */
    const nearest = () => {
      const left = track.getBoundingClientRect().left;
      let best = 0, bestD = Infinity;
      cards.forEach((c, i) => {
        const d = Math.abs(c.getBoundingClientRect().left - left);
        if (d < bestD) { bestD = d; best = i; }
      });
      return best;
    };

    const sync = () => {
      const max = track.scrollWidth - track.clientWidth;
      /* At the right-hand end the remaining cards share the screen, so the
         last one never sits flush left and nearest() can never reach it.
         Treat being scrolled out as being on the last card, or the counter
         stops short of the total and next stays enabled but inert. */
      const atEnd = max > 2 && track.scrollLeft >= max - 2;
      const at = atEnd ? cards.length - 1 : nearest();
      if (prev) prev.disabled = track.scrollLeft <= 2;
      /* A track whose cards all fit has nothing to page through. */
      if (next) next.disabled = max <= 2 || atEnd || at >= cards.length - 1;
      if (count) count.textContent = (at + 1) + " / " + cards.length;
    };

    /* Step by a whole card rather than a fraction of the viewport. The cards
       are different widths, because the photographs are, and mandatory snap
       was overriding a percentage step anyway: a forward step landed on the
       next card while a back step landed between two, so returning to the
       first card left it clipped off the left edge. */
    const offsetOf = (i) => {
      const base = track.getBoundingClientRect().left - track.scrollLeft;
      return Math.round(cards[i].getBoundingClientRect().left - base);
    };
    const goTo = (i) => {
      const j = Math.max(0, Math.min(cards.length - 1, i));
      const max = track.scrollWidth - track.clientWidth;
      track.scrollTo({ left: Math.max(0, Math.min(max, offsetOf(j))) });
    };

    if (prev) prev.addEventListener("click", () => goTo(nearest() - 1));
    if (next) next.addEventListener("click", () => goTo(nearest() + 1));

    let t = null;
    track.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(sync, 80); }, { passive: true });
    window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(sync, 150); });
    track.scrollLeft = 0;
    sync();
    window.addEventListener("load", sync);
  });

  /* ---------- Case-study section navigator ---------- */
  // The rail Paraga Mitra has (parag.js builds its own, with phases), for every
  // other long case study: a circle per section title down the left edge, the
  // line filled to the section on screen. Built after load so a page that
  // already made one keeps it. Styles: .pg-toc in styles.css.
  window.addEventListener("load", () => {
    const main = document.querySelector("main#top");
    // Where the rail steps aside: the next-project block, or the footer on a
    // page that has none.
    const next = document.querySelector(".case-next-actions");
    const footBlock = (next && next.closest("section")) || document.querySelector("footer");
    if (!main || !footBlock || document.querySelector(".pg-toc")) return;
    const titles = [...main.querySelectorAll(".section-title, .h2-title, .kq-ch-title")].filter(
      (t) => t.offsetParent !== null && !footBlock.contains(t) && t.textContent.trim()
    );
    if (titles.length < 5) return;

    const used = new Set();
    const items = [{ el: main, name: "Overview", hash: "#top" }].concat(
      titles.map((t) => {
        if (!t.id) {
          let id = "s-" + t.textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
          while (used.has(id) || document.getElementById(id)) id += "-x";
          t.id = id;
        }
        used.add(t.id);
        t.classList.add("toc-anchor");
        return { el: t, name: t.textContent.trim().replace(/\s+/g, " "), hash: "#" + t.id };
      })
    );

    const nav = document.createElement("nav");
    nav.className = "pg-toc pg-toc--auto";
    nav.setAttribute("aria-label", "Case study sections");
    nav.style.setProperty("--rows", String(items.length));
    const ol = document.createElement("ol");
    const track = document.createElement("span");
    const fill = document.createElement("span");
    track.className = "pg-toc-track";
    fill.className = "pg-toc-fill";
    ol.append(track, fill);
    items.forEach((it) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      const dot = document.createElement("i");
      const label = document.createElement("span");
      a.href = it.hash;
      dot.setAttribute("aria-hidden", "true");
      label.textContent = it.name;
      a.append(dot, label);
      li.append(a);
      ol.append(li);
      it.a = a;
    });
    nav.append(ol);
    document.body.append(nav);

    const mid = (it) => it.a.parentElement.offsetTop + it.a.offsetHeight / 2;
    let y0 = 0;
    const measure = () => {
      y0 = mid(items[0]);
      track.style.top = fill.style.top = y0 + "px";
      track.style.height = mid(items[items.length - 1]) - y0 + "px";
    };
    measure();

    nav.addEventListener("click", (e) => {
      const a = e.target.closest("a");
      if (!a) return;
      e.preventDefault();
      const it = items.find((x) => x.a === a);
      if (it.el === main) window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      else it.el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", a.hash);
    });

    let cur = -1, ticking = false;
    const update = () => {
      ticking = false;
      const line = innerHeight * 0.35;
      let k = 0;
      items.forEach((it, i) => { if (i && it.el.getBoundingClientRect().top <= line) k = i; });
      // On once the opening screen is behind you; off again at the next-project footer.
      const atFoot = footBlock.getBoundingClientRect().top < innerHeight * 0.9;
      nav.classList.toggle("is-on", scrollY > innerHeight * 0.6 && !atFoot);
      if (k === cur) return;
      cur = k;
      items.forEach((it, i) => {
        it.a.classList.toggle("is-now", i === k);
        it.a.classList.toggle("is-past", i < k);
        if (i === k) it.a.setAttribute("aria-current", "location");
        else it.a.removeAttribute("aria-current");
      });
      fill.style.height = mid(items[k]) - y0 + "px";
    };
    const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", () => { measure(); cur = -1; queue(); });
    update();
  });

  /* ---------- More projects ----------
     Featured projects lead the grid; a heading introduces the compact rest.
     Under a discipline filter the two mix, so the heading steps aside. */
  const workGrid = document.querySelector(".work-grid");
  // Cards marked data-wide run the full row. The other featured cards pair
  // up, and an odd one out runs the full row too instead of leaving half
  // of it empty. The compact cards come three to a row; a last row of two
  // shares the width rather than leaving a gap.
  const inGrid = (sel) => (workGrid ? [...workGrid.querySelectorAll(":scope > " + sel)] : []);
  inGrid(".project[data-wide]").forEach((c) => c.classList.add("is-feature-wide"));
  const paired = inGrid(".project[data-featured]:not([data-wide]):not([data-skill])");
  if (paired.length % 2) paired[paired.length - 1].classList.add("is-feature-wide");
  const compact = inGrid(".project:not([data-featured])");
  if (compact.length % 3 === 2) compact.slice(-2).forEach((c) => c.classList.add("is-compact-half"));
  const firstMore = workGrid && workGrid.querySelector(":scope > .project:not([data-featured])");
  // The Claude skills close the grid under their own heading.
  const groupHead = (before, text) => {
    if (!before) return;
    const head = document.createElement("h3");
    head.className = "work-more";
    head.textContent = text;
    before.before(head);
    document.querySelectorAll(".filter-btn").forEach((b) => b.addEventListener("click", () => {
      head.hidden = b.dataset.filter !== "all";
    }));
  };
  groupHead(firstMore, "More projects");
  groupHead(inGrid(".project[data-skill]")[0], "Open-source AI skills on GitHub");

  /* ---------- Phone layouts ----------
     Case-study content built for a wide screen, made to read on a phone.
     Tables turn into one card per row, each value under its column's name.
     Timelines (.kqt-grid) restack day by day. Anything that still has to
     scroll sideways, a chart or a blueprint, gets a visible swipe hint and
     a fade on its cut-off edge instead of a hidden scrollbar. */

  // Tables: label each cell with its column header for the stacked cards.
  document.querySelectorAll("main table").forEach((table) => {
    // A header with a bold name and a note under it labels by the name alone.
    const heads = [...table.querySelectorAll("thead th")].map((th) =>
      (th.querySelector("b, strong") || th).textContent.trim());
    if (!heads.length) return;
    table.classList.add("table-stack");
    table.querySelectorAll("tbody tr").forEach((tr) => {
      [...tr.children].forEach((cell, i) => {
        if (heads[i] && cell.tagName === "TD") cell.dataset.label = heads[i];
      });
    });
  });

  // Timelines: order each date, bar and list by the column it starts in, so
  // a flex column on phones reads day by day. Dates with nothing starting
  // under them are dropped there, and a list spanning days shows where it ends.
  document.querySelectorAll(".kqt-grid").forEach((grid) => {
    const start = (el) => parseInt(el.style.gridColumnStart || el.style.gridColumn, 10) || 1;
    const span = (el) => {
      const m = (el.style.gridColumn || "").match(/\/\s*(span\s+)?(-?\d+)/);
      if (!m) return 1;
      return m[1] ? +m[2] : Math.max(1, +m[2] - start(el));
    };
    const dates = [...grid.querySelectorAll(":scope > .kqt-date")];
    const lists = [...grid.querySelectorAll(":scope > .kqt-list")];
    const bars = [...grid.querySelectorAll(":scope > .kqt-bar")];
    dates.forEach((d) => { d.style.order = start(d) * 10; });
    bars.forEach((b) => { b.style.order = start(b) * 10 + 1; });
    lists.forEach((l) => { l.style.order = start(l) * 10 + 2; });
    const starts = new Set([...lists, ...bars].map(start));
    dates.forEach((d) => { if (!starts.has(start(d))) d.classList.add("is-orphan"); });
    lists.forEach((l) => {
      const n = span(l);
      if (n < 2) return;
      const first = dates.find((d) => start(d) === start(l));
      const last = dates.find((d) => start(d) === start(l) + n - 1);
      if (first && last) first.dataset.range = "– " + last.textContent.trim();
    });
  });

  // Sideways scrollers that remain on a phone.
  const phone = window.matchMedia("(max-width: 720px)");
  const hinted = new Set();
  const markWide = () => {
    if (!phone.matches) return;
    document.querySelectorAll("main *").forEach((el) => {
      if (el.classList.contains("is-wide") || el.clientWidth < 100) return;
      const ox = getComputedStyle(el).overflowX;
      if ((ox !== "auto" && ox !== "scroll") || el.scrollWidth <= el.clientWidth + 8) return;
      el.classList.add("is-wide");
      // Reachable and scrollable from a keyboard when nothing inside takes focus.
      if (el.tagName === "DIV" && !el.hasAttribute("role") && !el.querySelector("a[href], button, [tabindex]")) {
        el.tabIndex = 0;
        el.setAttribute("role", "group");
        el.setAttribute("aria-label", "Scrolls sideways");
      }
      // A chip row, or a row of cards or screens where the next one already
      // peeks in, reads as swipeable from its fade alone. The words are for
      // one wide chart or blueprint, which gives no such clue.
      const first = el.firstElementChild;
      const peeks = el.children.length > 1 && first &&
        first.getBoundingClientRect().width < el.clientWidth - 24;
      // After the first block of a kind, the reader knows; the rest just fade.
      const kind = el.classList[0];
      const seen = hinted.has(kind);
      hinted.add(kind);
      if (peeks || seen || el.matches(".work-filter")) {
        el.addEventListener("scroll", () => {
          el.classList.toggle("is-at-end", el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
        }, { passive: true });
        return;
      }
      const hint = document.createElement("p");
      hint.className = "wide-hint";
      hint.setAttribute("aria-hidden", "true");
      hint.innerHTML = 'Swipe to see all <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';
      el.before(hint);
      const atEnd = () => {
        el.classList.toggle("is-at-end", el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
        if (el.scrollLeft > 24) hint.classList.add("is-swiped");
      };
      el.addEventListener("scroll", atEnd, { passive: true });
      atEnd();
    });
  };
  // After layout and fonts settle; content revealed later is caught on load.
  if ("requestIdleCallback" in window) requestIdleCallback(markWide, { timeout: 1500 });
  else setTimeout(markWide, 300);
  window.addEventListener("load", markWide);
  phone.addEventListener("change", markWide);

})();

// The live prototype: one state object, the screens from app-ui.js, and a pump that really fills
// the tank (ten times faster than a real one).
(function () {
  "use strict";
  const H = window.H2O, SPEED = 10, root = document.getElementById("app"), $ = (q) => document.querySelector(q);
  document.documentElement.classList.toggle("embed", /[?&]embed\b/.test(location.search));

  let s, saved, hidden, toast, toastT, sensorT, shown, told, seen;
  const reset = () => { clearTimeout(sensorT); s = H.state({ runs: [] }); saved = hidden = toast = null; };

  // ---------- drawing ----------
  function draw() {
    const act = document.activeElement && root.contains(document.activeElement) && document.activeElement.dataset.act;
    const key = s.screen + s.tank + s.mode;
    root.innerHTML = `<div class="${H.cls(s)}${shown && shown !== key ? " in" : ""}">${H.screen(s)}${toast ? `<div class="toast"><span>${toast[0]}</span>${toast[1] ? `<button type="button" data-act="${toast[2]}">${toast[1]}</button>` : ""}</div>` : ""}</div>`;
    shown = key;
    // A new screen says its title, unless the action already said something.
    if (seen && seen !== s.screen && !told) tell(s.screen === "lock" ? "Lock Screen" : root.querySelector(".h28").textContent);
    seen = s.screen; told = false;
    if (act) { const b = root.querySelector(`[data-act="${act}"]`) || (/^(stop|start|resume)$/.test(act) && root.querySelector(".stop")) || root.querySelector("button"); if (b) b.focus({ preventScroll: true }); }
    const now = s.offline ? "offline" : s.stale ? "stale" : s.screen === "low" || s.screen === "lock" ? s.screen : "";
    document.querySelectorAll("[data-sit]").forEach((b) => { if (b.dataset.sit !== "reset") b.setAttribute("aria-pressed", b.dataset.sit === now); });
    document.querySelectorAll("[data-look]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.look.toLowerCase() === s.theme));
  }
  // Cleared first, so the same words twice in a row are still read out twice.
  function tell(text) { told = true; $("#say").textContent = ""; setTimeout(() => { $("#say").textContent = text; }, 60); }
  function say(text, label, act) {
    clearTimeout(toastT);
    toast = s.screen === "lock" ? null : [text, label, act];
    tell(text);
    const end = () => {
      const t = root.querySelector(".toast");
      if (t && (t.matches(":hover") || t.contains(document.activeElement))) toastT = setTimeout(end, 2000); // still in use
      else { toast = null; draw(); }
    };
    toastT = setTimeout(end, 6000);
  }
  const done = (k) => { const li = $(`[data-task="${k}"]`); if (li && !li.classList.contains("done")) { li.classList.add("done"); li.insertAdjacentHTML("beforeend", '<span class="sr"> (done)</span>'); } };
  const go = (screen) => {
    if (s.screen === "range" && screen !== "range" && saved) { s.lo = saved.lo; s.hi = saved.hi; saved = null; } // leaving without saving
    if (screen === "range") saved = { lo: s.lo, hi: s.hi };
    s.screen = screen;
  };

  // ---------- the motor ----------
  const limits = () => saved || s;
  const level = () => (hidden === null ? s.level : hidden);
  function start() {
    if (level() >= limits().hi) return say(`The tank is already at ${limits().hi}%`);
    s.motor = true; s.paused = false; s.ran = 0;
    tell("Motor running");
  }
  function stop(reason) {
    if (!s.motor) return;
    s.motor = false;
    const m = Math.max(1, Math.round(s.ran / 60)), how = reason || (s.mode === "Manual" ? "Stopped by you" : "Stopped by you, in the app");
    s.runs.unshift(["Today, 9:41 AM", `${m} min · ${H.nf(m * H.FLOW)} L · ${H.cost(m * 60)}`, how]);
  }
  const auto = () => { if (!s.motor && !s.paused && !s.stale && s.mode === "Automatic" && level() < limits().lo) start(); };

  const set = (k, v) => root.querySelectorAll(`[data-v="${k}"]`).forEach((n) => { if (n.textContent !== v) n.textContent = v; });
  function tick() {
    if (!s.motor || document.hidden) return;
    const dt = SPEED / 10; // seconds of pumping per tenth of a second
    s.ran += dt;
    const lv = level() + (dt / 60) * H.FLOW / H.TANKS.overhead.cap * 100;
    s.sump = Math.max(0, s.sump - (dt / 60) * H.FLOW / H.TANKS.sump.cap * 100);
    if (hidden === null) s.level = lv; else hidden = lv; // offline: the tank fills, the app can't see it
    if (lv >= limits().hi) {
      stop(`Stopped at ${limits().hi}%`);
      if (hidden === null) { s.level = limits().hi; say(`Tank full. Stopped at ${limits().hi}%`); }
      return draw();
    }
    root.querySelectorAll('[data-v="water"]').forEach((n) => { n.style.height = s.level + "%"; });
    set("pct", String(Math.round(s.level))); set("lit", H.nf(H.of(s.level))); set("eta", String(H.mins(s)));
    set("timer", H.clock(s.ran)); set("cost", H.cost(s.ran));
    root.querySelectorAll('[data-v="prog"]').forEach((n) => { n.style.width = H.prog(s) + "%"; });
  }

  // ---------- what the buttons do ----------
  const look = (v) => { s.appearance = v; s.theme = (v === "System" ? matchMedia("(prefers-color-scheme: light)").matches : v === "Light") ? "light" : "dark"; };
  const A = {
    go: (k) => { toast = null; go(k); },
    tank: (k) => { s.tank = k; if (k === "sump") done("sump"); },
    mode: (k) => { s.mode = k; s.paused = false; auto(); },
    flip: (k) => { s[k] = !s[k]; if (k === "eco" && s.eco) say("Eco starts with the next fill"); },
    look: (v) => look(v),
    dismiss: () => go("home"),
    bell: () => { toast = null; if (s.leak) go("leak"); else say("No new alerts"); },
    stop: () => { const was = s.mode; stop(); done("stop"); if (was !== "Manual") { s.mode = "Manual"; say("Motor stopped", "Automatic", "auto"); } },
    start: () => { if (s.screen === "low") go("home"); start(); },
    auto: () => { s.mode = "Automatic"; s.paused = false; if (s.screen === "low") go("home"); toast = null; auto(); if (!s.motor) say(`Automatic is on. Next fill at ${s.lo}%`); },
    resume: () => { s.paused = false; say("Automatic is back on"); auto(); },
    later: () => { go("home"); say("Reminder set for 9:56 AM"); },
    pause: () => { stop("Stopped by the leak alert"); s.mode = "Automatic"; s.paused = true; s.leak = false; done("leak"); go("home"); say("Automatic filling paused"); },
    us: () => { s.leak = false; done("leak"); go("home"); say("Noted. Smart will expect this"); },
    save: () => { saved = null; go("home"); done("range"); say(`Fills from ${s.lo}% to ${s.hi}%`); if (s.motor && s.level >= s.hi) stop(`Stopped at ${s.hi}%`); auto(); },
    sensor: () => { say("Checking the sensor"); clearTimeout(sensorT); sensorT = setTimeout(() => { s.stale = false; say("The sensor is reporting again"); auto(); draw(); }, 1400); },
  };
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const [k, v] = b.dataset.act.split(":");
    if (A[k]) { A[k](v); draw(); }
  });

  // ---------- dragging the fill range ----------
  const clampH = (h, v) => (h === "hi" ? Math.min(95, Math.max(s.lo + 15, v)) : Math.max(10, Math.min(s.hi - 15, v)));
  function move(h, v) {
    s[h] = clampH(h, Math.round(v));
    const l = root.querySelector(`[data-hl="${h}"]`);
    root.querySelector(`[data-h="${h}"]`).style.top = H.y(s[h]) + "px";
    root.querySelectorAll(".hdl").forEach((k) => Object.entries(H.handle(s, k.dataset.h)).forEach(([a, v]) => k.setAttribute(a, v)));
    l.style.top = H.y(s[h]) - 24 + "px"; l.querySelector(".rv").textContent = s[h] + "%"; l.querySelector(".lead span").textContent = H.nf(H.of(s[h])) + " L";
    set("range", H.rangeLine(s));
  }
  root.addEventListener("pointerdown", (e) => {
    const k = e.target.closest(".hdl");
    if (!k) return;
    const h = k.dataset.h, box = root.querySelector(".range").getBoundingClientRect();
    k.setPointerCapture(e.pointerId); k.classList.add("drag");
    const mv = (ev) => move(h, (1 - (ev.clientY - box.top) / box.height) * 100);
    const up = () => { k.classList.remove("drag"); k.removeEventListener("pointermove", mv); };
    k.addEventListener("pointermove", mv);
    k.addEventListener("pointerup", up, { once: true }); k.addEventListener("pointercancel", up, { once: true });
  });
  // A tap on the tank moves the nearer handle there, for anyone who can't drag.
  root.addEventListener("click", (e) => {
    const t = e.target.closest(".range .tank");
    if (!t) return;
    const box = t.getBoundingClientRect(), v = (1 - (e.clientY - box.top) / box.height) * 100;
    move(Math.abs(v - s.hi) < Math.abs(v - s.lo) ? "hi" : "lo", v);
  });
  root.addEventListener("keydown", (e) => {
    const k = e.target.closest(".hdl"), d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 }[e.key];
    if (k && d) { e.preventDefault(); move(k.dataset.h, s[k.dataset.h] + d); }
  });

  // ---------- the controls beside the phone ----------
  const back = () => { if (hidden !== null) { s.level = Math.min(hidden, limits().hi); hidden = null; } s.offline = s.stale = false; clearTimeout(sensorT); };
  const SIT = {
    low: () => { back(); stop(); s.level = 22; s.mode = "Manual"; s.paused = false; s.tank = "overhead"; go("low"); },
    stale: () => { back(); stop("Stopped, sensor silent"); s.mode = "Automatic"; s.stale = true; s.tank = "overhead"; go("home"); },
    offline: () => { back(); s.offline = true; hidden = s.level; if (!s.motor && s.level < s.hi - 3) start(); s.tank = "overhead"; go("home"); },
    lock: () => { back(); go("lock"); },
    reset: () => { const t = s.theme, a = s.appearance; reset(); s.theme = t; s.appearance = a; document.querySelectorAll(".tasks .done").forEach((n) => { n.classList.remove("done"); n.querySelector(".sr").remove(); }); },
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-sit]"), l = e.target.closest("[data-look]");
    if (b) {
      toast = null;
      const on = b.getAttribute("aria-pressed") === "true";
      if (on) { back(); go("home"); } else SIT[b.dataset.sit]();
      draw();
      if (matchMedia("(max-width: 719px)").matches) $(".st-phone").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
    if (l) { look(l.dataset.look); draw(); }
  });

  // ---------- fitting the phone to the room there is ----------
  function fit() {
    const w = document.documentElement.clientWidth, embed = document.documentElement.classList.contains("embed");
    let k = w < 720 ? Math.min(1, (w - 32) / 384) : 1;
    if (!embed) k = Math.min(k, Math.max(0.6, (innerHeight - (w < 720 ? 40 : 72)) / 803));
    document.documentElement.style.setProperty("--k", k.toFixed(4));
    // In the case study the frame takes the height of what's inside it.
    try { if (embed && window.frameElement) window.frameElement.style.height = Math.ceil($(".st").getBoundingClientRect().height) + "px"; } catch (_) { /* framed elsewhere */ }
  }
  reset(); draw(); fit();
  addEventListener("resize", fit);
  if (document.fonts) document.fonts.ready.then(fit);
  setInterval(tick, 100);
})();

// The H2o Connect app, v3: every screen as a function of one state object.
// The live prototype (app.js) and the case study's still images (tools/h2o/build-screens.js)
// both draw from this file, so a screen can never differ between them.
//
// The system:
// - Two surfaces: the ground and one raised tone. No outlines, no card inside a card.
// - Water blue for the tank. Orange marks low or stale, red marks a leak.
// - Lime (#cbf848) means the motor is running, and it always touches black: a lime panel on the
//   dark ground, a black panel with a lime Stop on the light one.
// - Archivo in five sizes: 64 (the one number), 28 (titles), 17, 15 and 13. Sentence case.
// - Four tabs at the bottom. Where there are two tanks, two tabs under the title switch them.
//
// The sample home is one set of numbers that adds up: a 2,000 L tank, a pump that moves
// 40 L a minute at 0.75 kW, and power at ₹8 a unit.
(function (root, make) {
  if (typeof module === "object" && module.exports) module.exports = make();
  else root.H2O = make();
})(typeof self !== "undefined" ? self : this, function () {
  const FLOW = 40, KW = 0.75, RATE = 8;
  const TANKS = { overhead: { name: "Overhead", cap: 2000 }, sump: { name: "Sump", cap: 5000 } };

  const state = (over) => Object.assign({
    screen: "home", tank: "overhead", theme: "dark", appearance: "Dark",
    level: 78, sump: 46, lo: 25, hi: 90,
    motor: true, ran: 1590, mode: "Automatic", paused: false,
    boost: false, eco: false, quiet: true, dry: true, shift: true,
    stale: false, offline: false, leak: true,
  }, over);

  // ---------- numbers ----------
  const nf = (n) => Math.round(n).toLocaleString("en-US");
  const of = (p) => (p / 100) * TANKS.overhead.cap;
  const mins = (s) => Math.max(1, Math.round(of(Math.max(0, s.hi - s.level)) / FLOW));
  const fillMins = (s) => Math.round(of(s.hi - s.lo) / FLOW);
  const clock = (sec) => String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(Math.floor(sec % 60)).padStart(2, "0");
  const cost = (sec) => "₹" + ((sec / 3600) * KW * RATE).toFixed(2);

  // ---------- icons (Lucide, 24 px grid) ----------
  const P = {
    droplet: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
    bars: '<path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/>',
    gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
    sliders: '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
    bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
    gear: '<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/><circle cx="12" cy="12" r="3"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    next: '<path d="m9 18 6-6-6-6"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
    wifiOff: '<path d="M12 20h.01M8.5 16.429a5 5 0 0 1 7 0M5 12.859a10 10 0 0 1 5.17-2.69M19 12.859a10 10 0 0 0-2.007-1.523M2 8.82a15 15 0 0 1 4.177-2.643M22 8.82a15 15 0 0 0-11.288-3.764M2 2l20 20"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  };
  const ic = (n, s = 22, w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
  const stopSq = `<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="currentColor"/></svg>`;

  // ---------- shared pieces ----------
  const statusBar = `<div class="sb" aria-hidden="true"><span>9:41</span><svg width="68" height="14" viewBox="0 0 68 14" fill="currentColor"><rect x="0" y="9" width="3.5" height="5" rx="1"/><rect x="5.5" y="6.5" width="3.5" height="7.5" rx="1"/><rect x="11" y="3.5" width="3.5" height="10.5" rx="1"/><rect x="16.5" y="0.5" width="3.5" height="13.5" rx="1"/><path d="M33 3.2c2.6 0 5 1 6.8 2.7l1.3-1.4C38.9 2.4 36 1.2 33 1.2s-5.9 1.2-8.1 3.3l1.3 1.4C28 4.2 30.4 3.2 33 3.2Zm0 4c1.5 0 2.9.6 3.9 1.5l1.4-1.4C36.9 6 35 5.2 33 5.2s-3.9.8-5.3 2.1l1.4 1.4c1-.9 2.4-1.5 3.9-1.5Zm0 4 2.2-2.2c-.6-.5-1.4-.8-2.2-.8s-1.6.3-2.2.8Z"/><rect x="45" y="1" width="20" height="12" rx="3.5" fill="none" stroke="currentColor" stroke-opacity="0.45"/><rect x="47" y="3" width="16" height="8" rx="2"/><rect x="66" y="5" width="1.6" height="4" rx="0.8" fill-opacity="0.45"/></svg></div>`;
  const homeBar = `<i class="hi"></i>`;
  const btn = (act, cls, inner, attrs = "") => `<button type="button" class="${cls}" data-act="${act}"${attrs}>${inner}</button>`;

  const NAV = [["home", "droplet", "Home"], ["usage", "bars", "Usage"], ["motor", "gauge", "Motor"], ["modes", "sliders", "Modes"]];
  const tabBar = (on) => `<nav class="tb" aria-label="App">${NAV.map(([k, i, l]) => btn("go:" + k, "tb-i" + (k === on ? " on" : ""), ic(i, 24) + `<small>${l}</small>`, k === on ? ' aria-current="page"' : "")).join("")}</nav>${homeBar}`;

  const header = (title, { back = "", tools = "" } = {}) => `
    <header class="hd">
      ${back ? btn("go:" + back, "hd-back", ic("back", 24), ' aria-label="Back"') : ""}
      <h2 class="h28 hd-t">${title}</h2>${tools}
    </header>`;
  const closeBar = `<header class="hd hd--end">${btn("dismiss", "ib", ic("close", 24), ' aria-label="Close"')}</header>`;

  // The tank. tone: water | low | stale.
  const tank = (level, { w = 116, h = 280, tone = "water", lines = null, live = false } = {}) => `
    <div class="tank tank--${tone}" style="width:${w}px;height:${h}px">
      <i class="tank-water"${live ? ' data-v="water"' : ""} style="height:${level}%"></i>
      ${lines ? lines.map((p) => `<i class="tank-line" style="bottom:${p}%"></i>`).join("") : ""}
    </div>`;

  const toggle = (on, act = "", name = "") => (act ? btn("flip:" + act, "tg" + (on ? " on" : ""), "<i></i>", ` role="switch" aria-checked="${!!on}" aria-label="${name}"`) : `<span class="tg${on ? " on" : ""}"><i></i></span>`);
  const seg = (items, on, act, name) => `<div class="seg" role="group" aria-label="${name}" style="--n:${items.length}">${items.map((l) => btn(act + ":" + l, l === on ? "on" : "", l, ` aria-pressed="${l === on}"`)).join("")}</div>`;
  // The tank switch: one tab per tank, each with its own small level, so the other tank is
  // readable before it is opened. A home with one tank doesn't get the row.
  const tankTabs = (s) => `<div class="seg seg--tank" role="group" aria-label="Tank" style="--n:2">${Object.keys(TANKS).map((k) => {
    const lv = k === "sump" ? s.sump : s.level;
    return btn("tank:" + k, k === s.tank ? "on" : "", `<i class="tk${(s.stale || s.offline) ? " tk--stale" : ""}" aria-hidden="true"><b${k === "overhead" ? ' data-v="water"' : ""} style="height:${lv}%"></b></i>${TANKS[k].name}`, ` aria-pressed="${k === s.tank}"`);
  }).join("")}</div>`;
  const stopPill = (label = "Stop", cls = "") => btn("stop", "stop" + (cls ? " " + cls : ""), stopSq + label);

  const next = (s) => {
    if (s.motor) return `Stops at ${s.hi}%, in <span data-v="eta">${mins(s)}</span> min`;
    if (s.paused) return "No fills until you resume";
    if (s.mode === "Manual") return `Alerts you below ${s.lo}%`;
    return `Next fill starts at ${s.lo}%`;
  };
  const hero = (s, h = 280) => {
    const sump = s.tank === "sump", lv = sump ? s.sump : s.level, cap = TANKS[s.tank].cap;
    const stale = s.stale || s.offline, low = !sump && !stale && lv < s.lo;
    const fresh = s.offline ? "Last update 9:12 AM" : s.stale ? "Last reading 7:40 AM" : "Live";
    const inner = `${tank(lv, { h, tone: stale ? "stale" : low ? "low" : "water", lines: sump ? null : [s.hi, s.lo], live: !sump })}
      <span class="read">
        <span class="num${stale ? " dim" : ""}"><span${sump ? "" : ' data-v="pct"'}>${Math.round(lv)}</span><small>%</small></span>
        <span class="lead"><span${sump ? "" : ' data-v="lit"'}>${nf((lv / 100) * cap)}</span> of ${nf(cap)} L</span>
        ${stale ? "" : `<span class="sub">${sump ? "Enough for one full refill" : next(s)}</span>`}
        <span class="meta fresh${stale ? " stale" : ""}"><i></i>${fresh}</span>
      </span>`;
    return sump ? `<section class="hero">${inner}</section>` : `<button type="button" class="hero" data-act="go:range"><span class="vh">Overhead tank, </span>${inner}<span class="vh">. Change the fill range</span></button>`;
  };

  // The motor panel. Lime only while it runs, with Stop inside it.
  const motorPanel = (s) => (s.motor
    ? `<section class="motor"><div><p class="lead">Motor running</p><p class="m-sub">${s.mode} · <span class="timer" data-v="timer">${clock(s.ran)}</span></p></div>${stopPill()}</section>`
    : `<section class="motor motor--off"><div><p class="lead">Motor off</p><p class="m-sub">${s.paused ? "Automatic is paused" : s.mode === "Manual" ? "Manual, until you switch back" : s.mode}</p></div>${s.paused ? btn("resume", "stop", "Resume") : btn("start", "stop", "Start")}</section>`);

  const tile = (act, k, v) => btn(act, "tile", `<span><span class="sub">${k}</span><span class="lead">${v}</span></span>${ic("next", 20)}`);
  const tiles = (s) => `<div class="tiles">${tile("go:range", "Fill range", `<span>${s.lo} to ${s.hi}%</span>`)}${tile("go:usage", "This week", "5,840 L")}</div>`;
  const row = (t, sub, end) => `<div class="grp-r"><div><p class="lead">${t}</p>${sub ? `<p class="sub">${sub}</p>` : ""}</div>${end}</div>`;
  const flips = (s, rows) => `<section class="grp">${rows.map(([k, t, sub]) => row(t, sub, toggle(s[k], k, t))).join("")}</section>`;
  const facts = (rows) => `<dl class="facts">${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>`;

  // ---------- the screens ----------
  const V = {};
  const homeTools = (s) => btn("bell", "ib" + (s.leak ? " dot" : ""), ic("bell", 22), ` aria-label="${s.leak ? "One new alert" : "Alerts"}"`) + btn("go:settings", "ib", ic("gear", 22), ' aria-label="Settings"');

  V.home = (s) => {
    const note = s.offline
      ? `<section class="note"><p class="lead">${ic("wifiOff", 20)}No internet</p><p class="sub">Automatic and the cut-offs run on the unit. On home Wi‑Fi, Stop still works.</p></section>`
      : s.stale
        ? `<section class="note note--low"><p class="lead">${ic("alert", 20)}Sensor not reporting</p><p class="sub">Automatic won’t start the motor until it’s back. The unit’s cut-offs still protect it.</p>${btn("sensor", "btn btn-p btn-sm", "Check sensor")}</section>`
        : "";
    return `${statusBar}${header("Home", { tools: homeTools(s) })}${tankTabs(s)}
      ${hero(s, note ? 196 : 280)}${note}
      ${motorPanel(s)}
      ${note ? "" : s.tank === "sump" ? `<section class="grp">${row("Town supply", "Usually fills the sump 6 to 8 AM", "")}</section>` : tiles(s)}
      ${tabBar("home")}`;
  };

  const RANGE_H = 380;
  const y = (p) => Math.round(RANGE_H * (1 - p / 100));
  // What a screen reader hears from a handle. The two levels stay 15 points apart.
  const handle = (s, k) => ({ "aria-valuemin": k === "hi" ? s.lo + 15 : 10, "aria-valuemax": k === "hi" ? 95 : s.hi - 15, "aria-valuenow": s[k], "aria-valuetext": `${s[k]} percent, ${nf(of(s[k]))} litres` });
  V.range = (s) => `${statusBar}${header("Fill range", { back: "home" })}
    <section class="range" style="height:${RANGE_H}px">
      ${tank(s.level, { w: 150, h: RANGE_H, live: true })}
      ${[["hi", "Stop at"], ["lo", "Start at"]].map(([k, l]) => `
      <span class="hdl" data-h="${k}" role="slider" tabindex="0" aria-orientation="vertical" aria-label="${l}" ${Object.entries(handle(s, k)).map(([a, v]) => `${a}="${v}"`).join(" ")} style="top:${y(s[k])}px"><i></i></span>
      <div class="hl" data-hl="${k}" style="top:${y(s[k]) - 24}px"><p class="meta">${l}</p><p class="lead"><b class="rv">${s[k]}%</b> <span>${nf(of(s[k]))} L</span></p></div>`).join("")}
    </section>
    <p class="sub" data-v="range">${rangeLine(s)}</p>
    ${btn("save", "btn btn-p", "Save range")}
    ${tabBar("home")}`;
  const rangeLine = (s) => `Each fill moves ${nf(of(s.hi - s.lo))} L in about ${fillMins(s)} minutes.`;

  V.motor = (s) => `${statusBar}${header("Motor")}
    ${s.motor ? `<section class="motor motor--xl">
      <p class="lead">Running · ${s.mode}</p>
      <p class="num timer" data-v="timer">${clock(s.ran)}</p>
      <p class="m-sub">Stops at ${s.hi}%, in <span data-v="eta">${mins(s)}</span> min</p>
      <span class="prog"><i data-v="prog" style="width:${prog(s)}%"></i></span>
      ${stopPill("Stop motor", "stop--wide")}
    </section>` : `<section class="motor motor--xl motor--off">
      <p class="lead">Off · ${s.paused ? "Automatic paused" : s.mode}</p>
      <p class="m-sub">${s.paused ? "It won’t start until you resume." : s.mode === "Manual" ? "It stays off until you start it or switch back." : `It starts when the tank reaches ${s.lo}%.`}</p>
      ${s.paused ? btn("resume", "stop stop--wide", "Resume Automatic") : btn("start", "stop stop--wide", "Start motor")}
    </section>`}
    <div class="stats">${[[s.motor ? FLOW : 0, "L/min", "Flow"], [s.motor ? KW : 0, "kW", "Power"], [`<span data-v="cost">${cost(s.ran)}</span>`, "", s.motor ? "This run" : "Last run"]].map(([n, u, k]) => `<div><p class="h28">${n}${u ? `<small> ${u}</small>` : ""}</p><p class="meta">${k}</p></div>`).join("")}</div>
    ${flips(s, [["dry", "Dry-run protection", "Cuts power if the sump runs empty"]])}
    ${tabBar("motor")}`;
  const prog = (s) => Math.min(100, Math.max(2, ((s.level - s.lo) / (s.hi - s.lo)) * 100)).toFixed(1);

  const MODES = {
    Automatic: (s) => `<section class="how"><p class="lead">Keeps the tank between your two levels.</p>${facts([[`Below ${s.lo}%`, "the motor starts"], [`At ${s.hi}%`, "the motor stops"], ["Sensor quiet", "it waits, and tells you"]])}</section>
      ${flips(s, [["eco", "Eco", "Only fills at off-peak hours"], ["boost", "Boost", "Fills at the maximum rate"], ["quiet", "Quiet hours", "No motor from 9 PM to 1 AM"]])}`,
    Manual: (s) => `<section class="how"><p class="lead">You start it, you stop it.</p>${facts([[`Below ${s.lo}%`, "you get an alert"], ["Dry or hot", "the unit cuts power"], ["Otherwise", "nothing moves on its own"]])}</section>${motorPanel(s)}`,
    Smart: (s) => `<section class="how"><p class="sub">You’ll reach ${s.lo}% at</p><p class="h28">4:10 PM tomorrow</p><p class="meta">Learned from 34 days · 92% confident</p></section>
      <section class="note"><p class="sub">Tonight’s plan</p><p class="lead">Fill from 1:40 to 2:00 AM</p><p class="sub">After quiet hours, on the off-peak tariff. 38% cheaper than filling now.</p></section>
      ${flips(s, [["shift", "Let Smart move fill times", "Never into your quiet hours"]])}`,
  };
  V.modes = (s) => `${statusBar}${header("Modes")}
    ${seg(["Automatic", "Manual", "Smart"], s.mode, "mode", "Mode")}
    ${MODES[s.mode](s)}
    ${tabBar("modes")}`;

  V.low = (s) => `${statusBar}${closeBar}
    <div class="center">${tank(22, { w: 124, h: 270, tone: "low", lines: [s.hi, s.lo] })}</div>
    <h2 class="h28 c">Water is low</h2>
    <p class="sub c">22% left, 440 L. You’re in Manual, so the motor hasn’t started.</p>
    <div class="actions">
      ${btn("start", "btn btn-p", "Start motor")}
      ${btn("later", "btn btn-s", "Remind me in 15 minutes")}
      ${btn("auto", "btn-t", "Switch to Automatic")}
    </div>${homeBar}`;

  // Every run says what it cost and what started it (minutes x 0.75 kW x ₹8 a unit).
  const RUNS = [
    ["Friday, 1:40 AM", "33 min · 1,300 L · ₹3.25", "Automatic, at 25%"],
    ["Wednesday, 7:10 PM", "12 min · 480 L · ₹1.20", "By hand, at the unit"],
    ["Tuesday, 6:38 AM", "33 min · 1,300 L · ₹3.25", "Automatic, at 25%"],
  ];
  // Litres a day, Sunday to today (Saturday morning). They add up to the 5,840 L above.
  const DAYS = [860, 920, 780, 980, 840, 1040, 420];
  V.usage = (s) => `${statusBar}${header("Usage")}
    <section class="use"><p class="sub">This week</p><p class="num">5,840<small> L</small></p><p class="sub">1.8 units of electricity, ₹14.60</p></section>
    <div class="ch" role="img" aria-label="Litres a day: ${DAYS.map((v, i) => ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "today so far"][i] + " " + nf(v)).join(", ")}">${DAYS.map((v, i) => `<span${i === 6 ? ' class="on"' : ""}><i style="height:${Math.round(v / 16)}px"></i><b>${"SMTWTFS"[i]}</b></span>`).join("")}</div>
    <p class="lead sec">Recent runs</p>
    <section class="grp">${(s.runs || []).concat(RUNS).slice(0, 3).map(([t, a, b]) => `<div class="grp-r run"><div><p class="lead">${t}</p><p class="sub">${a}</p><p class="sub">${b}</p></div></div>`).join("")}</section>
    ${tabBar("usage")}`;

  // The installed kit has no inlet valve, so the alert offers what it can do.
  const leakChart = `<svg viewBox="0 0 300 110" width="100%" aria-hidden="true"><path d="M4 18 H296" style="stroke:var(--ink-3)" stroke-width="2" stroke-dasharray="6 6" fill="none"/><path d="M4 18 C70 20 110 30 160 48 S250 78 296 88" style="stroke:var(--crit)" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
  V.leak = () => `${statusBar}${closeBar}
    <h2 class="h28 h28--up">Possible leak</h2>
    <p class="sub">The tank lost 42 L overnight while every tap was closed.</p>
    <section class="chart">
      <div class="chart-w"><span class="lbl lbl--exp">Expected</span>${leakChart}<span class="lbl lbl--act">−42 L</span></div>
      <div class="chart-t"><span>1:00 AM</span><span>5:00 AM</span></div>
    </section>
    <div class="actions">
      ${btn("pause", "btn btn-p", "Pause automatic filling")}
      ${btn("us", "btn btn-s", "That was us")}
      <p class="meta c">Smart learns from either answer.</p>
    </div>${homeBar}`;

  V.settings = (s) => `${statusBar}${header("Settings", { back: "home" })}
    <p class="meta grp-h">Appearance</p>
    ${seg(["System", "Dark", "Light"], s.appearance, "look", "Appearance")}
    <p class="meta grp-h">This home</p>
    <section class="grp">${[["Tanks and sensors", "Overhead and sump"], ["Members", "Who can start and stop the motor"], ["Matter", "Apple Home, Alexa, Google Home"], ["Language and text size", "English, follows your phone"]].map(([t, sub]) => row(t, sub, ic("next", 20))).join("")}</section>
    ${tabBar("home")}`;

  // Outside the app: the Live Activity on the Lock Screen, and the Dynamic Island.
  V.lock = (s) => `${statusBar}
    <div class="lk-t"><span class="lk-i">${ic("lock", 20)}</span><p class="lk-d">Saturday 14 February</p><p class="lk-c">9:41</p></div>
    <section class="la">
      <button type="button" class="la-o" data-act="go:home"><span class="vh">Open H2o Connect, </span>${tank(s.level, { w: 40, h: 72, live: true })}
        <span><span class="h28"><span data-v="pct">${Math.round(s.level)}</span>%</span><span class="m-sub">${s.motor ? `Stops in <span data-v="eta">${mins(s)}</span> min` : "Motor off"}</span></span></button>
      ${s.motor ? stopPill() : btn("start", "stop stop--go", "Start")}
    </section>
    ${homeBar}`;
  const island = (kind, s) => ({
    compact: `<div class="di di--c"><i class="di-t"><b style="height:${s.level}%"></b></i><span class="di-e">${mins(s)} min</span></div>`,
    open: `<div class="di di--o"><div class="di-r">${tank(s.level, { w: 40, h: 72 })}<span><span class="h28">${Math.round(s.level)}%</span><span class="m-sub">Stops at ${s.hi}%, in ${mins(s)} min</span></span></div>${stopPill("Stop motor", "stop--wide")}</div>`,
    low: `<div class="di di--o"><div class="di-r">${tank(22, { w: 40, h: 72, tone: "low" })}<span><span class="h28">Water is low</span><span class="m-sub">22% left. The motor is off.</span></span></div><div class="di-b">${btn("later", "btn btn-s btn-sm", "Later")}${btn("start", "btn btn-p btn-sm", "Start motor")}</div></div>`,
  }[kind]);

  const screen = (s) => V[s.screen](s);
  const cls = (s) => "scr scr--" + s.screen + (s.theme === "light" ? " light" : "");

  return { state, screen, cls, island, tank, toggle, seg, tankTabs, motorPanel, stopPill, btn, ic, TANKS, FLOW, KW, RATE, RANGE_H, y, nf, of, mins, clock, cost, prog, rangeLine, handle };
});

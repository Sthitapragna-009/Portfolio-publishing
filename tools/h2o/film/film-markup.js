// The walkthrough film's markup, as it was in build-h2o.js. Off the page until the film is
// reworked for the current screens. It expects the helpers e and A, and the screens of commit 8f0be98.
const FILM_APP_CSS = `
:host{position:absolute;inset:0;display:block;overflow:hidden;background:#09090b;font-family:Archivo,system-ui,sans-serif;color:#f4f6fa;-webkit-font-smoothing:antialiased}
.app{position:absolute;left:0;top:0;width:360px;height:779px;overflow:hidden;transform-origin:0 0;transform:scale(var(--k,1));background:#09090b}
.app>.scr{position:absolute;left:0;top:0;visibility:hidden;transform-origin:50% 50%}
.scr::after{content:"";position:absolute;inset:0;z-index:30;background:#000;opacity:var(--dim,0);pointer-events:none}
.seg{position:relative}.seg span{position:relative;z-index:1}.seg span.on{background:none}
.seg-k{position:absolute;top:4px;left:4px;height:44px;width:calc((100% - 16px)/3);border-radius:22px;background:#cbf848;transform:translateX(calc(var(--i,0) * (100% + 4px)))}
.spl{position:absolute;inset:0;z-index:1800;display:grid;place-items:center;background:#09090b}
.spl img{width:96px;height:96px;border-radius:22px}
.nb{position:absolute;left:10px;right:10px;top:50px;z-index:1500;display:flex;gap:12px;padding:12px 14px;border-radius:22px;background:#26282e;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08),0 12px 30px rgba(0,0,0,.5);visibility:hidden}
.nb img{flex:none;width:38px;height:38px;border-radius:9px}
.nb div{flex:1;min-width:0}
.nb-h{display:flex;justify-content:space-between;font:500 12px/1 Archivo;letter-spacing:.02em;color:#99a1ae}
.nb-t{margin-top:6px;font:600 15px/1.25 Archivo}
.nb-b{font:400 14px/1.3 Archivo;color:#c3c8d0}
.tst{position:absolute;left:50%;top:58px;z-index:1500;display:flex;align-items:center;gap:10px;height:46px;padding:0 16px 0 9px;border-radius:23px;background:#f4f6fa;color:#0d0e11;font:600 14px/1 Archivo;white-space:nowrap;box-shadow:0 12px 30px rgba(0,0,0,.5);visibility:hidden}
.tst i{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#cbf848}
.tst b{margin-left:6px;color:#1d4ed8}
.tch{position:absolute;left:0;top:0;z-index:2000;width:46px;height:46px;margin:-23px 0 0 -23px;pointer-events:none;opacity:0}
.tch i,.tch b{position:absolute;inset:0;border-radius:50%}
.tch i{background:rgba(255,255,255,.32);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.75),0 4px 14px rgba(0,0,0,.4)}
.tch b{box-shadow:inset 0 0 0 2px rgba(255,255,255,.8);opacity:0}
`;
const nb = (k, title, body) => `<div class="nb" data-k="${k}"><img src="${A}app-icon.svg" alt="" width="38" height="38" /><div><p class="nb-h"><span>H2O CONNECT</span><span>now</span></p><p class="nb-t">${title}</p><p class="nb-b">${body}</p></div></div>`;
const filmApp = `<template data-app><style>${SCREENS.css}${FILM_APP_CSS}</style><div class="app">
${SCREENS.ORDER.map((k) => `<div class="scr${SCREENS.S[k].cls ? " " + SCREENS.S[k].cls : ""}" data-k="${k}">${appIcon(SCREENS.S[k].body)}</div>`).join("\n")}
${nb("low", "Water is low", "Overhead tank at 22%. The motor is off.")}
${nb("leak", "Possible leak", "42 L lost overnight while every tap was closed.")}
<p class="tst"><i><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0d0e11" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></i>Automatic filling paused<b>Resume</b></p>
<div class="spl"><img src="${A}app-icon.svg" alt="" width="96" height="96" /></div>
<span class="tch"><i></i><b></b></span>
</div></template>`;

// Headlines, one per beat: [kicker, lines, sub]. Times live in film.js.
const BEATS = [
  ["H2o Connect", ["A tank you can see.", "A pump you can stop."], "The app for a retrofit kit on rooftop tanks, now in about 100 homes."],
  ["Decision 1 · Home", ["The tank comes", "before anything else."], "Level in percent and litres, how fresh the reading is, and what the motor is doing."],
  ["Decision 4 · Fill range", ["Two levels,", "set on the tank."], "Drag either handle. Every level reads in percent and in litres."],
  ["Decision 2 · Motor", ["Stop. One tap.", "No dialog."], "“Running” is confirmed by current draw, and Stop never asks twice."],
  ["Alerts", ["It asks", "before it acts."], "In Manual, a low tank gets a warning and an offer. The choice stays with you."],
  ["Modes", ["Three modes,", "one tap apart."], "Automatic fills between your two levels. Smart plans around tariffs and your quiet hours."],
  ["Usage", ["Every run", "leaves a receipt."], "Litres and electricity side by side, with what each run cost and what started it."],
  ["Decision 3 · Leak", ["Evidence first.", "Then a choice."], "The only alert that interrupts shows what Smart saw before it asks anything."],
  ["Decision 5 · Failsafes", ["Built for", "the bad day."], "Sensor silent: Automatic holds off. Internet down: the unit runs on its own, and Stop still works at home."],
  ["The whole app", ["Ten screens, one tank."], ""],
  ["A product by Dwaj‑Tech", ["H2o Connect"], "Shows what the pump is about to do, proves what it did, and hands control back in one tap."],
];
// Big outlined figures behind the phone, one per chapter; film.js counts them up.
const NUMS = 8;
const DROP = '<path d="M12 2.5c-.6 3-2.4 5.7-4.7 7.6C5.6 11.6 4.6 13.5 4.6 15.6a7.4 7.4 0 0 0 14.8 0c0-2.1-1-4-2.7-5.5C14.4 8.2 12.6 5.5 12 2.5z" fill="currentColor"/>';
const beat = ([k, lines, sub], i) => `<div class="mg-beat" data-b="${i}"><p class="mg-k">${e(k)}</p><p class="mg-h">${lines.map((l) => `<span class="mg-l">${l.split(" ").map((w) => `<span class="mg-w"><span>${e(w)}</span></span>`).join(" ")}</span>`).join("")}</p><p class="mg-p">${e(sub)}</p></div>`;
// Details that lift out of the phone: [kicker, title, sub].
const CALLOUTS = [
  ["Fresh reading", "Live · updated 9:41", "Every number says how old it is."],
  ["Both levels", "90% · 1,800 L", "25% · 500 L"],
  ["Stopped", "Under 200 ms", "The relay answers that fast. Manual until you switch back, and the wall switch always wins."],
  ["Smart", "Learned from 34 days", "92% confident. Tonight’s fill waits until after quiet hours."],
  ["Receipt", "18 min · 720 L · ₹1.80", "Started at 25%"],
  ["What Smart saw", "−42 L overnight", "Every tap was closed."],
];
const callout = ([k, t, s], i) => `<div class="mg-co" data-c="${i}"><i class="mg-co-line"></i><p class="mg-co-k">${e(k)}</p><p class="mg-co-t">${e(t)}</p><p class="mg-co-s">${e(s)}</p></div>`;

const ic = (d, cls) => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I_VOL = '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/>';
const FILM_CH = [["Home", 0, 9.5], ["Range", 9.5, 16], ["Stop", 16, 23.5], ["Alerts", 23.5, 28.5], ["Modes", 28.5, 35], ["Usage", 35, 41.5], ["Leak", 41.5, 50], ["Failsafes", 50, 57], ["The app", 57, 70]];
const film = `
        <header class="h2-head h2-head--solo" id="s-film">
          <div>
            <h2 class="h2-title">See it in motion</h2>
            <p class="h2-intro">${e("Seventy seconds of the app in use: the tank, the fill range, Stop, the alerts, the three modes, usage, the leak alert and the two failure states.")}</p>
          </div>
        </header>
        <div class="h2-card mo mg reveal" data-film>
          <p class="sr-only">${e("Animated walkthrough of the H2o Connect app on a phone. The app opens on Home and the tank fills to 78%, 1,560 of 2,000 litres, with a live reading. A tap on the tank opens the fill range, where both levels are dragged to 90% and 25%, shown in litres too. On the Motor tab, one tap on Stop stops the motor with no confirmation and the app says it stays in Manual. A low water notification opens the alert, which offers to start the motor and to switch to Automatic. In Modes, a tap on Smart shows its prediction, learned from 34 days, and tonight’s off-peak plan. Usage shows the week’s water and electricity and every motor run with its cost and what started it. A possible leak notification opens the alert: the chart of expected and actual levels comes first, then 42 litres lost overnight, then two choices, and pausing automatic filling shows a toast with Resume. Home then shows Sensor not reporting and No internet, and all ten screens turn together in an arc before the end card.")}</p>
          <div class="mo-stage">
            <div class="mg-vis" aria-hidden="true">
              <svg class="mg-water" preserveAspectRatio="none"><path class="mg-wave mg-wave--b" /><path class="mg-wave mg-wave--f" /></svg>
              ${Array.from({ length: NUMS }, (_, i) => `<p class="mg-num" data-n="${i}"></p>`).join("")}
              <svg class="mg-drop" viewBox="0 0 24 24">${DROP}</svg><i class="mg-rip"></i>
              <div class="mg-type">${BEATS.map(beat).join("")}</div>
              ${CALLOUTS.map(callout).join("")}
              <div class="mg-wall">${SCREENS.ORDER.map((k) => `<div class="mg-card"><img src="${A}screen-${k}.jpg" alt="" width="720" height="1558" loading="lazy" decoding="async" /></div>`).join("")}</div>
              <div class="mg-phone"><div class="mg-screen"><div class="mg-app"></div></div><i class="mg-island"></i></div>
            </div>
          </div>
          ${filmApp}
          <div class="mo-bar">
            <button class="mo-play" type="button" aria-label="Play walkthrough"><svg class="mo-i-play" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/></svg><svg class="mo-i-pause" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/></svg></button>
            <div class="mo-chs">${FILM_CH.map(([l, a, b]) => `<button class="mo-ch" type="button" style="flex-grow:${(b - a).toFixed(1)}" aria-label="Jump to ${l}"><span class="mo-ch-track"><i></i></span><span class="mo-ch-l">${l}</span></button>`).join("")}</div>
            <button class="mo-snd" type="button" aria-pressed="false" aria-label="Turn sound on">${ic(I_VOL + '<path d="m22 9-6 6"/><path d="m16 9 6 6"/>', "mo-i-off")}${ic(I_VOL + '<path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>', "mo-i-on")}</button>
          </div>
        </div>`;

// Builds projects/h2o-connect.html. All copy, data and markup of the case study live here.
//
// The story: the hero, the live prototype, then the design and decision journey. Its stops are
// the chapters (Frame, Kit, Design, Install, Review, Today), and every chapter opens with the same
// lettered dot, so a reader always knows where they are. Visuals lead and copy is a caption.
// Each fact is told once, in the chapter it belongs to.
//
// Research was desk research; the kit and app are installed in about 100 homes.
// The screens come from tools/h2o/build-screens.js, which draws the same app as the prototype.
// The nav, lightbox, footer and theme toggle are lifted from pathang-mobility.html.
const fs = require("fs");
const path = require("path");
const SITE = path.resolve(__dirname, "../..");
const PAGE = SITE + "/projects/h2o-connect.html";
const src = fs.readFileSync(SITE + "/projects/pathang-mobility.html", "utf8");

// Text escape. Straight apostrophes become typographic ones; quotation marks
// are written as “ ” in the copy itself.
const e = (s) => String(s)
  .replace(/&(?![a-z#0-9]+;)/gi, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/'/g, "\u2019");
const A = "../assets/h2o/";

// ---------- shell ----------
// The canonical link, share tags and structured data belong to this page, so they are kept from
// the page as it stands instead of being lifted from the donor.
const SEO = /<!-- seo:start -->[\s\S]*?<!-- seo:end -->/;
const seo = (fs.readFileSync(PAGE, "utf8").match(SEO) || [""])[0];
if (!seo.includes("/projects/h2o-connect.html")) throw new Error("projects/h2o-connect.html has lost its own SEO block; restore it before building");
const head = src.slice(0, src.indexOf("<main"))
  .replace(SEO, () => seo)
  .replace(/<title>[^<]*<\/title>/, "<title>H2o Connect — Domestic Water Management | Sthitapragna Kollepara</title>")
  .replace(/<meta name="description" content="[^"]*"/, () => '<meta name="description" content="' + seo.match(/og:description" content="([^"]*)"/)[1] + '"')
  .replace("<body>", '<body>\n  <a class="skip-link" href="#top">Skip to content</a>')
  .replace("family=Inter:wght@400;500;600;700", "family=Archivo:wght@400;500;600;700;800");
const tail = src.slice(src.indexOf("  <!-- ===================== LIGHTBOX"));

// ---------- helpers ----------
const sec = (inner) => `<section class="h2-block">${inner}</section>`;
const phone = (img, alt, attrs = ' loading="lazy"', cls = "", w = 720, h = 1558) => `<div class="iphone${cls ? " " + cls : ""}"><div class="iphone-bezel"><div class="iphone-screen"><img src="${A}${img}" alt="${e(alt)}" width="${w}" height="${h}" decoding="async"${attrs} /></div></div></div>`;
// Bento panels. "w6 h2 t12 m6": desktop columns (of 12), rows, tablet columns, phone columns.
const P = (spec, inner, mods = "") => {
  const v = { w: "--w", h: "--h", t: "--wt", m: "--wm" };
  const style = spec.split(" ").filter(Boolean).map((s) => `${v[s[0]]}:${s.slice(1)}`).join(";");
  return `<div class="p${mods.split(" ").filter(Boolean).map((m) => " p--" + m).join("")}" style="${style}">${inner}</div>`;
};
const bx = (panels, cls = "") => `<div class="bx reveal${cls ? " " + cls : ""}">${panels.join("")}</div>`;
const num = (n, u) => `<p class="p-n">${e(n)}${u ? `<small>${e(u)}</small>` : ""}</p>`;
const pt = (t) => `<h3 class="p-t">${e(t)}</h3>`;
const ps = (t) => `<p class="p-s">${e(t)}</p>`;
const cap = (t) => `<p class="vz-cap">${e(t)}</p>`;
const srcLine = (t) => `<p class="vz-src">${e(t)}</p>`;
const hwIco = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

// ---------- the chapters ----------
const CH = [
  ["frame", "F", "Frame", "A witness that can act", "The problem, the options I weighed, four rules"],
  ["kit", "K", "Kit", "Safety lives on the device", "Sonar on the lid, cut-offs in the unit"],
  ["design", "D", "Design", "Hierarchy first, colour last", "Wireframes, three directions, three decisions"],
  ["install", "I", "Install", "Into about 100 homes", "What it does for water and power"],
  ["review", "R", "Review", "34 problems, then a redesign", "Tabs for the tanks, and lime that works on light"],
  ["final", "T", "Today", "One app, two themes", "Phone, lock screen, watch and kitchen"],
];
const chapter = (k, title, intro) => {
  const [, letter, name] = CH.find((c) => c[0] === k);
  return `
        <header class="h2-head h2-head--solo" id="s-${k}">
          <div>
            <p class="ch ch--${k}"><i aria-hidden="true">${letter}</i>${name}</p>
            <h2 class="h2-title">${e(title)}</h2>
            ${intro ? `<p class="h2-intro">${e(intro)}</p>` : ""}
          </div>
        </header>`;
};
const plain = (id, title, intro) => `
        <header class="h2-head h2-head--solo" id="${id}">
          <div><h2 class="h2-title">${e(title)}</h2>${intro ? `<p class="h2-intro">${e(intro)}</p>` : ""}</div>
        </header>`;
// A part inside a chapter.
const part = (title, text) => `<div class="h2-part reveal"><h3>${e(title)}</h3>${text ? `<p>${e(text)}</p>` : ""}</div>`;

const journey = `
        <nav class="dj dj--six reveal" aria-labelledby="dj-h">
          <h2 class="dj-title" id="dj-h">The design and decision journey</h2>
          <ol class="dj-line">${CH.map(([k, letter, phase, decision, what]) => `
            <li class="dj-stop dj-stop--${k}">
              <a href="#s-${k}">
                <span class="dj-dot" aria-hidden="true">${letter}</span>
                <span class="dj-phase">${phase}</span>
                <span class="dj-decision">${e(decision)}</span>
                <span class="dj-what">${e(what)}</span>
              </a>
            </li>`).join("")}
          </ol>
        </nav>`;

// ---------- the final screens ----------
const F = [
  ["home", "Home", "The tank leads. Stop is always in reach.", "Home: Overhead and Sump tabs, the overhead tank at 78%, 1,560 of 2,000 litres, stopping at 90% in 6 minutes; the motor running on Automatic for 26 minutes 30 seconds with a Stop button; the fill range and this week's 5,840 litres"],
  ["sump", "Sump", "The second tank is one tap away.", "The Sump tab: 46%, 2,300 of 5,000 litres, enough for one full refill; the motor panel stays, and the town supply usually fills the sump from 6 to 8 AM"],
  ["range", "Fill range", "Drag both levels on the tank itself.", "Fill range: handles on the tank at stop 90%, 1,800 litres, and start 25%, 500 litres; each fill moves 1,300 litres in about 33 minutes; Save range"],
  ["motor", "Motor", "How long, how much, and Stop.", "Motor: running on Automatic for 26:30, stopping at 90% in 6 minutes, a full-width Stop motor button; 40 litres a minute, 0.75 kilowatts, 2.65 rupees this run; dry-run protection on"],
  ["modes", "Modes", "Three modes, one tap apart.", "Modes: Automatic selected, with what it does below 25%, at 90% and when the sensor is quiet; Eco and Boost off, quiet hours on from 9 PM to 1 AM"],
  ["smart", "Smart", "Says what it plans, and how sure it is.", "Smart: the tank reaches 25% at 4:10 PM tomorrow, learned from 34 days at 92% confidence; tonight's plan fills from 1:40 to 2:00 AM on the off-peak tariff"],
  ["usage", "Usage", "Every run has a cost and a cause.", "Usage: 5,840 litres and 1.8 units of electricity this week, a bar for each day, and recent runs with minutes, litres, cost and what started them"],
  ["low", "Water is low", "In Manual it warns, and waits for you.", "Low water alert: an orange tank at 22%, 440 litres left, with Start motor, Remind me in 15 minutes and Switch to Automatic"],
  ["leak", "Possible leak", "What it saw, then two choices.", "Possible leak: a chart of the expected and actual level overnight, 42 litres lost, then Pause automatic filling or That was us"],
  ["stale", "Sensor silent", "An old reading never looks live.", "Sensor not reporting: the tank in grey with its last reading at 7:40 AM; Automatic won't start the motor until the sensor is back; Check sensor"],
  ["offline", "No internet", "The unit carries on by itself.", "No internet: the tank in grey with its last update at 9:12 AM; Automatic and the cut-offs run on the unit, and Stop still works on home Wi-Fi"],
  ["settings", "Settings", "Dark, light, or follow the phone.", "Settings: Appearance set to System, Dark or Light; tanks and sensors, members, Matter, and language and text size"],
];
const altOf = (k) => F.find((f) => f[0] === k)[3];

// ---------- hero ----------
const hero = `
    <section class="section case-head h2-hero">
      <div class="wrap">
        <a class="case-back" href="../#work"><span aria-hidden="true">&larr;</span> All projects</a>
        <div class="h2-hero-grid">
          <div>
            <img class="h2-appicon reveal" src="${A}app-icon.svg" alt="H2o Connect app icon: a water drop inside a house, on a blue squircle" width="54" height="54" />
            <h1 class="h2-hero-title reveal" data-delay="1">H<sub>2</sub>O Connect</h1>
            <p class="h2-statement reveal" data-delay="2">A kit and an app for the water tank on the roof. It shows how full the tank is, runs the pump for you, and stops it in one tap.</p>
            <p class="h2-hero-go reveal" data-delay="3"><a class="btn btn-primary" href="#s-try">Try the app</a><a class="h2-hero-link" href="#s-final">See the final screens</a></p>
          </div>

          <div class="h2-phones reveal" data-delay="2">
            ${phone("app-leak.webp", altOf("leak"), "", "ph-smart")}
            ${phone("app-home.webp", altOf("home"), ' fetchpriority="high"', "ph-home")}
            ${phone("app-motor-light.webp", altOf("motor"), "", "ph-leak")}
          </div>
        </div>

        <dl class="case-meta reveal" data-delay="4">
          <div><dt>Role</dt><dd>Sole designer: research, app, design system, prototype</dd></div>
          <div><dt>Team</dt><dd>With Dwaj&#8209;Tech, who build the kit</dd></div>
          <div><dt>Timeline</dt><dd>6 weeks, 2026</dd></div>
          <div><dt>In use</dt><dd>About 100 homes</dd></div>
        </dl>
      </div>
    </section>`;

// ---------- the live prototype ----------
const secTry = sec(plain("s-try", "Try the app", "It's the real interface, running on sample data. Tap, drag, or break something and see what it says.") + `
        <div class="lp reveal">
          <iframe src="../prototypes/h2o/index.html?embed" title="H2o Connect, live prototype" loading="lazy"></iframe>
          <p class="lp-open"><a href="../prototypes/h2o/index.html" target="_blank" rel="noopener">Open it in its own tab</a></p>
        </div>`) + sec(journey);

// ---------- visualizations ----------
// They sit on dark panels, so their colours are the app's dark palette.
const V = { ink: "#f9f9f9", dim: "#a9abb0", faint: "#6c7079", water: "#2f6aff", lime: "#cbf848", low: "#ffa53d", crit: "#ff4d5e", line: "rgba(249,249,249,0.14)" };

// A day of water: the two hours it arrives, and what the pump keeper does in them.
const dayChart = (() => {
  const W = 1000, x = (h) => 40 + (h / 24) * 920;
  const ticks = [0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => `<text x="${x(h)}" y="196" text-anchor="middle" font-size="15" fill="${V.dim}">${h === 0 || h === 24 ? "12 AM" : h === 12 ? "12 PM" : h < 12 ? h + " AM" : h - 12 + " PM"}</text><line x1="${x(h)}" y1="150" x2="${x(h)}" y2="164" stroke="${V.line}" stroke-width="2"/>`).join("");
  const ev = (h, y, text, col, anchor = "start") => `<line x1="${x(h)}" y1="${y + 8}" x2="${x(h)}" y2="118" stroke="${col}" stroke-width="2" stroke-dasharray="3 4"/><circle cx="${x(h)}" cy="118" r="6" fill="${col}"/><text x="${x(h) + (anchor === "start" ? 10 : -10)}" y="${y}" text-anchor="${anchor}" font-size="17" font-weight="600" fill="${V.ink}">${e(text)}</text>`;
  return `<svg class="vz-svg" viewBox="0 0 ${W} 210" role="img" aria-label="A typical day: piped water arrives for about two hours in the morning. In that window someone switches the pump on, climbs up to check the tank, and either it overflows or they switch off early. For the other 22 hours the tank is the only water." font-family="Archivo, system-ui, sans-serif">
    <rect x="${x(0)}" y="104" width="${x(24) - x(0)}" height="28" rx="14" fill="rgba(249,249,249,0.06)"/>
    <rect x="${x(6)}" y="104" width="${x(8) - x(6)}" height="28" rx="14" fill="${V.water}"/>
    <text x="${x(8) + 16}" y="124" font-size="16" fill="${V.dim}">The other 22 hours, the tank is all the water there is</text>
    ${ev(6, 30, "Pump on", V.ink)}${ev(6.7, 58, "Climbs up to check", V.ink)}${ev(7.9, 86, "Overflow, or off too early", V.low)}
    ${ticks}
  </svg>`;
})();

const optionGrid = (() => {
  const rows = [["Shows the level", 0, 0, 1], ["Says what it will do", 0, 0, 1], ["Proves what it did", 0, 0, 1], ["Stops in one tap", 1, 0, 1]];
  const mark = (v) => `<i class="og-m${v ? " og-m--on" : ""}" role="img" aria-label="${v ? "Yes" : "No"}"></i>`;
  return `<div class="og" role="table" aria-label="What each option shows">
    <div class="og-r og-h" role="row"><span role="columnheader"><span class="sr-only">What it does</span></span><span role="columnheader">A remote</span><span role="columnheader">An automatic box</span><span role="columnheader" class="og-win">H2o</span></div>
    ${rows.map(([t, a, b, c]) => `<div class="og-r" role="row"><span role="rowheader">${t}</span><span role="cell">${mark(a)}</span><span role="cell">${mark(b)}</span><span role="cell" class="og-win">${mark(c)}</span></div>`).join("")}
  </div>`;
})();

// Steps between two moments, before and after a decision.
const steps = (rows) => `<div class="ss">${rows.map(([name, items, total, win]) => `<div class="ss-r${win ? " ss-r--win" : ""}"><p class="ss-n">${e(name)}</p><div class="ss-t">${items.map((t, i) => `<span class="ss-b${i === items.length - 1 ? " ss-b--end" + (win ? " ss-b--lime" : "") : ""}">${e(t)}</span>`).join('<span class="ss-a" aria-hidden="true"></span>')}</div>${total ? `<p class="ss-x">${e(total)}</p>` : ""}</div>`).join("")}</div>`;

// Decision 4: one reading, three ways, with the two levels.
const tankDiagram = (() => {
  const T = { x: 60, y: 20, w: 150, h: 360 }, lv = (p) => T.y + T.h * (1 - p / 100);
  const lead = (p, big, small, col) => `<line x1="${T.x + T.w + 8}" y1="${lv(p)}" x2="${T.x + T.w + 48}" y2="${lv(p)}" stroke="${col}" stroke-width="2"/><text x="${T.x + T.w + 58}" y="${lv(p) + 7}" font-size="22" font-weight="700" fill="${V.ink}">${big}</text><text x="${T.x + T.w + 58}" y="${lv(p) + 32}" font-size="16" fill="${V.dim}">${small}</text>`;
  return `<svg class="vz-svg vz-tank" viewBox="0 0 560 400" role="img" aria-label="A tank at 78 percent: 1,560 of 2,000 litres, stopping in 6 minutes. The motor stops at 90 percent, 1,800 litres, and starts at 25 percent, 500 litres." font-family="Archivo, system-ui, sans-serif">
    <defs><clipPath id="vzTank"><rect x="${T.x}" y="${T.y}" width="${T.w}" height="${T.h}" rx="30"/></clipPath></defs>
    <rect x="${T.x}" y="${T.y}" width="${T.w}" height="${T.h}" rx="30" fill="#1b1e24"/>
    <rect x="${T.x}" y="${lv(78)}" width="${T.w}" height="${T.y + T.h - lv(78)}" fill="${V.water}" clip-path="url(#vzTank)"/>
    <line x1="${T.x}" y1="${lv(90)}" x2="${T.x + T.w}" y2="${lv(90)}" stroke="${V.ink}" stroke-width="2" stroke-dasharray="6 6"/>
    <line x1="${T.x}" y1="${lv(25)}" x2="${T.x + T.w}" y2="${lv(25)}" stroke="${V.ink}" stroke-width="2" stroke-dasharray="6 6"/>
    ${lead(90, "Stops at 90%", "1,800 L", V.dim)}
    <line x1="${T.x + T.w + 8}" y1="${lv(78) + 4}" x2="${T.x + T.w + 48}" y2="${lv(78) + 4}" stroke="${V.water}" stroke-width="2"/>
    <text x="${T.x + T.w + 58}" y="${lv(78) + 52}" font-size="64" font-weight="700" fill="${V.ink}" letter-spacing="-2">78%</text>
    <text x="${T.x + T.w + 58}" y="${lv(78) + 84}" font-size="20" font-weight="600" fill="${V.ink}">1,560 of 2,000 L</text>
    <text x="${T.x + T.w + 58}" y="${lv(78) + 110}" font-size="18" fill="${V.dim}">Stops in 6 min</text>
    ${lead(25, "Starts at 25%", "500 L", V.dim)}
  </svg>`;
})();

// Decision 5: what the review found, and what happened to it.
const issueBar = (() => {
  const segs = [["Major", 4, V.crit], ["Moderate", 17, V.low], ["Minor", 13, "#6c7079"]], total = 34;
  return `<div class="ib" role="img" aria-label="34 issues: 4 major, 17 moderate, 13 minor">
    <div class="ib-bar">${segs.map(([n, c, col]) => `<span style="flex:${c};background:${col}"></span>`).join("")}</div>
    <div class="ib-key">${segs.map(([n, c, col]) => `<p><i style="background:${col}"></i><b>${c}</b> ${n.toLowerCase()}</p>`).join("")}</div>
  </div>`;
})();

// ---------- F, frame ----------
const secFrame = sec(chapter("frame", "Water comes for two hours a day. Nobody can see the tank.", "Homes store it on the roof and pump it up by hand, with no gauge and no warning.") +
  bx([
    P("w12", `<div class="h2-scroll"><div class="vz-day">${dayChart}</div></div>` + cap("An example day.")),
    P("w4 t6", num("2", "hrs") + ps("of piped water a day in most town homes.") + srcLine("World Bank")),
    P("w4 t6", num("<6", "hrs") + ps("of supply a day in many Indian cities.") + srcLine("MIT Tata Center")),
    P("w4 t12", num("73.9", "%") + ps("of rural homes now have a tap at home.") + srcLine("Jal Jeevan Mission, 2024")),
    P("w7 t12", `<img class="p-img" src="${A}overflow-splash.jpg" alt="Water gushing over the rim of an overfilled storage tank" width="800" height="450" loading="lazy" decoding="async" /><p class="p-cap">Every overflow is water the home already paid to pump.</p>`, "photo"),
    P("w5 t12", `<p class="p-xl">${e("People climb up to check because nothing tells them what the tank is doing.")}</p>`, "blue"),
  ]) +
  part("So the app had to be a witness that can act", "The controllers on sale could start and stop a pump. None could say what it would do next, or prove what it had done.") +
  bx([P("w12", optionGrid)]) +
  `<ol class="pr reveal">${[
    ["State before controls", "Home never opens on a power button."],
    ["Every action leaves a receipt", "Nothing runs without a record."],
    ["Colour means something", "Lime is the running motor, and nothing else."],
    ["The wall switch always wins", "Nobody gets trapped in the app."],
  ].map(([t, r]) => `<li><h3>${t}</h3><p>${r}</p></li>`).join("")}</ol>`);

// ---------- K, kit ----------
const HOW = [
  ["Sense", '<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/>', "A sonar sensor under the lid reads the level. It never touches the water."],
  ["Decide", '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>', "The unit by the switch starts the motor at 25% and stops it at 90%."],
  ["Protect", '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>', "If the sump runs dry or the motor overheats, it cuts power in under 200 ms, without the internet."],
  ["Show", '<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>', "The app shows all of it, and can stop the motor from anywhere."],
];
const pin = (n, l, t) => `<span class="h2-pin" style="left:${l}%;top:${t}%">${n}</span>`;
const secKit = sec(chapter("kit", "It fits the tank, pump and switch a home already has", "The safety cut-offs live in the unit, not in the cloud or the phone, so they work when nothing else does.") +
  bx([
    P("w7 t12", `<ol class="hw-steps">${HOW.map(([t, d, p]) => `<li><span class="hw-ico">${hwIco(d)}</span><h3>${t}</h3><p>${e(p)}</p></li>`).join("")}</ol>`, "flat"),
    P("w5 t12", `<figure class="h2-proto-photo"><img src="${A}prototype-unit.webp" alt="Working prototype of the control unit: a white wall box with a small display reading level 75 percent, volume 748 litres and motor off, a Manual and Auto switch, a red ON and OFF button, and Powered by Dwaj Tech" width="1024" height="1024" loading="lazy" decoding="async" />${pin(1, 21.7, 50)}${pin(2, 45.7, 40)}${pin(3, 42, 60.5)}</figure>
      <ol class="kp"><li>Level and motor state, without a phone</li><li>Manual always wins, in hardware</li><li>A button that works with the router down</li></ol>`, "light photo kit"),
    P("w12", `<div class="p-strip">${[["20", "min", "to install"], ["1", "step", "needs an electrician"], ["0", "", "drilling or rewiring"]].map(([n, u, t]) => `<div>${num(n, u)}${ps(t)}</div>`).join("")}<div>${pt("Still to come")}${ps("A sensor for the sump, and an inlet valve.")}</div></div>`),
  ]));

// ---------- D, design ----------
const evPhone = (img, alt, capText, cls = "") => `<figure class="ev-phone${cls ? " " + cls : ""}">${phone(img, alt)}<figcaption>${e(capText)}</figcaption></figure>`;
// One decision: the claim, a drawing of the change, what it costs, and the screen it became.
const decision = (title, text, visual, cost, img, alt) => `
        <article class="dc reveal">
          <div class="dc-t"><h3>${e(title)}</h3><p>${e(text)}</p>${visual}<p class="dc-c"><b>The cost</b> ${e(cost)}</p></div>
          <div class="hw-phone">${phone(img, alt)}</div>
        </article>`;
const secDesign = sec(chapter("design", "Hierarchy first, colour last", "I settled what each screen says in grey, then tried three looks on it.") +
  `<div class="ev reveal">
          <div class="ev-step ev-step--wide"><figure class="ev-sheet"><img src="${A}wireframes.webp" alt="Six greyscale wireframes: Home, Fill range, Modes, Alert, Motor and History" width="2280" height="725" loading="lazy" decoding="async" /></figure></div>
          <div class="ev-step"><div class="ev-text"><h3>Three looks, one idea kept from each</h3><p>None of them worked whole.</p></div>
            <div class="ev-media"><div class="ev-row">${evPhone("exp-a.jpg", "Direction A, ambient dark: a glowing blue tank with motor, eco and boost cards", "From this, few colours")}${evPhone("exp-b.jpg", "Direction B, bento: saturated blue and lime blocks for overview, tank and weekly usage", "From this, clear blocks")}${evPhone("exp-c.jpg", "Direction C, platform native: a light iOS-style settings layout", "From this, plain labels")}</div></div></div>
        </div>` +
  part("Three decisions that shaped the app") +
  decision("Stop takes one tap", "People reach for Stop when something already looks wrong, so nothing should stand in the way.",
    steps([["With a dialog", ["Tap Stop", "Read", "Confirm", "Motor stops"], "3 actions"], ["In H2o", ["Tap Stop", "Motor stops"], "1 action", true]]),
    "A stray tap can stop the motor. Starting it again is one tap too.", "app-motor.webp", altOf("motor")) +
  decision("A leak alert shows its evidence first", "An alert that asks before it explains gets dismissed, or believed for no reason.",
    steps([["First version", ["Two buttons", "The chart"]], ["Now", ["The chart", "Two buttons"], "", true]]),
    "One more glance before you can answer. A wrong shut-off at 5 AM costs far more.", "app-leak.webp", altOf("leak")) +
  decision("Every level is in litres and minutes too", "Nobody fills a bucket in percent.", tankDiagram,
    "Three numbers where there was one, so they always sit together.", "app-range.webp", altOf("range")));

// ---------- I, install ----------
const secInstall = sec(chapter("install", "What it does in about 100 homes", "None of this is measured yet. The targets near the end say how I'll judge it.") +
  `<div class="im reveal">
    <div class="im-c im-c--water">
      <p class="im-k">${hwIco('<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>')}Water</p>
      <p class="im-n">Never past <b>90%</b></p>
      <p class="im-p">The motor stops at 1,800 of 2,000 litres, so the tank doesn't run over.</p>
      <ul class="im-l">
        <li><b>500 L</b><span>is where a refill starts, so the tank isn't left to run dry</span></li>
        <li><b>42 L</b><span>lost overnight sets off the leak alert, in the app's example</span></li>
      </ul>
    </div>
    <div class="im-c im-c--power">
      <p class="im-k">${hwIco('<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>')}Power</p>
      <p class="im-n"><b>20 to 40%</b> lower bills</p>
      <p class="im-p">An estimate for large facilities, from filling only when needed and at off-peak hours. Homes may differ.</p>
      <ul class="im-l">
        <li><b>₹3.25</b><span>for a full refill at ₹8 a unit: 33 minutes at 0.75 kW</span></li>
        <li><b>38%</b><span>less if tonight's fill waits for the off-peak tariff (the app's example)</span></li>
      </ul>
    </div>
  </div>`);

// ---------- R, review ----------
const IA = [
  ["home", "Home", "Tab 1", ["Overhead and Sump", "Level, litres, time left", "Stop", "Fill range"]],
  ["history", "Usage", "Tab 2", ["Litres and units", "Every run and its cost"]],
  ["motor", "Motor", "Tab 3", ["Start and stop", "Flow, power, cost", "Dry-run protection"]],
  ["modes", "Modes", "Tab 4", ["Automatic", "Manual", "Smart"]],
  ["settings", "Settings", "Gear on Home", ["Tanks and sensors", "Members", "Dark or light"], true],
];
const iaIcons = {
  home: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5c-.4 0-.8.2-1 .6C9.6 5.3 6 10.9 6 14a6 6 0 0 0 12 0c0-3.1-3.6-8.7-5-10.9-.2-.4-.6-.6-1-.6z"/></svg>',
  motor: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="13" r="7"/><path d="M12 13l3-3M12 3v3" stroke-linecap="round"/></svg>',
  modes: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 8h10M18 8h2M4 16h2M10 16h10"/><circle cx="16" cy="8" r="2"/><circle cx="8" cy="16" r="2"/></svg>',
  history: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 20V11M12 20V5M18 20v-6"/></svg>',
  settings: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" stroke-linecap="round"/></svg>',
};
const iaMap = `<div class="reveal"><div class="h2-scroll ia-scroll"><div class="ia" role="group" aria-label="How the app is organised: four tabs, and settings behind a gear on Home">
          <div class="ia-root"><img src="${A}app-icon.svg" alt="" width="36" height="36" /><div><b>H2o Connect</b><small>Four tabs, one level deep</small></div></div>
          <ol class="ia-l1">${IA.map(([ic, t, where, leaves, deep]) => `
            <li class="ia-branch ia-branch--${ic}">
              <div class="ia-node"><span class="ia-ico">${iaIcons[ic]}</span><div><b>${t}</b><small>${where}</small></div></div>
              <ul class="ia-leaves${deep ? " ia-leaves--deep" : ""}">${leaves.map((l) => `<li><span>${e(l)}</span></li>`).join("")}</ul>
            </li>`).join("")}
          </ol>
        </div></div><p class="h2-scroll-hint">Scroll sideways to see the whole map.</p></div>`;
const pair = (title, text, a, b) => `
          <div class="ev-step"><div class="ev-text"><h3>${e(title)}</h3><p>${e(text)}</p></div>
            <div class="ev-media"><div class="ev-row ev-row--two">${evPhone(...a)}${evPhone(...b, "is-now")}</div></div></div>`;
const secReview = sec(chapter("review", "34 problems in my own app", "After the installs I checked every screen against Nielsen's heuristics and the Laws of UX.") +
  bx([P("w12", issueBar)]) +
  `<div class="ev reveal">
          <div class="ev-step"><div class="ev-text"><h3>The first fix wasn't enough</h3><p>I fixed twelve things and kept the look. Three numbers still shouted at once, so I rebuilt it around one: how full is the tank?</p></div>
            <div class="ev-media"><div class="ev-row">${evPhone("v1-screen-f1.jpg", "The first Home screen: the tank at 78%, a lime motor card with an unlabelled square stop button, and five icons with no labels", "Installed first")}${evPhone("v2-screen-f1.jpg", "The patched Home screen: labelled tabs and Stop, but three large numbers inside outlined cards", "First fix")}${evPhone("app-home.webp", altOf("home"), "Now", "is-now")}</div></div></div>` +
  pair("The tank menu became two tabs", "The second tank hid behind a small arrow under the title. Now both levels show, and one tap switches.",
    ["screen-f1.jpg", "Earlier Home screen, titled Overhead tank, with a small text menu reading Home, 2 tanks and a down arrow", "Before"], ["app-sump.webp", altOf("sump"), "Now"]) +
  pair("Lime needed black beside it", "On a pale screen lime has a contrast of 1.1 to 1, so it glared and faded at once. Beside black it has 16 to 1. The lime is the same; its neighbour changed.",
    ["screen-f1-light.jpg", "Earlier light theme: a wide lime motor panel directly on a pale beige ground", "Before"], ["app-home-light.webp", "The light theme now: a black motor panel with a lime Stop button, on a cool pale ground", "Now"]) + `
        </div>` + iaMap +
  part("What I'd still fix") +
  bx([
    P("w6 t12", pt("The app is ahead of the kit") + ps("I drew a “Close the valve” button for a valve the kit doesn't have. The alert now pauses filling instead. The Sump tab is waiting for its sensor.")),
    P("w6 t12", pt("English and iPhone only") + ps("The homes are in Andhra Pradesh and Telangana, where most phones run Android and many people read Telugu. That's next.")),
  ]));

// ---------- T, today ----------
const shotGrid = (theme) => `<div class="shots fs-g" data-shots data-fs="${theme}"${theme === "light" ? " hidden" : ""}><div class="shots-track">${F.map(([k, t, c, alt]) => `
            <figure class="shot-card">${phone(`app-${k}${theme === "light" ? "-light" : ""}.webp`, alt + (theme === "light" ? " (light theme)" : ""))}<figcaption><h3>${e(t)}</h3><p>${e(c)}</p></figcaption></figure>`).join("")}</div></div>`;
const finals = `<div class="fs reveal">
          <div class="fs-bar"><p>Select a screen to enlarge it.</p><div class="fs-tg" role="group" aria-label="Theme of the screens"><button type="button" data-fs-to="dark" aria-pressed="true">Dark</button><button type="button" data-fs-to="light" aria-pressed="false">Light</button></div></div>
          ${shotGrid("dark")}${shotGrid("light")}
        </div>
        <script>
          (function () {
            var b = document.querySelectorAll("[data-fs-to]");
            b.forEach(function (x) { x.addEventListener("click", function () {
              b.forEach(function (y) { y.setAttribute("aria-pressed", y === x); });
              document.querySelectorAll("[data-fs]").forEach(function (g) { g.hidden = g.dataset.fs !== x.dataset.fsTo; });
            }); });
          })();
        </script>`;
const isl = (k, alt, title, text, cls = "") => `<figure class="di-c${cls}"><img src="${A}island-${k}.webp" alt="${e(alt)}" width="720" height="480" loading="lazy" decoding="async" /><figcaption><h4>${e(title)}</h4><p>${e(text)}</p></figcaption></figure>`;
const islands = `<div class="di-w reveal">
          <figure class="di-c di-c--lock">${phone("app-lock.webp", "The Lock Screen with a Live Activity: the tank at 78%, stopping in 6 minutes, and a Stop button")}</figure>
          <div class="di-l">
            ${isl("compact", "The Dynamic Island: a small tank and 6 min", "While it fills", "The level and the minutes left.", " di-c--s")}
            ${isl("open", "The island opened: 78%, stops at 90% in 6 minutes, and Stop motor", "Press and hold", "Stop, without opening the app.")}
            ${isl("low", "The island as an alert: Water is low, 22% left, the motor is off, with Later and Start motor", "When water runs low", "The same words as the phone.")}
          </div>
        </div>`;
const dev = (img, w, h, alt, title, text, extra = "") => `<figure class="shot-card"><img src="${A}${img}" alt="${e(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async" /><figcaption><h4>${e(title)}</h4><p>${e(text)}</p>${extra}</figcaption></figure>`;
const devices = `<div class="shots h2-gallery dv-g reveal" data-shots><div class="shots-track">` + [
  dev("on-watch-glance.webp", 840, 1200, "Apple Watch: the overhead tank at 78%, stopping in 6 minutes, and a lime Stop button", "Apple Watch", "Stop, where the thumb lands."),
  dev("on-watch-leak.webp", 840, 1200, "Apple Watch alert: possible leak, 42 litres lost overnight, with Pause filling and That was us", "Leak alert", "The same two choices."),
  dev("on-galaxy-low.webp", 1200, 1404, "Samsung Galaxy Watch: water is low, 22%, motor off, with Start motor", "Galaxy Watch", "Fitted to a round screen."),
  dev("on-homeview.webp", 1800, 1350, "Apple HomeView: the overhead tank at 78%, 1,560 of 2,000 litres, and the motor panel with Stop", "Apple HomeView", "“Siri, stop the pump.”", `<p class="h2-credit">Device image: Apple Newsroom</p>`),
  dev("on-echo.webp", 1320, 990, "Echo Show: the overhead tank at 78%, stopping at 90% in 6 minutes, with Stop", "Echo Show", "“Alexa, how full is the tank?”"),
  dev("on-nest.webp", 1164, 873, "Nest Hub: the overhead tank at 78% and the motor panel with Stop", "Nest Hub", "Level and Stop, side by side."),
].join("") + `</div></div>`;

const PAL = [
  ["Lime, the running motor", "#CBF848", "Always touching black", "pal--lime"],
  ["Water", "#2F6AFF", "In the tank and in the charts", "pal--water"],
  ["Chalk", "#F4F2EC", "Text and main buttons, dark", "pal--chalk"],
  ["Low or old", "#FFA53D", "Water is low, or a reading is old", "pal--low"],
  ["Leak", "#FF4D5E", "Only for a possible leak", "pal--crit"],
  ["Dark ground", "#0A0B0D", "And the motor panel on light", "pal--ground"],
  ["Light ground", "#EFF1F5", "Cool, so lime stays clean", "pal--pale"],
];
const TYPE = [
  ["64 Bold", "78%", "font-size:52px;font-weight:700;letter-spacing:-0.045em"],
  ["28 Bold", "Possible leak", "font-size:28px;font-weight:700;letter-spacing:-0.02em"],
  ["17 SemiBold", "Motor running", "font-size:17px;font-weight:600"],
  ["15 Regular", "Stops at 90%, in 6 min", "font-size:15px;font-weight:400"],
  ["13 Medium", "Last reading 7:40 AM", "font-size:13px;font-weight:500"],
];
const secFinal = sec(chapter("final", "The final app", "Twelve screens, one system. Each says what's happening before it offers a button.") + finals +
  part("It follows you out of the app", "While the motor runs, the tank stays on the lock screen and in the Dynamic Island.") + islands +
  part("And onto every other screen at home") + devices +
  part("What holds it together", "Two surfaces, no outlines, and colours that each mean one thing.") +
  `<div class="pal pal--h2o reveal" role="list" aria-label="Colour palette">${PAL.map(([n, h, use, cls]) => `<div class="pal-b ${cls}" role="listitem"><p class="pal-n">${e(n)}</p><p class="pal-u"><b>${h}</b>${e(use)}</p></div>`).join("")}</div>` +
  bx([
    P("w7 t12", pt("Archivo, in five sizes") + `<dl class="h2-type">${TYPE.map(([n, t, st]) => `<div><dt>${n}</dt><dd style="${st}">${e(t)}</dd></div>`).join("")}</dl>`),
    P("w5 t12", pt("Rules every screen keeps") + `<ul class="p-check">${["Lime only while the motor runs", "44 px targets, 56 px for the main Stop", "No state shown by colour alone", "Anything you drag, you can also tap"].map((t) => `<li>${e(t)}</li>`).join("")}</ul>`),
    P("w12", `<div class="h2-scroll"><img class="ds-img" src="${A}app-components.webp" alt="Components in dark and light: the tank when live, low and not reporting; the tank switch; the motor panel, lime on dark and black with a lime Stop on light; main and secondary buttons; the toggle" width="2320" height="840" loading="lazy" decoding="async" /></div>`, "photo ds"),
  ]));

// ---------- after the story ----------
const TARGETS = [
  ["<3 s", "to stop the motor (median)"],
  ["<3 a week", "app opens by week 6. This one should fall."],
  ["85%", "reach a first automatic fill within a day"],
  ["70%", "still on Automatic after two months, even after a fault"],
  ["4 of 5", "would leave it running unattended by week 4"],
];
const secTargets = sec(plain("s-targets", "How I'll know it worked", "I set these before the study: 8 homes, 6 tasks and a two-week diary. It hasn't run yet.") +
  `<dl class="tg-l reveal">${TARGETS.map(([n, t]) => `<div><dt>${e(n)}</dt><dd>${e(t)}</dd></div>`).join("")}</dl>`);

const secBuilt = sec(plain("s-built", "How I built it with AI", "I made the calls. Claude Code wrote the code. The prototype and every picture of the app come from one file, so they can't disagree.") +
  `<div class="pl pl--two reveal">
          <div class="pl-src"><b>One file</b><span>Every screen, drawn from one set of numbers</span></div>
          <ul class="pl-out">${[["The live prototype", "at the top of this page"], ["12 screens", "in dark and light"], ["Lock screen and island", "4 pictures"], ["Watches and displays", "6 devices"]].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join("")}</ul>
        </div>`);

const secClose = `
        <section class="h2-close reveal">
          <div class="h2-close-grid">
            <div>
              <p class="h2-close-line">${e("A tank that tells you what it's about to do.")}</p>
              <dl class="case-meta">
                <div><dt>Made with</dt><dd>Figma &middot; HTML, CSS and JavaScript &middot; Claude Code</dd></div>
                <div><dt>Contact</dt><dd><a href="mailto:sthita.ksp2709@gmail.com">sthita.ksp2709@gmail.com</a></dd></div>
              </dl>
            </div>
            <figure class="h2-close-photo"><img src="../assets/h2o-connect.jpg" alt="H2o Connect running on a phone held in front of rooftop water tanks" width="1600" height="1000" loading="lazy" decoding="async" /></figure>
          </div>
        </section>`;

// ---------- next project ----------
const next = `
    <section class="section case-next">
      <div class="wrap">
        <p class="eyebrow">Next project</p>
        <a class="next-project" href="convocation-2026.html">
          <div class="next-project-media">
            <img src="../assets/convocation/card.webp" alt="A row of Convocation 2026 banners at IIT Roorkee in violet and yellow, patterned with the convocation motif" width="1600" height="1000" loading="lazy" decoding="async" />
          </div>
          <div class="next-project-body">
            <h2 class="display next-project-title">Convocation 2026</h2>
            <p class="next-project-desc">
              Branding and identity for the IIT Roorkee convocation &mdash; a rosette
              mark and a patterned system carried from bookmarks to the stage set.
            </p>
            <span class="project-arrow" aria-hidden="true">
              <svg width="13" height="13" viewBox="3.43 3.43 17.14 17.14" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.29" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>
            </span>
          </div>
        </a>
        <div class="case-next-actions">
          <a class="btn btn-primary" href="../#work">
            <span class="dot" aria-hidden="true">
              <svg width="11" height="11" viewBox="3.43 3.43 17.14 17.14" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.29" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>
            </span>
            All projects
          </a>
        </div>
      </div>
    </section>
  </main>

`;

const S = [secTry, secFrame, secKit, secDesign, secInstall, secReview, secFinal, secTargets, secBuilt, secClose];
const html = head + `  <main id="top" class="case-h2o">` + hero + `

    <section class="section case-plates">
      <div class="wrap">
` + S.join("\n") + `
      </div>
    </section>
` + next + tail;
fs.writeFileSync(PAGE, html);

// Report any dash left in the visible copy of the main column.
const main = html.slice(html.indexOf("<main"), html.indexOf("</main>")).replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
const dashes = main.match(/[^\n]{0,30}[\u2014\u2013][^\n]{0,30}/g) || [];
console.log("wrote", html.length, "chars;", main.split(/\s+/).length, "words; dashes left:", dashes.length);
dashes.slice(0, 20).forEach((d) => console.log("  ", d.replace(/\s+/g, " ").trim()));

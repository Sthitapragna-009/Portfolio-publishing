// Builds projects/cash-flow-gap.html, the Cash-Flow Gap case study. Same pipeline as Easy CMS
// and Saaf Safar: the shell is lifted from paraga-mitra.html; screens are real captures
// (tools/cashflow/capture.js); diagrams come from tools/cashflow/infographics.js; bank palettes
// and figures are read from the prototype's own data, so the page cannot drift from the app.
// Edit this file, not the HTML. Live prototype: prototypes/cash-flow-gap
// (npm run build:portfolio in "Actual Portfolio/fintech app").
const fs = require("fs");
const path = require("path");
const ig = require("./infographics.js");
const SITE = path.resolve(__dirname, "../..");
const APP = path.resolve(SITE, "../fintech app");
const A = "../assets/cashflow/";
const src = fs.readFileSync(SITE + "/projects/paraga-mitra.html", "utf8");

// ---------- data from the prototype itself ----------
const { banks } = require(APP + "/src/data/banks.ts");
// scenario.ts imports without extensions (Vite style), which Node can't resolve; the one figure needed is mirrored here.
const inr = (n) => "₹" + n.toLocaleString("en-IN");

// Text escape. Straight apostrophes become typographic ones.
const e = (s) => String(s).replace(/&(?![a-z#0-9]+;)/gi, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/'/g, "’");

// ---------- shell ----------
let head = src.slice(0, src.indexOf("<main"));
const spriteStart = head.indexOf("  <!-- Icon set:");
const spriteEnd = head.indexOf("</svg>", spriteStart) + "</svg>".length;
head = head.slice(0, spriteStart) + head.slice(spriteEnd);
head = head
  .replace('data-page="parag"', 'data-page="cashflow"')
  .replace(/<title>[^<]*<\/title>/, "<title>Khatiq: Know before it bounces | Sthitapragna Kollepara</title>")
  .replace(
    /<meta name="description" content="[^"]*"/,
    '<meta name="description" content="Khatiq is a money app for India that warns you three days before a payment bounces and shows calm ways to fix it. Case study and working prototype."',
  )
  .replace("&display=swap\" rel=\"stylesheet\" />", "&family=Epilogue:wght@400;500;600;700;800&family=Caveat:wght@500;700&family=Noto+Sans:wght@400;500;600&family=Noto+Sans+Devanagari:wght@400;500;600&family=Noto+Serif:wght@400;500&display=swap\" rel=\"stylesheet\" />")
  .replace('<link rel="stylesheet" href="../styles.css" />', '<link rel="stylesheet" href="../styles.css" />\n  <link rel="stylesheet" href="../assets/cashflow/cashflow.css" />\n  <link rel="stylesheet" href="../assets/cashflow/khatiq.css" />\n  <link rel="stylesheet" href="../assets/cashflow/ds.css" />\n  <link rel="stylesheet" href="../assets/cashflow/tl.css" />\n  <link rel="stylesheet" href="../assets/cashflow/visuals.css" />');
let tail = src.slice(src.indexOf("  <!-- ===================== LIGHTBOX"));
tail = tail.replace('  <script src="../assets/parag/parag.js"></script>\n', "");

// ---------- image helpers ----------
function size(file) {
  const p = SITE + "/assets/cashflow/" + file;
  if (!fs.existsSync(p)) return [860, 1720];
  const b = fs.readFileSync(p);
  const kind = b.toString("ascii", 12, 16);
  if (kind === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (kind === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind === "VP8L") {
    const n = b.readUInt32LE(21);
    return [1 + (n & 0x3fff), 1 + ((n >> 14) & 0x3fff)];
  }
  return [860, 1720];
}
const img = (file, alt) => {
  const [w, h] = size(file);
  return `<img src="${A}${file}" alt="${e(alt)}" width="${Math.round(w / 2)}" height="${Math.round(h / 2)}" loading="lazy" decoding="async" />`;
};
/** A strip of phones that opens in the site's lightbox. */
const phones = (items, cls = "") => `
        <div class="shots cf-phones ${cls} reveal" data-shots style="--cols: ${items.length <= 6 ? items.length : Math.ceil(items.length / 2)}">
          <div class="shots-track">
            ${items.map(([file, alt, cap]) => `<figure class="shot-card cf-phone">${img(file, alt)}${cap ? `<figcaption>${e(cap)}</figcaption>` : ""}</figure>`).join("\n            ")}
          </div>
        </div>`;

// ---------- layout helpers ----------
const head2 = (id, phase, title, intro) => `
        <div class="plate-head cf-head" id="${id}">
          <h2 class="display section-title" data-phase="${e(phase)}">${e(title)}</h2>
          ${intro ? `<div class="section-intro"><p>${e(intro)}</p></div>` : ""}
        </div>`;
const step = (n, label, title, text, why, shot) => `
          <div class="cf-step reveal">
            <div class="cf-step-text">
              <p class="cf-step-n"><b>${n}</b>${e(label)}</p>
              <h3>${e(title)}</h3>
              <p>${e(text)}</p>
              ${why.length ? `<ul class="cf-why">${why.map((w) => `<li><span class="cf-tick" aria-hidden="true"></span><span>${e(w)}</span></li>`).join("")}</ul>` : ""}
            </div>
            <div class="cf-step-shot">${shot}</div>
          </div>`;
/** Screen library: one labelled, sideways-scrolling row per flow. */
const library = (groups) =>
  groups
    .map(
      ([title, kind, items]) => `<section class="kq-lib-group" aria-label="${e(title)}">
          <h4 class="kq-lib-h">${e(title)}</h4>
          <div class="kq-lib-row is-${kind}">
            ${items.map(([file, cap]) => `<figure class="kq-lib-item">${img(file + ".webp", title + ": " + cap)}<figcaption>${e(cap)}</figcaption></figure>`).join("")}
          </div>
        </section>`,
    )
    .join("")

const one = (file, alt) => `<figure class="cf-phone cf-phone--one">${img(file, alt)}</figure>`;
const fig = (inner, caption, cls = "") => `<figure class="cf-ig${cls ? " " + cls : ""} reveal">${inner}${caption ? `<figcaption>${caption}</figcaption>` : ""}</figure>`;

// ---------- design system ----------
const BANK_ORDER = ["northgate", "riverbend", "kesari", "pragati", "nila", "sahyog"];
const HUES = [
  ["Mint", "#7ee8c2", "done, money in, safe"],
  ["Coral", "#ff8f78", "money out, the cost of doing nothing"],
  ["Sunflower", "#ffd65a", "savings and goals"],
  ["Lavender", "#b8b2ff", "people and the assistant"],
  ["Sky", "#84cbff", "linked banks, data and trust"],
  ["Lime", "#c8f06e", "paying someone"],
];
const designSystem = () => `
        <div class="cf-bento reveal">
          <section class="cf-tile cf-span-12" aria-label="Bank palettes">
            <p class="cf-tile-k">Every bank brings its own palette · button, ink, tint, colour field and the assistant’s glow</p>
            <div class="cf-banks">
              ${BANK_ORDER.map((id) => {
                const b = banks[id];
                const p = b.palette;
                return `<div class="cf-bank">
                <div class="cf-bank-field" style="background:${p.aura[0]};--a:${p.aura[1]};--b:${p.aura[2]};--c:${p.aura[3]}"><span class="cf-bank-mark" style="background:${p.brand}">${e(b.mark)}</span></div>
                <b>${e(b.name)}</b><span>${e(b.kind)}</span>
                <div class="cf-bank-chips"><i style="background:${p.brand}" title="Button ${p.brand}"></i><i style="background:${p.inkDark}" title="Ink on dark ${p.inkDark}"></i><i style="background:${p.tintLight}" title="Tint ${p.tintLight}"></i><i style="background:${p.glow}" title="Assistant glow ${p.glow}"></i></div>
                <code>${p.brand}</code>
              </div>`;
              }).join("")}
            </div>
            <p class="cf-tile-note">Palettes live in data, not CSS: a bank linked through the Account Aggregator arrives with its colours. Every button fill passes 4.5:1 with white text.</p>
          </section>

          <section class="cf-tile cf-span-7" aria-label="Type">
            <p class="cf-tile-k">Type · the system font: SF Pro and New York on Apple devices, Noto Sans and Noto Serif everywhere else</p>
            <div class="cf-type">
              <div class="cf-type-row"><small>Large title 34</small><span class="cf-serif" style="font-size:2.6rem;line-height:1.1">Know early.</span></div>
              <div class="cf-type-row"><small>Balance 46</small><span class="cf-serif" style="font-size:2.6rem;line-height:1.1"><span class="cf-sym">₹</span>31,240<span class="cf-dim">.50</span></span></div>
              <div class="cf-type-row"><small>Title 28</small><span class="cf-serif" style="font-size:1.75rem">Ways to cover rent</span></div>
              <div class="cf-type-row"><small>Body 17</small><span style="font-size:1.06rem">Your account will be a little short.</span></div>
              <div class="cf-type-row"><small>Footnote 13</small><span style="font-size:0.81rem">3 Nov · salary arrives</span></div>
            </div>
            <p class="cf-tile-note">iOS’s scale: Large Title 34, Title 28, Headline and Body 17, Subheadline 15, Footnote 13, with tracking that tightens as size grows. Apple’s fonts are never shipped in the web build, since their licence covers apps on Apple platforms; on iPhone the system draws them. The ₹ sits smaller with its own space, paise are dimmed, and Noto Sans Devanagari sets Hindi in the same family.</p>
          </section>
          <section class="cf-tile cf-span-5" aria-label="Bright accents">
            <p class="cf-tile-k">Colour · 60-30-10, the Watch black way</p>
            <div class="cf-hues">${HUES.map(([n, hex, use]) => `<div class="cf-hue"><i style="background:${hex}"></i><b>${n}</b><span>${e(use)}</span></div>`).join("")}</div>
            <p class="cf-tile-note">60 black canvas, 30 graphite surfaces, 10 colour: the bank’s tint on the one action, and these six hues only inside data marks and their labels. Measured from every capture: colour at or under 10% on 49 of 54 screens; the five over it are the covered, welcome and linked moments, and the multi-bank account lists.</p>
          </section>

          <section class="cf-tile cf-span-6" aria-label="Grid and spacing">
            <p class="cf-tile-k">Layout · iPhone margins, rounded shapes</p>
            <div class="cf-grid-demo"><span style="width:16px">16</span><span style="width:12px">12</span><span style="width:32px">32</span></div>
            <p class="cf-tile-note">16 pt layout margin, 12 between related tiles, 32 between sections. Cards round at 26, inset lists at 22, controls are capsules, sheets 34, continuous corners where the browser supports them. Every target is 44 pt or more.</p>
          </section>
          <section class="cf-tile cf-span-6" aria-label="Motion">
            <p class="cf-tile-k">Motion and material · Liquid Glass on the controls only</p>
            <p class="cf-tile-big">Springs, 0.3 s</p>
            <p class="cf-tile-note">Critically damped springs answer on press, never on release. Glass sits on the functional layer only: the floating tab bar, back buttons and sheets, never on content and never glass on glass. Reduce Transparency turns it solid; Reduce Motion turns movement into fades.</p>
          </section>
        </div>`;

// ---------- page ----------
const st = require("./story.js");
const ds = require("./ds.js");
const sk = require("./sketches.js");
const pp = require("./proto-page.js");
const vz = require("./visuals.js");
const fi = require("./fidelity.js");

const chapter = (id, n, kicker, title, intro) => `
        <header class="kq-ch reveal" id="${id}">
          <h2 class="kq-ch-title">${e(title)}</h2>
          ${intro ? `<p class="kq-ch-intro">${e(intro)}</p>` : ""}
        </header>`;
const sub = (title, intro, id = "") => `
        <div class="kq-sub reveal"${id ? ` id="${id}"` : ""}>
          <h3>${e(title)}</h3>
          ${intro ? `<p>${e(intro)}</p>` : ""}
        </div>`;
const photo = (file, alt, cls = "") => `<figure class="kq-photo ${cls} reveal">${img(file, alt)}</figure>`;
const CHAPTERS = [
  ["s-overview", "Overview"],
  ["s-challenge", "Challenge"],
  ["s-process", "Process"],
  ["s-solution", "Solution"],
  ["s-impact", "Impact"],
  ["s-reflection", "Reflection"],
];

// ---------- fragments (the old one-page case study, cut into pieces; see split history in git) ----------
const F_hero = `    <section class="section case-head kq-top" id="cf-top">
      <div class="wrap">
        <a class="case-back" href="../#work"><span aria-hidden="true">&larr;</span> All projects</a>
        <div class="kq-hero reveal">
          <div class="kq-hero-text">
            <h1 class="kq-name">Khatiq</h1>
            <p class="kq-hook">Know before it bounces.</p>
            <p class="kq-desc">A money app for India. It tells you three days ahead when a payment is about to bounce, then shows calm ways to fix it.</p>
            <p class="kq-desc kq-audience">For people who can afford their bills, but whose rent leaves before their salary lands.</p>
            <p class="kq-origin">From <i>khata</i> (खाता), Hindi for an account ledger.</p>
            <p class="kq-links">
              <a class="kq-link is-primary" href="khatiq-prototype.html">Try the prototype <span aria-hidden="true">→</span></a>
              <a class="kq-link" href="#s-overview">Read the case study <span aria-hidden="true">↓</span></a>
            </p>
          </div>
          ${photo("mk-hand.webp", "A hand holding an iPhone showing Khatiq’s home: good morning, Arjun; one thing needs you before 1 Nov; ₹88,720.50 across Konkan and Narmada; a card saying rent leaves 1 Nov and you’ll be ₹1,059 short for 2 days", "kq-hero-photo")}
        </div>
        <dl class="kq-meta reveal">
          <div><dt>Role</dt><dd>Solo. Research plan, UX, UI and prototype</dd></div>
          <div><dt>Timeline</dt><dd>One week</dd></div>
          <div><dt>Built with</dt><dd>Claude Code, React, TypeScript and Motion</dd></div>
          <div><dt>Platform</dt><dd>An iPhone-first concept. A launch in India would start on Android.</dd></div>
        </dl>
      </div>
    </section>

    <section class="section case-plates kq-story">
      <div class="wrap">

        `;
const F_overview = `${chapter("s-overview", "01", "Overview", "The gap, in one picture", "Arjun’s rent leaves on 1 November. His salary lands on the 3rd. If the autopay bounces, he pays bank charges and a late fee.")}
        <figure class="kq-panel kq-chart reveal">${st.gapChart()}<figcaption>Fourteen days of balance, from the prototype.</figcaption></figure>
        `;
const F_who = `${sub("Who it’s for", "Salaried people aged 22 to 35 in Indian cities, with money in two or more banks and three or more autopays.")}
        <div class="kq-panel kq-table-wrap reveal"><table class="kq-table">
          <thead><tr><th scope="col">Who</th><th scope="col">Why the gap hurts</th><th scope="col">In this version</th></tr></thead>
          <tbody>
            <tr class="is-us"><td>Salaried tenants</td><td>Debits on the 1st, salary on the 3rd, money across banks</td><td>Designed for</td></tr>
            <tr><td>Freelancers and gig workers</td><td>Pay lands late or in pieces</td><td>Next, after interviews</td></tr>
            <tr><td>Small business owners</td><td>Fixed supplier and loan debits, uneven income</td><td>Concept screens only</td></tr>
            <tr><td>One person managing a household’s money</td><td>Many debits, one person’s worry</td><td>Open research question</td></tr>
          </tbody>
        </table></div>
        <p class="kq-cap reveal">Rent is the clearest case. EMIs, card dues and SIPs hit the same gap.</p>
`;
const F_tryit = `
        <div class="cf-live reveal">
          <iframe src="../prototypes/cash-flow-gap/index.html?embed" title="Khatiq prototype" loading="lazy"></iframe>
          <p class="kq-cap"><a href="../prototypes/cash-flow-gap/index.html" target="_blank" rel="noopener">Open with all controls<span class="sr-only"> (new tab)</span></a> to switch device, bank and light or dark.</p>
        </div>
        <p class="kq-proto-cta reveal"><a class="kq-btn" href="khatiq-prototype.html">Open full page <span aria-hidden="true">→</span></a></p>

        `;
const F_duo = `
        <div class="kq-duo3d-head reveal">
          <h3 class="kq-duo3d-title">Interactive iPhone Duo prototype</h3>
          <p class="kq-duo3d-ghost">Designing for foldables</p>
        </div>
        <div class="kq-duo3d reveal">
          <iframe data-src="../prototypes/khatiq-duo/index.html" title="Khatiq on iPhone Duo, in 3D: drag to fold, or pick a pose"></iframe>
        </div>
        <script>
          /* The 3D viewer is about 4 MB. Start it once the page is idle, or as soon as it is within two screens,
             whichever comes first, so it is usually ready by the time someone scrolls to it. The viewer stops
             drawing while it is off screen. With Data Saver on, it waits until it is close. */
          (() => {
            const frame = document.querySelector(".kq-duo3d iframe");
            if (!frame) return;
            let started = false;
            const start = () => {
              if (started) return;
              started = true;
              frame.src = frame.dataset.src;
            };
            const saveData = navigator.connection && navigator.connection.saveData;
            if (!saveData) {
              const idle = () => ("requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 4000 }) : setTimeout(start, 2500));
              if (document.readyState === "complete") idle();
              else addEventListener("load", idle, { once: true });
            }
            if ("IntersectionObserver" in window) {
              const near = new IntersectionObserver((entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                  start();
                  near.disconnect();
                }
              }, { rootMargin: "200% 0px" });
              near.observe(frame);
            } else start();
          })();
        </script>
        <p class="kq-cap kq-credit reveal">Drag the slider to fold it, drag the phone to turn it, or pick a pose.</p>
`;
const F_plan = `${sub("How it gets tested", "")}
        <ol class="kq-reflect kq-plan reveal">
          <li><b>Interviews</b><span>Six salaried people and four freelancers, on the last time a payment bounced.</span></li>
          <li><b>Two-week SMS diary</b><span>Real bank alerts, and which ones get ignored.</span></li>
          <li><b>Name and word test</b><span>20+ people across Hindi, English and South Indian languages, covering <i>Khatiq</i>, the assistant’s name, and words like “short” and “bounce”.</span></li>
          <li><b>Usability test</b><span>Two rounds of five, scored against the targets above.</span></li>
        </ol>
        

        `;
const F_credits = `        <p class="kq-credits">Credits: Apple, iPhone Duo (including the 3D model), Apple Watch and iPad. 3D viewer adapted from akashtdev’s iphone-duo-animation (MIT). Mockup Cloud (iPhone on the sofa). akoya (iPhone in hand). App screens, diagrams and the prototype are my own; every bank and person in them is invented.</p>
`;

// ---------- the short main story and the four deep dives ----------
/** Bills and autopays: the folder fan, on iPhone and on iPhone Duo. */
const F_folders = `
        ${sub("Every bill, as a folder", "Swipe through them. The one at risk is lit.")}
        <div class="kq-folders reveal">
          <figure class="kq-folders-phone kq-clip">
            <img class="kq-clip-anim" src="${A}bills-fan-anim.webp" data-still="${A}bills-fan-poster.webp" width="480" height="1043" loading="lazy" decoding="async" alt="Animated, recorded from the prototype: a thumb swipes through the bill folders and each one’s payments rise in as it comes forward; a flick sends the fan back to Rent, lit lavender and ₹1,059 short, and a tap closes and reopens it so its papers lift and the fix pops out" />
            <button class="kq-clip-btn" type="button" aria-pressed="false">Pause</button>
          </figure>
          <figure class="kq-folders-duo">${img("duo-inner-bills.webp", "iPhone Duo open: the folder fan on the left and the Rent folder on the right, with Fix now")}<figcaption>On iPhone Duo, the open folder takes the second pane.</figcaption></figure>
        </div>
        <script>
          /* The fan loop is an animated image (like a GIF). Pause swaps in a still frame; with Reduce Motion it starts paused. */
          (() => {
            const fig = document.querySelector(".kq-clip");
            if (!fig) return;
            const im = fig.querySelector(".kq-clip-anim");
            const btn = fig.querySelector(".kq-clip-btn");
            const moving = im.getAttribute("src");
            let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
            const sync = () => {
              im.src = paused ? im.dataset.still : moving;
              btn.textContent = paused ? "Play" : "Pause";
              btn.setAttribute("aria-pressed", String(paused));
            };
            btn.addEventListener("click", () => { paused = !paused; sync(); });
            sync();
          })();
        </script>`;

/** criticalUX + liqUI9: the second review, against the author's own open-source skills. */
const F_review2 = `
        ${sub("A second review, with my own checklists", "Five findings, all fixed.")}
        <ul class="kq-fixes reveal">
          <li><b>Saying no to sharing was a quiet link</b><span>It’s now a real button, and the screen says which accounts are shared and for how long.</span></li>
          <li><b>“Rent is covered” had no record</b><span>It now shows what moved, when, and a reference to quote.</span></li>
          <li><b>The slow state didn’t say what not to do</b><span>It now says nothing will be charged twice, so there’s no need to try again.</span></li>
          <li><b>The glass was a blur with a border</b><span>The tab bar now bends what’s behind it, and turns solid with Reduce Transparency.</span></li>
          <li><b>Nothing changed with Increase Contrast</b><span>Bars now turn solid and secondary text goes to full strength.</span></li>
        </ul>
        <p class="kq-cap reveal">Both are open source: <a href="https://github.com/Sthitapragna-009/Critical_UX" target="_blank" rel="noopener">criticalUX<span class="sr-only"> (new tab)</span></a> and <a href="https://github.com/Sthitapragna-009/liqUI9" target="_blank" rel="noopener">liqUI9<span class="sr-only"> (new tab)</span></a>.</p>`;

/** The hero with the folder fan in the hand-held photo. */
const F_hero_short = F_hero
  .replace(/<figure class="kq-photo kq-hero-photo[\s\S]*?<\/figure>/, photo("mk-hand-bills.webp", "A hand holding an iPhone showing Khatiq’s Bills and autopays: the folders fanned in 3D with Rent lit in lavender and ₹1,059 short, a glass summary of ₹32,000 above, and the open Rent folder below with Fix now", "kq-hero-photo"));

// ---------- the four bodies that used to be deep pages, now chapters of the one page ----------
const B_research = `${chapter("s-challenge", "04", "Research", "Rent leaves before salary lands", "")}
        <figure class="kd-fig reveal">${vz.month()}</figure>
        <div class="reveal">${st.beforeAfter(img("alert-card.webp", "The real card from the Khatiq app: Konkan, one thing to sort. Rent leaves 1 Nov. You’ll be ₹1,059 short for 2 days. A 30-day chart with two short days, and See 3 ways to fix it"))}</div>
        ${sub("What already exists", "")}
        <div class="kq-panel kq-table-wrap reveal"><table class="kq-table">
          <thead><tr><th scope="col">Signal</th><th scope="col">When it arrives</th><th scope="col">What you learn</th></tr></thead>
          <tbody>
            <tr><td>Pre-debit notice for a card or UPI autopay</td><td>About a day before</td><td>A payment is coming. Not whether your balance covers it.</td></tr>
            <tr><td>Low-balance alert</td><td>When the balance drops below a set amount</td><td>Your balance is low. Not which bill is at risk, or that salary lands in two days.</td></tr>
            <tr><td>Bounce SMS</td><td>After the payment fails</td><td>That it already failed.</td></tr>
            <tr class="is-us"><td>Khatiq</td><td>Three days before</td><td>How short, for how long, and three ways out with their costs.</td></tr>
          </tbody>
        </table></div>
        ${sub("Why now", "338 million accounts are linked through the Account Aggregator, so the data to warn early exists. Nobody yet joins salary dates to debit dates.")}
        <p class="kq-cap reveal">Sources: <a href="https://www.freepressjournal.in/business/rbi-to-make-account-aggregators-interoperable-allow-cas-bank-deposits" target="_blank" rel="noopener">Free Press Journal<span class="sr-only"> (new tab)</span></a> and <a href="https://inc42.com/buzz/npci-to-let-users-port-upi-autopay-mandates-across-apps-report/" target="_blank" rel="noopener">Inc42<span class="sr-only"> (new tab)</span></a>.</p>
        ${sub("What people need from that moment", "")}
        <ol class="kq-jobs reveal">
          <li><p>Tell me early if I won’t be okay this month.</p></li>
          <li><p>Help me feel in control, not judged or alarmed.</p></li>
          <li><p>Show me this is really my bank, and that a person is reachable.</p></li>
        </ol>
        ${sub("What the numbers say", "")}
        <div class="kq-statgrp reveal">${st.stats([
          ["80%+", "of salaried employees ran out of salary before month-end", "coral"],
          ["40%+", "borrowed from friends or family to cover the gap", "sun"],
          ["20 million", "UPI autopays are revoked every month because the balance falls short", "sky"],
          ["₹500", "is a typical bounce charge, plus penal interest", "lavender"],
        ])}<p class="kq-cap">Sources: EY-Refyne survey of 3,010 people, 2021, in <a href="https://businesstoday.in/latest/economy/story/80-employees-find-wallets-empty-before-payday-finds-ey-refyne-study-312493-2021-11-17" target="_blank" rel="noopener">Business Today<span class="sr-only"> (new tab)</span></a> and <a href="https://outlookindia.com/business/business-news-covid-19-led-to-financial-crisis-among-81-of-indian-employees-report-news-401566" target="_blank" rel="noopener">Outlook India<span class="sr-only"> (new tab)</span></a>, <a href="https://www.business-standard.com/amp/finance/news/upi-autopay-revocations-hit-20-mn-monthly-over-low-customer-balances-125090700500_1.html" target="_blank" rel="noopener">Business Standard<span class="sr-only"> (new tab)</span></a> (2025) and <a href="https://www.bajajfinserv.in/how-to-update-nach-mandate-bank-account-change" target="_blank" rel="noopener">Bajaj Finserv<span class="sr-only"> (new tab)</span></a>.</p></div>

        ${sub("Who I’ll test with", "Assumptions until the interviews.")}
        <ul class="kq-made kq-personas reveal">
          <li style="--tile:#1d1840;--tile-ink:#ffffff"><b>Arjun, 27, Bengaluru</b><span>Salaried. Rent on the 1st, salary on the 3rd, phone on EMI. <i>“Tell me before, not after.”</i></span></li>
          <li style="--tile:#4b3fc4;--tile-ink:#ffffff"><b>Meera, 31, Pune</b><span>Freelance illustrator. One client pays 45 days late. Her SIP and card due don’t wait. <i>“Tell me which bill is at risk if this invoice slips.”</i></span></li>
          <li style="--tile:#c9c3ff;--tile-ink:#1d1747"><b>Rakesh, 44, Lucknow</b><span>Runs a pharmacy. Supplier debits and a shop-loan EMI. Hindi first, on Android. <i>“Will I cover Friday’s supplier debit?”</i></span></li>
        </ul>
        `;
const B_process = `${chapter("s-process", "05", "Process", "Seven days, six decisions", "")}
        <figure class="kd-fig reveal">${vz.week()}</figure>
        <figure class="kd-fig reveal">${vz.journey(img)}<figcaption>Above the line he feels in control. Below it, he doesn’t.</figcaption></figure>
        ${sub("The right feeling at each moment", "")}
        <figure class="kd-fig reveal">${vz.feelings()}<figcaption>Based on <a href="https://www.theuxda.com/blog/emotionally-intelligent-ux-power-next-gen-digital-banking">UXDA’s work on emotion in digital banking</a>.</figcaption></figure>
        ${sub("Six directions", "Struck through means parked or rejected.")}
        <figure class="kd-fig reveal">${vz.ideas()}</figure>
        <figure class="kd-fig reveal">${vz.structure()}</figure>
        <figure class="kd-fig reveal">${vz.flow(img)}</figure>
        ${sub("From sketch to screen", "")}
        ${fi.fidelity(img)}
        ${sub("The decisions that shaped it", "")}
        <div class="reveal">${vz.decisions([
          ["Day 3", "Square, dense components", "Rounded, quiet components", "Sharp cards and heavy lines felt cold for a money worry. Soft shapes and fewer lines felt calmer."],
          ["Day 3", "One bank’s home", "A home for all your money", "Most people use two or three banks. The warning belongs above any one of them."],
          ["Day 4", "A red “may bounce” banner", "One calm sentence, three ways out", "Say what happens, by how much, then how to fix it."],
          ["Day 5", "Two buttons side by side", "One button, one quiet link", "Fix now does the no-fee move. The other ways are a tap away."],
          ["Day 6", "Bright colour everywhere", "Black canvas, colour with a job", "Mint for money in, coral for short, lavender for the one action. Colour stays under 10% of any screen."],
          ["After review", "An assistant named Seth", "Ask Khatiq", "To many Hindi and Gujarati speakers, Seth is a moneylender. Elsewhere it’s a Western first name."],
        ])}</div>
        ${sub("A review before anyone tests it", "Eight findings, all fixed. Four of them:")}
        <ul class="kq-fixes reveal">
          <li><b>Home said too much</b><span>49 bits of text and five ways to say one fact. Now one sentence and one action.</span></li>
          <li><b>Charts repeated each other</b><span>A gauge, bars and rings for one number. Now bars only, and each colour means one thing.</span></li>
          <li><b>Confirm hid the result</b><span>It repeated the amount. Now it shows the new balance and your lowest point before salary.</span></li>
          <li><b>Profile was a tab</b><span>Rarely used, always visible. It moved to the avatar; Scan took the centre of the tab bar.</span></li>
        </ul>
        ${sub("Principles at work", "")}
        ${fi.heuristics(img)}

        ${F_review2}`;
const B_screens = `        <div class="cf-eco kq-eco-strip reveal">
          <figure>${img("bz-watch-face.webp", "Apple Watch face: rent 1 Nov, ₹1,059 short, a 14-day chart and three rings")}<figcaption>On the watch face</figcaption></figure>
          <figure>${img("bz-watch-confirm.webp", "Confirm ₹1,500 on Apple Watch, double tap to confirm")}<figcaption>Double tap to confirm</figcaption></figure>
          <figure class="is-wide">${img("bz-ipad.webp", "iPad Air in landscape: the tab bar on top, the all-money home on the left and Ways to cover rent on the right")}<figcaption>Side by side on iPad</figcaption></figure>
        </div>

        ${sub("Rent day, outside the app", "A Live Activity that starts when the autopay is queued and ends when the landlord is paid.")}
        ${phones([
          ["live-lock.webp", "Lock Screen on 1 Nov at 7:30: Khatiq, rent day. Rent needs a look. Autopay at 10:00. One button, Fix now", "Lock Screen, amounts hidden"],
          ["live-island.webp", "Home Screen with the Dynamic Island showing a house glyph and Short", "Dynamic Island"],
          ["live-expanded.webp", "The Dynamic Island expanded: rent, ₹1,059 short, ₹32,000 leaves at 10:00, and Fix now", "Touch and hold"],
          ["live-lock-paid.webp", "Lock Screen after 10:02: rent paid, ₹32,000 to Prakash Rao, every step done", "Paid, then it ends"],
        ])}

        ${sub("Data you can read at a glance", "Every chart comes with a sentence that says what it means.")}
        ${phones([
          ["gap-bank.webp", "The bank home: 30 days of balance as bars, two short days below the line", "30 days, two short"],
          ["ins-insights.webp", "Insights: six months of spending with October picked out and a dashed average", "One month picked out"],
          ["ins-goals.webp", "Savings goals: one bar per goal, all in one colour, with the closest goal named", "One bar per goal"],
          ["acc-linked.webp", "Accounts across three banks, each in its own colours", "Banks in their colours"],
        ])}

        ${sub("What makes it trustworthy", "")}
        ${phones([
          ["gap-why.webp", "Why am I seeing this? What we looked at and what we never use", "Why you’re seeing it"],
          ["gap-handoff.webp", "A person will take it from here, and sees what you saw", "A person, one tap away"],
          ["link-consent.webp", "Share Malabar data? What, how far back, how often, until when, and why", "Consent you control"],
          ["gap-error.webp", "Couldn’t move the money; another way still works", "Errors with a way out"],
        ])}

        ${sub("Flow by flow", "")}
        <div class="kq-lib reveal">${library([
          ["Onboarding", "phone", [["onb-welcome", "Welcome to Khatiq"], ["onb-bank", "Where does your salary land?"], ["onb-phone", "Your mobile number"], ["onb-otp", "Enter the code"], ["onb-pin", "Set an app PIN"], ["onb-notify", "Turn on notifications"]]],
          ["The gap, step by step", "phone", [["gap-stepup", "A passkey for a large move"], ["gap-waiting", "Moving, with named steps"], ["gap-covered", "Home, once rent is covered"], ["gap-jargon", "Bank words, rewritten"]]],
          ["Accounts and activity", "phone", [["acc-all", "Accounts by bank"], ["acc-detail", "Main account"], ["acc-nila", "A linked, read-only account"], ["act-list", "Activity with filters"], ["act-txn", "One payment"]]],
          ["Pay", "phone", [["pay-hub", "Pay"], ["pay-scan", "Scan a QR"], ["pay-amount", "Enter an amount"], ["pay-pin", "UPI PIN"], ["pay-done", "Paid"], ["pay-rent", "The rent autopay"]]],
          ["Linking another bank", "phone", [["link-pick", "Pick a bank"], ["link-otp", "Approve the consent"], ["link-search", "Finding accounts"], ["link-found", "Choose accounts"], ["link-done", "Linked"], ["link-failed", "When a bank doesn’t answer"], ["link-consents", "Linked banks and consents"]]],
          ["Rent day Live Activity", "phone", [["live-lock", "Lock Screen, amounts hidden"], ["live-island", "Dynamic Island, compact"], ["live-expanded", "Expanded, short"], ["live-expanded-ok", "Expanded, on track"], ["live-lock-paid", "Paid, amounts shown"]]],
          ["Ask Khatiq, the assistant", "phone", [["ai-optin", "Off until you turn it on"], ["ai-chat", "Answers marked Sure, Not sure, Can’t do"], ["ai-sheet", "What each face means"], ["ai-home", "Ask Khatiq on the bank home"]]],
          ["Profile and settings", "phone", [["pro-profile", "Profile"], ["pro-inbox", "Notifications"], ["pro-cards", "Cash-flow card settings"], ["pro-security", "PIN and fingerprint"]]],
          ["For a small business", "phone", [["biz-home", "Cash position, three weeks"], ["biz-approve", "Approve a move"]]],
          ["Light mode and another bank", "phone", [["theme-light", "Light mode"], ["theme-light-ins", "Insights, light"], ["theme-deccan", "In Deccan’s colours"], ["theme-deccan-acc", "Deccan accounts"]]],
          ["Folding phone and iPad", "wide", [["duo-outer-home", "Closed, home"], ["duo-outer-compare", "Closed, ways to cover rent"], ["duo-inner-accounts", "Open, accounts beside an account"], ["duo-inner-activity", "Open, activity beside a payment"], ["duo-book-home", "Folded like a book"], ["ipad-accounts", "iPad, accounts"], ["ipad-bank", "iPad, the bank home"]]],
          ["Apple Watch", "watch", [["watch-face", "The face"], ["watch-aod", "Always On hides amounts"], ["watch-stack", "Smart Stack"], ["watch-live", "Rent day Live Activity"], ["watch-alert", "The alert"], ["watch-confirm", "Confirm"], ["watch-done", "Done"]]],
        ])}</div>

        `;

/** The nine chapters, as an index under the hero: everything is on this one page. */
const TOC = [
  ["s-overview", "Overview"], ["s-solution", "Solution"], ["s-try", "Try it"], ["s-challenge", "Research"], ["s-process", "Process"],
  ["s-system", "Design system"], ["s-screens", "All screens"], ["s-impact", "Impact"], ["s-reflection", "Reflection"],
];
const F_toc = `
        <nav class="kq-index reveal" aria-label="Chapters"><ol>${TOC.map(([id, t], i) => `<li><a href="#${id}">${e(t)}</a></li>`).join("")}</ol></nav>`;

const MAIN_STORY = `<main id="top">
${F_hero_short}${F_toc}
${F_overview}${F_who}
${chapter("s-solution", "02", "Solution", "Three days early, three taps to fix", "")}
        ${photo("mk-sofa.webp", "Someone on a sofa holding an iPhone with Konkan’s home in Khatiq: main account ₹31,240.50 and the gap card, ₹1,059 short for 2 days", "kq-photo--wide")}
        <ol class="kq-flow reveal">
          <li><b>See it</b>${img("gap-home.webp", "Home: Konkan, one thing to sort. Rent leaves 1 Nov, ₹1,059 short for 2 days. Move ₹1,500 from your savings pot, no fee: Fix now, or other ways")}</li>
          <li><b>Choose</b>${img("gap-compare.webp", "Ways to cover rent: what doing nothing costs, then three ways out with their costs")}</li>
          <li><b>Confirm</b>${img("gap-confirm.webp", "Confirm: after this move, ₹32,740.50, and your lowest point before salary becomes ₹442")}</li>
          <li><b>Done</b>${img("gap-done.webp", "Rent is covered. Next date to watch, 3 Nov. You sorted this 3 days before it was due.")}</li>
        </ol>

        ${F_folders}
        ${chapter("s-try", "03", "Try it", "The whole app, right here", "Tap Fix now and follow it to the end.")}
${F_tryit}${F_duo}
${B_research}
${B_process}
        ${chapter("s-system", "06", "Design system", "The design system", "")}
        ${ds.designSystem(banks)}
        ${chapter("s-screens", "07", "All screens", "Every screen, on every device", "")}
${B_screens}
${chapter("s-impact", "08", "Impact", "What it has to prove", "Nothing has been tested yet. These are the targets for the first ten people.")}
        <div class="reveal">${vz.targets([
          [8, 10, "Get it in 5 seconds", "Say what’s happening and what to do next", "mint"],
          [8, 10, "Fix it in 60 seconds", "Cover the gap without help", "mint"],
          [7, 10, "Trust it enough to act", "And know where the data came from", "mint"],
          [9, 10, "Find a person in 10 seconds", "Starting from the card", "mint"],
          [7, 10, "Feel calm after", "One question, asked at the end", "mint"],
        ])}</div>
${F_plan}
${chapter("s-reflection", "09", "Reflection", "What I’d keep", "")}
        <ol class="kq-reflect reveal">
          <li><b>Calm is mostly copy</b><span>“May bounce” became “you’ll be ₹1,059 short”, and the fix moved into the same card.</span></li>
          <li><b>Less on home</b><span>With less text around it, the alert became the obvious next step.</span></li>
          <li><b>Design the wrist first</b><span>The watch forced the shortest version of every message. The phone got better for it.</span></li>
        </ol>

${F_credits}      </div>
    </section>
  </main>
`;

const PAGES = [
  ["cash-flow-gap.html", null, MAIN_STORY],
];
/* Vercel caches /assets for a day (vercel.json), so a changed stylesheet or a re-captured screen would be
   served stale next to new HTML. Every local CSS, JS and image URL gets ?v=<content hash>: a new file, a new URL. */
const crypto = require("crypto");
const bust = (html) =>
  html.replace(/((?:href|src|poster|data-still)=")(\.\.\/[^"?#]+\.(?:css|js|webp|png|jpg|svg))"/g, (m, attr, url) => {
    const p = SITE + "/" + url.replace(/^\.\.\//, "");
    if (!fs.existsSync(p)) return m;
    const v = crypto.createHash("md5").update(fs.readFileSync(p)).digest("hex").slice(0, 8);
    return `${attr}${url}?v=${v}"`;
  });
for (const [file, meta, body] of PAGES) {
  const html = bust(head + body + tail);
  fs.writeFileSync(SITE + "/projects/" + file, html);
  console.log("wrote projects/" + file, Math.round(html.length / 1024) + " KB");
}
fs.writeFileSync(SITE + "/projects/khatiq-prototype.html", pp.protoPage());
console.log("wrote projects/khatiq-prototype.html");
// The shell comes from another page, so its canonical link and share tags are wrong until the SEO pass rewrites them.
require("child_process").execFileSync(process.execPath, [SITE + "/tools/seo/build-seo.js"], { stdio: "inherit" });

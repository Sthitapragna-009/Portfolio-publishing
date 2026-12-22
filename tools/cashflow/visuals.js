// The Khatiq diagrams, as one family: flat joined colour with print grain (like the process band on the home page),
// one plain takeaway each, and real app screens as evidence.
// Colour has one meaning everywhere: coral = short, or today without Khatiq. Lavender and indigo = Khatiq. Mint = money in.
// No pills, bullets, dashed guides or crossing arrows. Styles: assets/cashflow/visuals.css.
const e = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/'/g, "’");
const say = (text, note = "") => `<header class="kd-head"><h4 class="kd-say">${e(text)}</h4>${note ? `<p class="kd-note">${e(note)}</p>` : ""}</header>`;

/* ---------- journey map: money and mood on one line ---------- */
const PHASES = [
  { when: "29 Oct", name: "Notice", does: "Checks the balance, then the other app, then does the maths.", thinks: "Will rent clear before salary?", pain: "The maths sits across two apps.", opp: "The gap shows up before he goes looking.", today: -1, app: 1.1, shot: "gap-home.webp" },
  { when: "1 Nov, 10 am", name: "Worry", does: "Gets an SMS from the bank.", thinks: "What does ‘return charges’ mean?", pain: "Bank jargon, under stress.", opp: "The same news in one plain sentence.", today: -3, app: 0.35, shot: "gap-jargon.webp" },
  { when: "1 Nov", name: "Decide", does: "Weighs savings, a loan app, a friend.", thinks: "Which one costs me least?", pain: "Nobody shows the costs side by side.", opp: "Every way out, with its cost.", today: -2, app: 1, shot: "gap-compare.webp" },
  { when: "1 to 2 Nov", name: "Act", does: "Moves money, or calls the landlord.", thinks: "Did it actually go through?", pain: "Waiting, with no status.", opp: "Named steps and a time.", today: -1, app: 2, shot: "gap-waiting.webp" },
  { when: "3 Nov", name: "Relief", does: "Salary lands. Rent clears.", thinks: "Will this happen next month?", pain: "No memory of what worked.", opp: "It ends with the next date to watch.", today: 0, app: 3, shot: "gap-done.webp" },
];
function journey(img) {
  const Y0 = 150;
  const y = (v) => (v >= 0 ? Y0 - v * 43 : Y0 - v * 62);
  const area = (pts) => {
    let d = `M0,${Y0} L${pts[0][0]},${y(pts[0][1])}`;
    for (let i = 1; i < pts.length; i++) {
      const [px, pv] = pts[i - 1];
      const [x, v] = pts[i];
      const m = (px + x) / 2;
      d += ` C${m},${y(pv)} ${m},${y(v)} ${x},${y(v)}`;
    }
    return `${d} L1000,${Y0} Z`;
  };
  const xs = PHASES.map((_, i) => 100 + i * 200);
  const today = [[0, -0.5], ...PHASES.map((p, i) => [xs[i], p.today]), [1000, 0]];
  const app = [[0, 0.9], ...PHASES.map((p, i) => [xs[i], p.app]), [1000, 3.15]];
  const slot = [
    `<div class="kd-j-card">${img("alert-card.webp", "")}</div>`,
    `<p class="kd-j-sms"><small>AD-KONKAN, 10:04 am</small>NACH mandate debit of INR 32,000.00 returned unpaid due to insufficient funds.</p>`,
    `<b class="kd-j-tag is-today">Today</b>`,
    "",
    `<b class="kd-j-tag is-app">With Khatiq</b>`,
  ];
  return `<div class="kd kd-j">
    ${say("The worst moment is a text message, two days before salary.", "Arjun’s week. An assumption until the interviews.")}
    <div class="kd-j-map">
      <svg class="kd-j-mood" viewBox="0 0 1000 360" preserveAspectRatio="none" role="img" aria-label="How the week feels. Today the mood drops below neutral from 29 October, hits its lowest at the bank’s SMS on 1 November and only returns to neutral on 3 November. With Khatiq it stays above neutral all week and ends highest once rent is covered.">
        <path class="is-app" d="${area(app)}" /><path class="is-today" d="${area(today)}" /><rect class="is-line" x="0" y="${Y0 - 1}" width="1000" height="2" />
      </svg>
      <ol>${PHASES.map(
        (p, i) => `<li>
          <div class="kd-j-step"><h5>${e(p.name)}</h5><span>${e(p.when)}</span><p>${e(p.does)}</p></div>
          <div class="kd-j-slot is-${i + 1}">${slot[i]}</div>
          <div class="kd-j-today"><small>Today</small><q>${e(p.thinks)}</q><p>${e(p.pain)}</p></div>
          <div class="kd-j-app"><small>With Khatiq</small><p>${e(p.opp)}</p><div class="kd-crop">${img(p.shot, `Khatiq at this moment: ${p.opp}`)}</div></div>
        </li>`,
      ).join("")}</ol>
    </div>
  </div>`;
}

/* ---------- the feeling each moment needs: a joined band ---------- */
function feelings() {
  const F = [
    ["Confidence", "One number for all your money.", "night"],
    ["Reassurance", "What, when and how much, in one sentence.", "deep"],
    ["Control", "Three ways out, each with its cost.", "indigo"],
    ["Trust", "The new balance, before you confirm.", "mid"],
    ["Progress", "The next date to watch.", "lav"],
  ];
  return `<ol class="kd-band kd-feel">${F.map(([f, t, c]) => `<li class="is-${c}"><h5>${e(f)}</h5><p>${e(t)}</p></li>`).join("")}</ol>`;
}

/* ---------- the week as blocks, true to scale ---------- */
function week() {
  const B = [
    ["1 / 2", "night", "Research", ["Bank alerts today", "UPI autopay, NACH", "Account Aggregator"]],
    ["2 / 3", "deep", "Define", ["Journey map", "Jobs to be done", "Emotion goals"]],
    ["3 / 4", "indigo", "Ideate", ["Brainstorm", "Sketches", "Structure"]],
    ["4 / 8", "lav", "Design and build", ["Coded prototype", "Design system", "iPhone Duo, iPad and Apple Watch"]],
  ];
  return `<div class="kd kd-w">
    <div class="kd-w-grid" role="group" aria-label="Project week: research on day 1, define on day 2, ideate on day 3, design and build from day 4 to day 7, with review on days 6 and 7.">
      ${[1, 2, 3, 4, 5, 6, 7].map((d) => `<span class="kd-w-day" style="--c:${d}">${d === 1 ? "Day " : ""}${d}</span>`).join("")}
      ${B.map(([c, k, t, xs]) => `<div class="kd-w-block is-${k}" style="--c:${c}"><h5>${e(t)}</h5><p>${xs.map(e).join("<br>")}</p></div>`).join("")}
      <div class="kd-w-block kd-w-review is-coral" style="--c:6 / 8"><h5>Review</h5><p>Heuristics, design critique, fixes</p></div>
    </div>
  </div>`;
}

/* ---------- the month as a dial: two days out of thirty ---------- */
function month() {
  const N = 30;
  const seg = (i, r0, r1, pad = 0.9) => {
    const a = (d) => ((d - 90) * Math.PI) / 180;
    const s = a((i * 360) / N + pad);
    const f = a(((i + 1) * 360) / N - pad);
    const p = (r, t) => `${(260 + r * Math.cos(t)).toFixed(1)},${(260 + r * Math.sin(t)).toFixed(1)}`;
    return `M${p(r0, s)} L${p(r1, s)} A${r1},${r1} 0 0 1 ${p(r1, f)} L${p(r0, f)} A${r0},${r0} 0 0 0 ${p(r0, s)} Z`;
  };
  const segs = Array.from({ length: N }, (_, i) => `<path class="${i < 2 ? "is-short" : i === 2 ? "is-pay" : ""}" d="${seg(i, 150, i < 2 ? 246 : i === 2 ? 226 : 206)}" />`).join("");
  const steps = [
    ["1st", "Rent leaves by autopay. The account is short, so it bounces."],
    ["1st", "An SMS says “NACH mandate returned unpaid”."],
    ["2nd", "Bank charges, a late fee, a call to the landlord."],
    ["3rd", "Salary lands. Two days too late."],
    ["Next", "Same dates, same gap. Nothing has changed."],
  ];
  return `<div class="kd kd-m">
    <svg viewBox="0 0 520 520" role="img" aria-label="A month as a dial of 30 days. Rent leaves on the 1st, salary lands on the 3rd: two days short, every month.">${segs}<text class="kd-m-n" x="260" y="268">2 days</text><text class="kd-m-s" x="260" y="300">short, every month</text></svg>
    <ol>${steps.map(([d, t]) => `<li><b>${e(d)}</b><p>${e(t)}</p></li>`).join("")}</ol>
  </div>`;
}

/* ---------- ideas: six directions, the dropped ones struck through ---------- */
function ideas() {
  const G = [
    ["Warn early", [["3 days before"], ["One plain sentence"], ["Why am I seeing this?"]]],
    ["Offer ways out", [["Move from the savings pot"], ["Pay on salary day"], ["Talk to a person"], ["Salary advance from a partner", 1]]],
    ["Keep trust", [["Passkey above ₹25,000"], ["Undo after a move"], ["Never a link or an OTP"]]],
    ["Work across banks", [["Account Aggregator"], ["One home for all your money"], ["Each bank in its colours"]]],
    ["Be everywhere", [["iPhone Duo rail"], ["iPad split view"], ["Watch complications"], ["Lock-screen widget", 1]]],
    ["Add an assistant", [["Answers with sources"], ["Never moves money alone"], ["Streaks and rewards", 1]]],
  ];
  return `<ul class="kd-ideas">${G.map(([t, xs]) => `<li><h5>${e(t)}</h5><p>${xs.map(([x, off]) => (off ? `<s>${e(x)}</s>` : `<span>${e(x)}</span>`)).join("")}</p></li>`).join("")}</ul>`;
}

/* ---------- where everything lives: an index, not a wiring diagram ---------- */
function structure() {
  const T = [
    ["Home", "Tab", ["All your money", "A bank’s home", "*Ways to cover rent", "*Confirm", "*Moving, then done", "Bank words, explained", "Notifications"]],
    ["Accounts", "Tab", ["Accounts by bank", "An account", "Activity", "One payment", "Link a bank"]],
    ["Scan", "Centre button", ["Scan a QR", "Amount", "UPI PIN", "Paid"]],
    ["Pay", "Tab", ["People and bills", "Bills and autopays", "The rent autopay"]],
    ["Insights", "Tab", ["Six months", "Worth a look", "Where it went", "Goals"]],
    ["Profile", "Avatar, top right", ["Cash-flow cards", "Bills and autopays", "Banks and consents", "PIN and fingerprint", "Language", "Talk to a person"]],
  ];
  return `<div class="kd kd-ia">
    ${say("The rent fix is three taps from Home.")}
    <div class="kd-ia-bar is-night"><b>Onboarding</b><span>Welcome, salary bank, mobile number, code, app PIN, notifications</span></div>
    <div class="kd-ia-cols">${T.map(([t, , xs]) => `<section><h5>${e(t)}</h5><ul>${xs.map((x) => (x[0] === "*" ? `<li class="is-fix">${e(x.slice(1))}</li>` : `<li>${e(x)}</li>`)).join("")}</ul></section>`).join("")}</div>
    <div class="kd-ia-bar is-indigo"><b>From any card</b><span>Why am I seeing this? Ask Khatiq. Talk to a person.</span></div>
  </div>`;
}

/* ---------- the task flow, drawn with the real screens ---------- */
function flow(img) {
  const s = (file, t, d, cls = "") => `<li class="${cls}"><div class="kd-f-shot">${img(file, `${t}: ${d}`)}</div><h5>${e(t)}</h5><p>${e(d)}</p></li>`;
  return `<div class="kd kd-f">
    ${say("No dead ends.")}
    <div class="kd-f-more">
      <section class="is-lav"><h5>When Fix now isn’t right</h5><ul>
        ${s("pay-rent.webp", "Pay rent on 3 Nov", "No fee. The landlord accepts it until the 5th.")}
        ${s("gap-handoff.webp", "Talk to a person", "About 3 minutes. They see what you saw.")}
      </ul></section>
      <section class="is-coral"><h5>If the move fails</h5><ul>
        ${s("gap-error.webp", "Another way still works", "It says why, then points back to the other ways.")}
      </ul></section>
    </div>
  </div>`;
}

/* ---------- decisions: what it was, what it became ---------- */
function decisions(rows) {
  return `<ol class="kd-dec">${rows.map(([day, was, now, why]) => `<li><span>${e(day)}</span><div><s>${e(was)}</s><h5>${e(now)}</h5></div><p>${e(why)}</p></li>`).join("")}</ol>`;
}

/* ---------- targets: people out of ten, counted ---------- */
function targets(rows) {
  return `<ul class="kd-t">${rows
    .map(([n, of, t, how]) => `<li><p class="kd-t-n"><b>${n}</b> of ${of}</p><div class="kd-t-row" aria-hidden="true">${Array.from({ length: of }, (_, i) => `<i${i < n ? ' class="is-on"' : ""}></i>`).join("")}</div><h5>${e(t)}</h5><p>${e(how)}</p></li>`)
    .join("")}</ul>`;
}

module.exports = { journey, feelings, week, month, ideas, structure, flow, decisions, targets };

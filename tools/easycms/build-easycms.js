// Builds projects/easy-cms.html, the Easy CMS case study.
// Shell (nav, footer, theme toggle) is lifted from paraga-mitra.html so the two pages stay in step.
// Screens: assets/easycms/*.webp and the mockups (mock-*.jpg), made by tools/easycms/capture.js.
// Diagrams: tools/easycms/infographics.js. Live prototype: prototypes/easy-cms (npm run build:portfolio
// in "Actual Portfolio/CMS builder"). Icons: Solar (480 Design, CC BY 4.0) via allsvgicons.com.
// Edit this file, not the HTML.
const fs = require("fs");
const path = require("path");
const ig = require("./infographics.js");
const SITE = path.resolve(__dirname, "../..");
const A = "../assets/easycms/";
const src = fs.readFileSync(SITE + "/projects/paraga-mitra.html", "utf8");
const solar = JSON.parse(fs.readFileSync(__dirname + "/solar.json", "utf8"));
// The assistant's faces come from the prototype's own drawing code, so the page can never drift from the app.
const { faceSvg } = require(path.resolve(SITE, "../CMS builder/src/components/assistantFace.ts"));
// [mood, name, when it appears in the prototype]
const MOODS_CS = [
  ["idle", "Ready", "Waiting in the top bar"],
  ["happy", "Hello", "Greets you; nothing waiting"],
  ["thinking", "Thinking", "A short beat before each answer"],
  ["listening", "Listening", "Asks for your message"],
  ["smart", "Smart", "Explains how, or what fails GIGW"],
  ["idea", "Bright idea", "Drafted a notice from your text"],
  ["celebrating", "Celebrating", "Nothing to fix"],
  ["surprised", "Surprised", "Something leaves the site this week"],
  ["sweaty", "Sweaty", "Something was sent back to you"],
  ["sorry", "Sorry", "Could not find it in your text"],
];

// Text escape. Straight apostrophes become typographic ones.
const e = (s) => String(s)
  .replace(/&(?![a-z#0-9]+;)/gi, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/'/g, "’");

// ---------- shell ----------
let head = src.slice(0, src.indexOf("<main"));
const spriteStart = head.indexOf("  <!-- Icon set:");
const spriteEnd = head.indexOf("</svg>", spriteStart) + "</svg>".length;
head = head.slice(0, spriteStart) + "__SPRITE__" + head.slice(spriteEnd);
head = head
  .replace('data-page="parag"', 'data-page="easycms"')
  .replace(/<title>[^<]*<\/title>/, "<title>Easy CMS — Website updates without code | Sthitapragna Kollepara</title>")
  .replace(/<meta name="description" content="[^"]*"/, '<meta name="description" content="Easy CMS: a simpler way for IIT Roorkee admin staff to update a department or centre website without HTML. Guided forms, a true preview, review before publishing, Hindi and English, GIGW checks and an AI helper with guardrails. Research plan, design and a working prototype."')
  .replace("family=Noto+Sans+Devanagari:wght@500;600;700&display=swap", "family=Noto+Sans+Devanagari:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap")
  .replace('<link rel="stylesheet" href="../styles.css" />', '<link rel="stylesheet" href="../styles.css" />\n  <link rel="stylesheet" href="../assets/easycms/easycms.css" />\n  <link rel="stylesheet" href="../assets/easycms/easycms-v2.css" />');
// The share and search tags (canonical, og:*, structured data) belong to this page, not to the
// page the shell is lifted from: keep the ones the current easy-cms.html already carries.
{
  const own = fs.existsSync(SITE + "/projects/easy-cms.html") ? fs.readFileSync(SITE + "/projects/easy-cms.html", "utf8") : "";
  const pageTags = [/<link rel="canonical"[^>]*>/, /<meta property="og:title"[^>]*>/, /<meta property="og:description"[^>]*>/,
    /<meta property="og:url"[^>]*>/, /<meta property="og:image"[^>]*>/, /<script type="application\/ld\+json">[\s\S]*?<\/script>/];
  for (const re of pageTags) {
    const mine = own.match(re);
    if (mine && re.test(head)) head = head.replace(re, () => mine[0]);
  }
}
let tail = src.slice(src.indexOf("  <!-- ===================== LIGHTBOX"));
tail = tail.replace('<script src="../assets/parag/parag.js"></script>', '<script src="../assets/easycms/easycms.js"></script>');

// ---------- icons ----------
const sprite = `  <!-- Icons: Solar by 480 Design (CC BY 4.0), via allsvgicons.com. Linear for detail, bold duotone for tiles. -->
  <svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
${Object.entries(solar.linear).map(([k, v]) => `    <symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join("\n")}
${Object.entries(solar.duo).map(([k, v]) => `    <symbol id="d-${k}" viewBox="0 0 24 24">${v}</symbol>`).join("\n")}
  </svg>`;
const ico = (n) => `<svg class="ec-i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const duo = (n) => `<svg class="ec-i" aria-hidden="true"><use href="#d-${n}"/></svg>`;

// ---------- image sizes, read from the webp headers ----------
function size(file) {
  const b = fs.readFileSync(SITE + "/assets/easycms/" + file);
  const kind = b.toString("ascii", 12, 16);
  if (kind === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (kind === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind === "VP8L") { const n = b.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + ((n >> 14) & 0x3fff)]; }
  return [2880, 1800];
}
const img = (file, alt) => { const [w, h] = size(file); return `<img src="${A}${file}" alt="${e(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async" />`; };
const browser = (file, alt, url = "Easy CMS prototype", cls = "") => `<figure class="ec-browser${cls ? " " + cls : ""}"><div class="ec-browser-bar" aria-hidden="true"><i></i><i></i><i></i><span>${e(url)}</span></div>${img(file, alt)}</figure>`;
const phone = (file, alt) => `<figure class="ec-phone">${img(file, alt)}</figure>`;
const cap = (t) => `<p class="ec-cap">${t}</p>`;

// ---------- layout helpers ----------
// Section head: the title on the left, the phase as ghost text on the right (no pill, no new typeface).
// "Prototype" appears once, on the live prototype itself, not on every section built from it.
const head2 = (id, phase, title, intro) => `
        <div class="plate-head ec-head" id="${id}">
          <h2 class="display section-title">${e(title)}</h2>
          ${phase !== "Prototype" || id === "s-11" ? `<p class="ghost ec-ghost" aria-hidden="true">${e(phase)}</p>` : ""}
          ${intro ? `<div class="section-intro"><p>${e(intro)}</p></div>` : ""}
        </div>`;
// UX laws and Nielsen heuristics each screen applies, shown in a box beside it.
const LAWS = {
  "Nothing registered yet": [["Hick's law", "One action on the page: create the first website."], ["Help and documentation (H10)", "The empty state says what is missing and what happens next."]],
  setup: [["Zeigarnik effect", "Four steps with the current one marked, so the unfinished part stays in view."], ["Error prevention (H5)", "The web address is cleaned as you type, so a link can never break."], ["Recognition over recall (H6)", "Pages are chosen from tiles, not typed from memory."]],
  "What do you want to update?": [["Visibility of system status (H1)", "The greeting names what came back and what comes down this week."], ["Von Restorff effect", "One filled button on the screen: New announcement."], ["Miller's law", "Four counts, not a wall of metrics."], ["Jakob's law", "Navigation on the left, the person and help top right, as in every tool they use."]],
  "Paste the message": [["Flexibility and efficiency (H7)", "Paste the email or WhatsApp forward instead of retyping it."], ["Match with the real world (H2)", "It asks for a message, an email or a circular: their words, not 'import'."]],
  "Filled fields wait for a person": [["Visibility of system status (H1)", "A dashed amber field and a tag mark every suggestion until a person accepts it."], ["Aesthetic and minimalist design (H8)", "One small tag per field instead of five large panels."]],
  "Check them one by one": [["Hick's law", "One field and two choices at a time: Looks right or Clear."], ["Zeigarnik effect", "'Checking 2 of 5' keeps the unfinished fields in mind."], ["User control and freedom (H3)", "Stop for now at any point; nothing is lost."]],
  "Unchecked work is not sent": [["Error prevention (H5)", "Must-fix items block sending; notes can be sent anyway."], ["Recognise, diagnose, recover (H9)", "Plain words, and Go there jumps to the field."]],
  "A Hindi version in one press": [["Consistency and standards (H4)", "GIGW asks for both languages, so the Hindi title is Recommended, not Optional."], ["Visibility of system status (H1)", "Machine translated stays on the field until a person checks it."]],
  "Send to the Coordinator for checking": [["Match with the real world (H2)", "The button names the person who will check it."], ["Error prevention (H5)", "A short dialog lists the notes before anything leaves the editor."]],
  "Where everything stands": [["Visibility of system status (H1)", "Each status is a word, a colour and an icon; counts read as badges."], ["Recognition over recall (H6)", "Search by any word in the title."]],
  review: [["Fitts's law", "Two large buttons at the thumb on a phone: Approve and publish, or Send back."], ["Visibility of system status (H1)", "What changed: the old value struck through, the new one highlighted."], ["User control and freedom (H3)", "Send back with a one-line note that lands beside its field, and Approve keeps an Undo for a few seconds after publishing."]],
  "Help with this screen": [["Help and documentation (H10)", "Help lists what this screen is for, and Show me outlines each control."], ["Jakob's law", "One help button, top right, on every screen."], ["Consistency and standards (H4)", "Help and the assistant share one panel, so there is one place to ask."]],
  "An assistant that reads before it speaks": [["Doherty threshold", "A short thinking beat, well under a second, then the answer."], ["Error prevention (H5)", "It only suggests; drafts open in the form for a person to confirm."], ["Aesthetic-usability effect", "A friendly face whose mood matches the reply."]],
  access: [["Non-text contrast (WCAG 1.4.11)", "Fields, switches and outline buttons keep a 3:1 edge in light and dark."], ["Colour independence", "Status is never colour alone: a word and an icon always come with it."], ["Fitts's law", "Every target is at least 44px."]],
};
const lawsBox = (key) => {
  const l = LAWS[key];
  if (!l) return "";
  return `<aside class="ec-laws" aria-label="UX laws and heuristics applied"><p class="ec-laws-k">UX laws and heuristics applied</p><ul>${l.map(([n, how]) => `<li><b>${e(n)}</b> ${e(how)}</li>`).join("")}</ul></aside>`;
};
const lawsLine = (key) => (LAWS[key] ? `<p class="ec-laws-line"><span>Laws applied</span> ${e(LAWS[key].map(([nm]) => nm).join(", "))}</p>` : "");
const step = (n, label, title, text, why, shot, extra = "", compact = false) => `
          <div class="ec-step reveal">
            <div class="ec-step-text">
              <p class="ec-step-n"><b>${n}</b>${e(label)}</p>
              <h3>${e(title)}</h3>
              <p>${e(text)}</p>
              ${why.length ? `<ul class="ec-why">${why.map((w) => `<li>${ico("CircleCheck")}<span>${e(w)}</span></li>`).join("")}</ul>` : ""}
              ${extra}
              ${compact ? lawsLine(title) : lawsBox(title)}
            </div>
            <div class="ec-step-shot">${shot}</div>
          </div>`;
const callout = (tone, icon, text) => `<p class="ec-callout ec-callout--${tone}">${ico(icon)}<span>${e(text)}</span></p>`;
const chip = (tone, icon, text) => `<span class="ec-chip ec-chip--${tone}">${ico(icon)}${e(text)}</span>`;
const fig = (inner, caption, cls = "") => `<figure class="ec-ig${cls ? " " + cls : ""} reveal">${inner}${caption ? `<figcaption>${caption}</figcaption>` : ""}</figure>`;
// A 1-5 scale drawn as dots, for proto-persona traits.
const scale = (label, n, note) => `<div class="ec-scale"><span class="ec-scale-k">${e(label)}</span><span class="ec-dots" role="img" aria-label="${n} out of 5">${[1, 2, 3, 4, 5].map((i) => `<i${i <= n ? ' class="on"' : ""}></i>`).join("")}</span><span class="ec-scale-n">${e(note)}</span></div>`;

// ---------- design system: the real components ----------
// Every image is cropped from the running prototype by capture.js (group "kit"): from #/kit for loose
// components, and from live screens for stateful ones. Shown at their real size, never larger.
const ver = (f) => require("crypto").createHash("md5").update(fs.readFileSync(SITE + "/assets/easycms/" + f)).digest("hex").slice(0, 8);
const comp = (file, name, rule, alt, span) => {
  const [w, h] = size(file);
  const dark = file.replace(".webp", "-d.webp");
  const hasDark = fs.existsSync(SITE + "/assets/easycms/" + dark);
  const [dw, dh] = hasDark ? size(dark) : [w, h];
  return `<figure class="ec-tile ec-span-${span} ec-comp">
            <figcaption class="ec-tile-k">${e(name)}</figcaption>
            <div class="ec-comp-stage"><img class="ec-l" src="${A}${file}" alt="${e(alt)}" width="${w / 2}" height="${h / 2}" loading="lazy" decoding="async" />${hasDark ? `<img class="ec-d" src="${A}${dark}" alt="${e(alt)}, dark mode" width="${dw / 2}" height="${dh / 2}" loading="lazy" decoding="async" />` : ""}</div>
            <p class="ec-tile-note">${e(rule)}</p>
          </figure>`;
};

// The design system as one bento grid: foundations first, then the real components, each a tile of the same kind.
const designSystem = () => `
        <div class="ec-bento">
          <section class="ec-tile ec-span-12" aria-label="Colour palette">
            <p class="ec-tile-k">Colour: one blue for actions, amber only for AI, orange only for alerts</p>
            <div class="ec-swatches">
              <div class="ec-sw ec-sw--wide" style="background:#0056ff"><b>Royal Blue</b><span>#0056FF<br>Actions and focus</span></div>
              <div class="ec-sw" style="background:#2277ff;color:#000"><b>Azure</b><span>#2277FF<br>Hover and links</span></div>
              <div class="ec-sw ec-sw--dark-ink" style="background:#e3e7fc"><b>Soft Lavender</b><span>#E3E7FC<br>Tints</span></div>
              <div class="ec-sw" style="background:#4737ff"><b>Vivid Blue</b><span>#4737FF<br>Centre site accent</span></div>
              <div class="ec-sw ec-sw--dark-ink" style="background:#ddf5ea;color:#0d4a31"><b>Mint</b><span>#DDF5EA<br>Live</span></div>
              <div class="ec-sw ec-sw--dark-ink" style="background:#ffc233;color:#2a1800"><b>Sunlit Amber</b><span>#FFC233<br>The helper and the assistant</span></div>
              <div class="ec-sw" style="background:#f75c03;color:#1d0a00"><b>Vivid Orange</b><span>#F75C03<br>Alerts only</span></div>
              <div class="ec-sw ec-sw--wide" style="background:#10142a"><b>Ink</b><span>#10142A<br>Text</span></div>
              <div class="ec-sw ec-sw--wide ec-sw--dark-ink" style="background:#f3f5fa;color:#10142a"><b>Chrome</b><span>#F3F5FA<br>The frame around the page</span></div>
            </div>
          </section>

          <figure class="ec-tile ec-span-4 ec-mark"><figcaption class="ec-tile-k">Logo</figcaption><img src="${A}logo.svg" alt="The Easy CMS logo: a frosted tile with a white pencil over a tilted blue tile, and a small amber spark" width="96" height="96" /><p class="ec-tile-note">A frosted page over a tilted one: an edit about to land.</p></figure>
          <figure class="ec-tile ec-span-4 ec-mark"><figcaption class="ec-tile-k">App icon</figcaption><img src="${A}app-icon.svg" alt="The Easy CMS app icon: the two tiles on a Royal Blue squircle" width="96" height="96" /><p class="ec-tile-note">The same tiles on Royal Blue for the home screen.</p></figure>
          <figure class="ec-tile ec-span-4 ec-mark"><figcaption class="ec-tile-k">Assistant</figcaption><img src="${A}assistant.svg" alt="The assistant's face: an amber squircle wearing round glasses, with glowing eyes behind dark lenses" width="96" height="96" /><p class="ec-tile-note">Glasses, because it reads before it answers.</p></figure>

          <section class="ec-tile ec-span-7 ec-row2" aria-label="Type">
            <p class="ec-tile-k">Type: Plus Jakarta Sans and Noto Sans Devanagari</p>
            <div class="ec-type">
              <div class="ec-type-row"><small>Display 48</small><span style="font-size:2.6rem;font-weight:750;letter-spacing:-0.035em;line-height:1.05">Namaste, Ashish</span></div>
              <div class="ec-type-row"><small>Heading 36</small><span style="font-size:2.1rem;font-weight:750;letter-spacing:-0.025em;line-height:1.1">My updates</span></div>
              <div class="ec-type-row"><small>Title 26</small><span style="font-size:1.6rem;font-weight:700;letter-spacing:-0.02em">Post an announcement</span></div>
              <div class="ec-type-row"><small>Body 17</small><span style="font-size:1.06rem;line-height:1.5">17 px at 1.5 line height, in rem, so text size scales the layout.</span></div>
              <div class="ec-type-row"><small>Small 13</small><span style="font-size:0.8125rem;line-height:1.45">Hints under each field: Say what it is in a few words.</span></div>
              <div class="ec-type-row"><small>Hindi</small><span class="ec-hi" style="font-size:1.25rem;font-weight:600">आज आप क्या अपडेट करना चाहते हैं?</span></div>
            </div>
          </section>
          <section class="ec-tile ec-span-5" aria-label="Icons">
            <p class="ec-tile-k">Icons: Solar, duotone for tiles, linear for controls</p>
            <div class="ec-icons">${["Megaphone", "CalendarDays", "Presentation", "UserRound", "FileText", "Sparkles", "Languages", "ShieldCheck"].map((n) => `<span class="duo">${duo(n)}</span>`).join("")}${["House", "ListChecks", "Globe", "Paperclip", "Users", "Settings", "Send", "Undo2", "History", "Eye", "ClipboardCheck", "LifeBuoy", "CircleCheck", "Hourglass", "Archive", "TriangleAlert"].map((n) => `<span>${ico(n)}</span>`).join("")}</div>
          </section>

          <section class="ec-tile ec-span-5" aria-label="Motion">
            <p class="ec-tile-k">Motion: springs that settle, never bounce</p>
            <svg viewBox="0 0 240 90" aria-hidden="true" class="ec-spring-svg"><path d="M8 82 C 60 82, 70 12, 120 10 S 200 10, 232 10" fill="none" class="spring-on" stroke-width="3" stroke-linecap="round"/><path d="M8 82 C 50 82, 60 -2, 105 6 S 150 24, 175 12 S 215 8, 232 10" fill="none" class="spring-off" stroke-width="2" stroke-dasharray="4 5" stroke-linecap="round"/></svg>
            <p class="ec-tile-note">Solid: the critically damped spring, 0.4 s for panels. Dashed: the bounce it avoids. With reduced motion, panels simply appear.</p>
          </section>
          <section class="ec-tile ec-span-12 ec-tile--strip" aria-label="Shape and spacing">
            <p class="ec-tile-k">Shape and spacing: in rem, so everything grows with the text size</p>
            <div class="ec-shape">
              <span style="border-radius:12px"><b>12</b>chips</span>
              <span style="border-radius:16px"><b>16</b>fields</span>
              <span style="border-radius:24px"><b>24</b>panels</span>
              <span style="border-radius:999px"><b>pill</b>buttons</span>
            </div>
            <div class="ec-space" aria-hidden="true">${[4, 8, 12, 16, 20, 24, 32, 48].map((n) => `<i style="width:${n}px"></i>`).join("")}</div>
            <p class="ec-tile-note"><b>44 px</b> minimum target. Spacing steps of 4 px.</p>
          </section>

          <p class="ec-bento-k ec-span-12">Components: cropped from the working prototype at real size, in the page's theme</p>
          ${comp("k-buttons.webp", "Buttons", "44 px tall; the label names the result. One primary per screen, amber only when the AI acts.", "Buttons: Send to the Coordinator for checking, Check before sending, Save draft, A Hindi version in one press in amber, Use an example message, Discard draft, small buttons, a disabled Send and an icon-only arrow", 7)}
          ${comp("k-status.webp", "Status chips", "Word, colour and icon together, so status never depends on colour alone.", "Status chips in two sizes: Draft, Waiting for review, Sent back, Approved, Live and Expired", 5)}
          ${comp("k-tabs.webp", "Tabs and badges", "Counts read as badges: blue for a total, orange when you are needed, outlined at zero.", "Tabs with count badges, language and preview-size toggles, and orange navigation badges", 7)}
          ${comp("k-controls.webp", "Settings controls", "A switch for on and off, a stepper for text size, a slider for contrast.", "Theme, movement and helper switches, a text-size stepper and a contrast slider", 5)}
          ${comp("k-actionbar.webp", "Action bar", "Pinned under the form: saved state, undo and history on the left, the next step on the right.", "The editor's action bar: Saved, undo, history, Save draft, Check before sending and Send to the Coordinator for checking", 12)}
          ${comp("k-field-ai.webp", "Filled by the helper", "Dashed amber until a person presses Looks right.", "A title field filled by the helper with a dashed amber border and Looks right and Clear", 4)}
          ${comp("k-field-hindi.webp", "Machine-translated Hindi", "Labelled until someone has read it.", "The Hindi title field labelled machine translated, with I checked it", 4)}
          ${comp("k-field-note.webp", "Note from the reviewer", "The note sits on the field it is about.", "A date field with the Coordinator's note above it", 4)}
          ${comp("k-helper.webp", "Helper card", "Paste a message; it fills the form and says what it could not find.", "The helper card with a pasted call for applications and the fields it filled", 4)}
          ${comp("k-check.webp", "Check before sending", "Plain words, each with a Go there link to the field.", "The check panel listing what to confirm before sending", 4)}
          ${comp("k-rail.webp", "Navigation rail", "One active pill, an orange badge for what came back.", "The navigation rail with Home active and an orange badge on My updates", 4)}
          ${comp("k-assistant.webp", "Assistant", "Its own amber; each reply shows the face it was said in.", "The assistant button, suggestion chips and a short conversation with thinking and surprised faces", 6)}
          ${comp("k-dialog.webp", "Dialog", "The only blocking surface, and the only place with a scrim.", "A dialog: Send with these notes? with Fix them first and Send anyway", 6)}
          ${comp("k-counts.webp", "Counts", "A label, the number at regular weight and a plain caption. No icons, no deltas.", "Four counts: Drafts 1, Waiting for review 1, Live 13 and Expiring soon 2", 12)}
          ${comp("k-tasks.webp", "Needs your attention", "What came back first, then unsent drafts, each with the one thing to do.", "The queue: a sent-back call for applications with the Coordinator note, and a draft lecture series, each with an outlined action", 7)}
          ${comp("k-health.webp", "Website health", "GIGW checks as a short to-do list, each with a count and Fix.", "The website health panel with counts and Fix links", 5)}
          ${comp("k-board.webp", "On your website now", "The centre's notice board as visitors see it, with when each notice leaves.", "The notice board: dates, titles and Leaves in 5 days in amber", 12)}
          ${comp("k-file.webp", "File field", "Drop or choose. A picture also needs a description.", "The attachment field showing a PDF with Replace and Remove", 4)}
          ${comp("k-toast.webp", "Toast", "Says what happened, in the person's terms.", "A toast confirming the update was sent to the Coordinator", 4)}
          ${comp("k-people.webp", "People and empty states", "Initials where a photo would be; an empty state says what will appear.", "Three initial avatars and an empty state", 4)}
          ${comp("k-updates.webp", "Updates table", "Status, Hindi version, owner and last change on every row.", "The My updates table with status chips and Hindi version", 12)}
        </div>`;

// ---------- page ----------
// Hero collage: [file, width, height, alt, position class]
const HERO = [
  ["mock-angled.jpg", 1472, 1962, "An angled monitor showing the Easy CMS home: Namaste, Ashish, the New announcement button, and the counts of drafts, waiting, live and expiring items", "angled"],
  ["mock-desk.jpg", 2400, 1800, "Someone at a desk working in Easy CMS: the editor with a helper-filled announcement on the left and the live preview of the centre's Announcements page on the right", "desk"],
  ["mock-phone.jpg", 1600, 1600, "A hand holding a phone with the reviewer's screen: a round table notice waiting for review, with Send back with a note and Approve and publish", "phone"],
  ["mock-appicon.jpg", 1600, 1600, "Close-up of a phone's home screen with the Easy CMS app icon, a frosted tile and a pencil over a tilted blue tile, with an orange badge showing 2", "icon"],
];

const JOURNEY = [
  ["Empathise", "#s-01", "Read a live site before asking anyone", "Audit, stakeholders, proto-personas, a research plan"],
  ["Define", "#s-05", "Low digital literacy, not low literacy", "Other teams’ findings, a design brief, eight principles"],
  ["Ideate", "#s-07", "Nothing goes public without a person", "Brainstorm, roles, workflow, helper limits"],
  ["Prototype", "#s-11", "Build it to work, not just to look right", "A live prototype, setup, editor, review, system"],
  ["Test", "#s-19", "Same tasks, Chakra against Easy CMS", "Targets and two test rounds"],
];

const main = `<main id="top">
    <section class="section case-head" id="ec-top">
      <div class="wrap">
        <a class="case-back" href="../#work"><span aria-hidden="true">&larr;</span> All projects</a>

        <!-- Hero: every mockup composed into one scene with the title, before the case study begins. -->
        <div class="ec-hero reveal">
          <div class="ec-hero-glow" aria-hidden="true"></div>
          <div class="ec-hero-text">
            <div class="ec-hero-titles">
              <h1 class="display case-title"><img class="ec-hero-logo" src="${A}logo.svg" alt="" width="40" height="40" />Easy CMS</h1>
              <p class="case-sub">A simpler way for institute staff to update a content-heavy website, without learning HTML</p>
            </div>
            <div class="ec-hero-copy">
            <ul class="ec-hero-facts">
              <li>${ico("Users")}<span><b>For</b> admin staff at IIT Roorkee</span></li>
              <li>${ico("Globe")}<span><b>Demo</b> AMRUT Centre website</span></li>
              <li>${ico("Code")}<span><b>Built</b> a working prototype</span></li>
            </ul>
            <div class="ec-hero-cta">
              <a class="ec-hero-btn" href="#s-11">Try the prototype ${ico("ArrowRight")}</a>
              <a class="ec-hero-link" href="#ec-journey-h">Read the journey</a>
            </div>
            </div>
          </div>
          <div class="ec-stage ec-stage--photo" role="group" aria-label="Easy CMS on a computer and a phone. Select a photo to see it full size.">
            <figure class="ec-shot ec-shot--desk"><img src="${A}mock-pair.webp" srcset="${A}mock-pair-1200.webp 1200w, ${A}mock-pair.webp 2400w" sizes="(max-width: 640px) 92vw, 56vw" alt="Two people at a desk looking at the Easy CMS editor on a large monitor: a form the helper has filled on the left, and the live preview of the centre's Announcements page on the right" width="2400" height="1800" decoding="async" fetchpriority="high" /></figure>
            <figure class="ec-shot ec-shot--phone"><img src="${A}mock-hand.webp" srcset="${A}mock-hand-900.webp 900w, ${A}mock-hand.webp 1600w" sizes="(max-width: 640px) 92vw, 42vw" alt="A hand holding a phone with the reviewer's screen: a round table notice waiting for review, with Send back with a note and Approve and publish" width="1600" height="1600" decoding="async" /></figure>
          </div>
        </div>

        <div class="case-brief reveal" data-delay="3">
          <div class="case-brief-row">
            <h2 class="case-brief-key">Objective</h2>
            <div class="case-brief-val">
              <p>At IIT Roorkee, every notice, event and faculty change on a department or centre website goes through Chakra, a CMS that accepts only HTML. The people who own those updates are admin staff, not coders. Easy CMS lets them post a correct, accessible, bilingual update by filling a familiar form, and lets a faculty reviewer approve it from a true preview before anything goes public.</p>
            </div>
          </div>
          <div class="case-brief-row">
            <h2 class="case-brief-key">Outcomes</h2>
            <div class="case-brief-val">
              <ul class="case-outcomes">
                <li>Guided editor</li>
                <li>True live preview</li>
                <li>Review and approval loop</li>
                <li>AI helper with guardrails</li>
                <li>Hindi and English UI</li>
                <li>GIGW 3.0 checks</li>
                <li>Website setup for the Computer Centre</li>
                <li>Design system</li>
              </ul>
            </div>
          </div>
        </div>

        <dl class="case-meta reveal" data-delay="4">
          <div><dt>Tools</dt><dd>FigJam, Figma, React, Vite and TypeScript, Motion, Solar icons, coded with Claude Code</dd></div>
        </dl>
      </div>
    </section>

    <section class="section case-plates">
      <div class="wrap">

        <nav class="ec-journey reveal" aria-labelledby="ec-journey-h">
          <div class="ec-journey-head">
            <h2 class="ec-journey-title" id="ec-journey-h">The design and decision journey</h2>
          </div>
          <ol class="ec-journey-line">
            ${JOURNEY.map(([phase, href, decision, what], i) => `<li>
              <a href="${href}">
                <span class="ec-j-node" aria-hidden="true">${i + 1}</span>
                <span class="ec-j-phase">${e(phase)}</span>
                <span class="ec-j-decision">${e(decision)}</span>
                <span class="ec-j-what">${e(what)}</span>
              </a>
            </li>`).join("")}
          </ol>
          <p class="ec-journey-loop">${ico("RotateCcw")} Test results go back to Define before anything ships.</p>
        </nav>
${head2("s-01", "Empathise", "The problem", "Chakra accepts only HTML. I have done this job myself and could not hand it over: every update came back to one desk.")}
        <div class="ec-split reveal">
          ${fig(ig.problemLoop() + ig.loopList(), "Today’s loop, from a message to a fix. The mistake is found by a reader, after it is public.")}
          <dl class="ec-bignums">
            <div><dt>1</dt><dd>format Chakra accepts in content fields: <b>HTML</b></dd></div>
            <div><dt>5</dt><dd>kinds of update make up most of the work</dd></div>
            <div><dt>88</dt><dd>mandatory guidelines in <b>GIGW 3.0</b></dd></div>
            <div><dt>0</dt><dd>previews or reviews before an update goes live in Chakra, from my own time doing the job</dd></div>
          </dl>
        </div>
${head2("s-02", "Empathise", "What a live site shows", "Before any interview, I mapped the public menu of one centre’s website. The mistakes that hand-written HTML invites are visible from the outside.")}
        <div class="ec-split ec-split--wide reveal">
          <div>${fig(ig.sitemap() + ig.sitemapList(), "", "ec-ig--flush")}</div>
          <div class="ec-flags">
            <p class="ec-flags-k"><span class="ec-dot-org" aria-hidden="true"></span>Seen on the live site</p>
            <div class="ec-flag-item"><b>Menu labels that open the wrong page</b><code class="ec-url">About Us → …/<mark>About MoHUA.html</mark><br>About IITR → …/<mark>About CUPCB.html</mark></code></div>
            <div class="ec-flag-item"><b>Spaces inside web addresses</b><code class="ec-url">…/Capacity Building<mark>&nbsp;</mark>/Faculty<mark>&nbsp;</mark>.html</code></div>
            <div class="ec-flag-item ec-flag-item--idea"><b>Most pages are lists</b><span>Announcements, lectures, workshops and people repeat the same shapes: they can be forms and cards, not free HTML.</span></div>
          </div>
        </div>
${head2("s-03", "Empathise", "Who it touches", "From the staff who post updates to the bodies that set the rules for every government site.")}
        <div>${fig(ig.stakeholders() + ig.stakeList(), "", "ec-ig--stake")}</div>
        <p class="ec-cap ec-cap--stake">The nearer the centre, the more often a group touches an update. GIGW 3.0 brings 88 mandatory guidelines; MoHUA runs AMRUT 2.0; NIC hosts government sites on S3WaaS.</p>
        <div class="ec-ppl reveal" aria-label="Proto-personas">
          <div class="ec-ppl-head"><h3>Proto-personas</h3><p>Assumptions the interviews will test, not findings.</p></div>
          ${[
            ["The office assistant", "Editor", "I need to post today’s circular before the office closes, without calling anyone for help.", [["Word, email, WhatsApp", 5, "fluent"], ["HTML", 0, "none"], ["Updates", 4, "most days"], ["Device", 2, "office PC"]]],
            ["The faculty coordinator", "Reviewer", "I want to see each update as readers will, then approve it or say what to fix in one line.", [["Time to check", 1, "between classes"], ["On a phone", 5, "mostly"], ["Updates", 2, "checks, never writes"], ["Patience for tools", 1, "very little"]]],
            ["The new hand-over editor", "Editor, first week", "I want to finish a real update in my first session, and still remember how three weeks later.", [["Training", 0, "none"], ["Confidence", 1, "low"], ["Updates", 1, "now and then"], ["Need to remember", 5, "high"]]],
          ].map(([name, role, goal, traits], i) => `<article class="ec-pc ec-pc--${i + 1}">
            <div class="ec-pc-id">
              <div><h3>${e(name)}</h3><p class="ec-pc-role">${e(role)}</p></div>
              <p class="ec-pc-quote">${e(goal)}</p>
            </div>
            <dl class="ec-pc-tr">${traits.map(([l, n, note]) => `<div><dt>${e(l)}</dt><dd class="ec-pc-note">${e(note)}</dd><dd class="ec-pc-bar"><span role="img" aria-label="${n} out of 5">${[1, 2, 3, 4, 5].map((k) => `<i${k <= n ? ' class="on"' : ""}></i>`).join("")}</span></dd></div>`).join("")}</dl>
          </article>`).join("")}
        </div>
${head2("s-04", "Empathise", "The research plan", "Four questions, each with the method that answers it and the assumptions it tests. Planned, not yet run.")}
        <div class="ec-plan reveal">
          <table class="ec-rq">
            <caption class="sr-only">Research plan: question, method and participants, assumptions to test</caption>
            <thead><tr><th scope="col">Question</th><th scope="col">Method</th><th scope="col">Assumptions it tests</th></tr></thead>
            <tbody>
              ${[
                ["How do staff update the site today, and where does it break?", "6", "editors", "Contextual inquiry at their desks", ["Staff keep cheat sheets of HTML", "Pasting from Word breaks pages", "English-only words cause hesitation"]],
                ["How do reviewers check an update before it goes up?", "3", "reviewers", "Interviews with HoDs and coordinators", ["Review happens on WhatsApp", "Readers find the errors first"]],
                ["Who owns a page, and who takes old ones down?", "3", "stakeholders", "Talks with the Computer Centre and HoDs", ["Old notices never come down"]],
                ["How long do routine updates take now?", "3", "tasks", "Timed baseline in Chakra", ["Today’s tools make simple updates slow"]],
              ].map(([q, n, unit, how, hy]) => `<tr><th scope="row">${e(q)}</th><td><b class="ec-rq-n">${n}<span>${e(unit)}</span></b><span class="ec-rq-how">${e(how)}</span></td><td><ul>${hy.map((h) => `<li>${e(h)}</li>`).join("")}</ul></td></tr>`).join("")}
            </tbody>
          </table>
          <div class="ec-tasks-wrap">
            <h3>The three timed tasks</h3>
            <p>The same tasks run again in Easy CMS when it is tested, so the two can be compared.</p>
            <ol class="ec-tasks">
              <li>${duo("FileText")}<b>Post a circular</b><span>with a PDF</span></li>
              <li>${duo("Presentation")}<b>Add a workshop</b><span>date, venue, poster, link</span></li>
              <li>${duo("UserRound")}<b>Change a faculty profile</b><span>designation and photo</span></li>
            </ol>
          </div>
        </div>
${head2("s-05", "Define", "What other teams found", "The problem is common across government and university sites. Tools solve hosting and compliance; nobody solved the editing.")}
        <ol class="ec-findings reveal">
          ${[
            ["Updates wait in an IT queue", "Owners publish, with review", "DoT", "https://web.archive.org/web/20240706001439/https://dot.gov.in/sites/default/files/2014%2007%2003%20Minutes%20of%20DOT%20Website%20Meeting.pdf?download=1"],
            ["No owner, so pages go stale", "Owner and date on every page", "EasyContent", "https://easycontent.io/resources/managing-multi-department-content-on-government-websites/"],
            ["Hard tools, untrained teams", "Teaching is the product", "Ad Hoc", "https://cdn.adhoc.team/website-modernization"],
            ["GIGW asks for creator help", "Checks inside the editor", "GIGW 3.0", "https://guidelines.india.gov.in/?p=10063"],
            ["S3WaaS solves hosting", "Be the editing layer", "NIC", "https://egovernance.vikaspedia.in/viewcontent/e-governance/digital-india/s3waas-for-government-department-websites?lgn=en"],
            ["Draft ≠ live is the top pain", "Preview is the real page", "Drupal", "https://groups.drupal.org/node/277458"],
            ["Infrequent editors forget", "Design for memorability", "Leicester", "https://ucm.le.ac.uk/?p=162"],
            ["Literacy is not one group", "Low digital literacy, not low literacy", "CHI 2009", "https://www.dgp.toronto.edu/public_user/ravin/papers/chi2009_literacy.pdf"],
          ].map(([a, b, srcName, href]) => `<li><span class="ec-f-a">${e(a)}</span><span class="ec-f-arrow" aria-hidden="true"></span><span class="ec-f-b">${e(b)}</span><a class="ec-f-src" href="${href}" target="_blank" rel="noopener">${e(srcName)}<span class="sr-only"> (opens a source)</span></a></li>`).join("")}
        </ol>
${head2("s-06", "Define", "The design brief", "What the desk research adds up to, and what the design has to do.")}
        <div class="ec-brief reveal">
          <div class="ec-brief-hmw">
            <p class="ec-brief-k">How might we</p>
            <p class="ec-brief-q">help office staff who update the site a few times a month publish a correct, bilingual update on their own, while a person they trust still approves it?</p>
          </div>
          <dl class="ec-brief-dl">
            <div><dt>The problem</dt><dd>Chakra accepts only HTML, so every update waits for the one person who can write it.</dd></div>
            <div><dt>Who it is for</dt><dd>Infrequent editors with low digital, not low general, literacy; reviewers on a phone.</dd></div>
            <div><dt>It must not</dt><dd>Let anything go public without a person, or break GIGW.</dd></div>
            <div><dt>Success means</dt><dd>The three tasks done without help, faster than in Chakra, with fewer errors reaching readers.</dd></div>
          </dl>
        </div>
${head2("s-06b", "Define", "Principles from the brief", "Apple’s design principles, turned into eight rules the brief can be checked against.")}
        ${fig(ig.wheel() + ig.wheelList(), "", "ec-ig--center ec-ig--wheel")}
${head2("s-07", "Ideate", "Brainstorm", "Six directions from one idea, with what reached the prototype and what was parked for later.")}
        <div class="reveal">${fig(ig.mindmap() + ig.mindList(), "", "ec-ig--flush ec-ig--mind")}</div>
        <p class="ec-legend reveal"><span class="ec-lg-on"></span>In the prototype <span class="ec-lg-off"></span>Parked</p>
${head2("s-08", "Ideate", "Roles and access", "Three user roles, each with its own navigation. Editors get six sections, none nested; the others see only what their job needs.")}
        <div class="ec-ia reveal">
          <div class="ec-ia-col ec-ia-col--editor">
            <p class="ec-ia-role">${ico("PenLine")} Editor</p>
            <p>Office staff who write updates</p>
            <ul class="ec-ia-list">
              <li>${ico("House")}Home<small>Today’s work</small></li>
              <li>${ico("ListChecks")}My updates<small>Drafts, sent back, live</small></li>
              <li>${ico("Globe")}Website<small>Pages, owners, last updated</small></li>
              <li>${ico("Paperclip")}Files<small>PDFs and pictures</small></li>
              <li>${ico("Users")}Team<small>Hand the work to someone else</small></li>
              <li>${ico("Settings")}Settings<small>Language, size, contrast</small></li>
            </ul>
          </div>
          <div class="ec-ia-col">
            <p class="ec-ia-role">${ico("ClipboardCheck")} Reviewer</p>
            <p>HoD or centre coordinator, mostly on a phone</p>
            <ul class="ec-ia-list">
              <li>${ico("ClipboardCheck")}To check<small>Approve, or send back</small></li>
              <li>${ico("Globe")}Website<small>The site as readers see it</small></li>
            </ul>
          </div>
          <div class="ec-ia-col">
            <p class="ec-ia-role">${ico("ShieldCheck")} Computer Centre</p>
            <p>Manages access, never edits content</p>
            <ul class="ec-ia-list">
              <li>${ico("Globe")}Websites<small>Register and set up</small></li>
              <li>${ico("ShieldCheck")}People<small>Who updates which parts</small></li>
            </ul>
          </div>
        </div>
${head2("s-09", "Ideate", "The publishing workflow", "Five states, and the action that moves an update from one to the next. Only a reviewer’s approval makes it public.")}
        <div class="reveal">${fig(ig.workflow() + ig.workflowList(), "", "ec-ig--flush ec-ig--flow")}</div>
${head2("s-10", "Ideate", "An AI helper, with limits", "Where the helper sits in the flow: it turns rough text into suggestions, and people make every decision after that.")}
        <div class="reveal">${fig(ig.helperFlow() + ig.helperList(), "", "ec-ig--flush ec-ig--flow")}</div>
        <div class="ec-never-wrap reveal">
          <h3>It never</h3>
          <ul class="ec-never" aria-label="What the helper never does">
            ${["Publishes on its own", "Invents a date, name or link", "Leaves a filled field unmarked", "Reads staff records or other pages", "Stays on when switched off"].map((x) => `<li>${e(x)}</li>`).join("")}
          </ul>
        </div>
${head2("s-11", "Prototype", "Try the prototype", "The working prototype, live on this page. Switch roles, post an update, approve it, then open the website to see it published.")}
        <div class="ec-live reveal">
          <div class="ec-live-bar" role="group" aria-label="Start the prototype as">
            ${[["editor", "Editor", "PenLine"], ["reviewer", "Reviewer", "ClipboardCheck"], ["admin", "Computer Centre, new installation", "ShieldCheck"]].map(([r, l, icon], i) => `<button type="button" class="ec-live-role" data-role="${r}"${i ? "" : ' aria-pressed="true"'}${i ? ' aria-pressed="false"' : ""}>${ico(icon)}${e(l)}</button>`).join("")}
            <a class="ec-live-open" href="../prototypes/easy-cms/index.html#/home" target="_blank" rel="noopener">${ico("ExternalLink")}Open full screen<span class="sr-only"> (new tab)</span></a>
          </div>
          <figure class="ec-browser ec-live-frame">
            <div class="ec-browser-bar" aria-hidden="true"><i></i><i></i><i></i><span>Easy CMS prototype</span></div>
            <iframe src="../prototypes/easy-cms/index.html#/home" title="Easy CMS prototype" loading="lazy"></iframe>
          </figure>
          <p class="ec-cap">Runs in your browser with sample content. Changes stay on this device; switching role starts the demo again.</p>
        </div>
${head2("s-12", "Prototype", "Setting up a website", "On a new installation, no department or centre is registered. The Computer Centre creates the first website in four short steps.")}
        <div class="ec-steps">
${step(1, "Computer Centre", "Nothing registered yet", "The first screen says what is missing and what happens next. Only the Computer Centre sees it.", ["One action on the page", "Editors and reviewers see “not set up yet”"], browser("d-admin-empty.webp", "Easy CMS first-run screen for the Computer Centre: No department or centre has a website here yet, with a Create a new website button and three steps"))}
        </div>
        <div class="ec-wiz reveal" data-gallery="setup">
          <figure>${browser("d-wiz-1-address.webp", "Wizard step 1: unit type, full name, short name, Hindi name and a web address that is cleaned automatically")}${cap("<b>1. Whose website.</b> Spaces and capitals are cleaned so links never break.")}</figure>
          <figure>${browser("d-wiz-2.webp", "Wizard step 2: tiles for Announcements, Events and lectures, Workshops and training, People and About us, with one switched off")}${cap("<b>2. Pages.</b> Labels follow the unit: a centre gets Announcements.")}</figure>
          <figure>${browser("d-wiz-3.webp", "Wizard step 3: editor and reviewer names and emails")}${cap("<b>3. People.</b> One editor and one reviewer to begin.")}</figure>
          <figure>${browser("d-wiz-4.webp", "Wizard step 4: a summary beside a live preview of the new, still empty website")}${cap("<b>4. Check and create.</b> A first look at the empty site.")}</figure>
        </div>
        ${lawsBox("setup")}
        <div class="ec-pair reveal" style="margin-top:1.5rem">
          <div>${browser("d-admin-sites.webp", "The Websites list after creation, with the new Centre for Transportation Systems card waiting for its first update")}${cap("The new site waits for its first update.")}</div>
          <div>${browser("d-people.webp", "People screen: who can update which parts of each website, with section toggles per person")}${cap("Access per website and per section. No content here.")}</div>
        </div>
${head2("s-13", "Prototype", "The editor, step by step", "Posting an announcement from a message that arrived on WhatsApp.")}
        <div class="ec-steps">
${step(1, "Helper", "Paste the message", "Most updates already arrive as an email or a WhatsApp forward, so the editor pastes it in.", [], browser("d-editor-paste.webp", "Editor with the Have the message already panel open and an example call for applications pasted in"), "", true)}
${step(2, "Helper", "Filled fields wait for a person", "Every field the helper filled stays dashed amber until a person checks it.", [], browser("d-editor-filled.webp", "Editor after the helper filled the form: an amber strip saying the helper filled 5 fields, dashed amber fields each tagged Filled by the helper, and the live preview of the centre's Announcements page"), "", true)}
${step(3, "Review", "Check them one by one", "One field at a time, with two answers: Looks right, or Clear.", [], browser("d-editor-reviewstep.webp", "The review step: the strip reads Checking 1 of 5: Title, and the title field asks The helper filled this from your message. Is it right? with Looks right and Clear"), "", true)}
${step(4, "Check", "Unchecked work is not sent", "Must-fix items block sending; a missing Hindi title is only a note.", [], browser("d-editor-check.webp", "The check panel listing five things to fix: each field the helper filled still needs a person to confirm it"), "", true)}
${step(5, "Hindi", "A Hindi version in one press", "The Hindi title stays labelled Machine translated until someone checks it.", [], browser("d-editor-hindi.webp", "The Title in Hindi field with a machine-drafted translation and a Machine translated, check before publishing label"), "", true)}
${step(6, "Send", "Send to the Coordinator for checking", "The button names the person who will check it.", [], browser("d-editor-send-dialog.webp", "Send with these notes dialog listing one note about the machine-translated Hindi title, with Fix them first and Send anyway"), "", true)}
${step(7, "My updates", "Where everything stands", "Every update with its state, its owner and its Hindi version.", [], browser("d-updates-review.webp", "My updates board filtered to Waiting for review, showing the new call for applications and a round table notice"), "", true)}
        </div>
${head2("s-14", "Prototype", "Review, mostly on a phone", "What changed, the notes the editor saw, and the page as readers will see it. One tap approves; one line sends it back.")}
        <div class="ec-trio reveal" data-gallery="review">
          <div>${phone("p-review.webp", "Reviewer on a phone: a round table notice waiting for review, with Send back with a note and Approve and publish")}${cap("<b>Decide.</b> Two big buttons.")}</div>
          <div>${phone("p-review-preview.webp", "Reviewer on a phone looking at the phone preview of the announcement")}${cap("<b>Preview.</b> The real page.")}</div>
          <div>${phone("p-published.webp", "The centre's Announcements page on a phone after approval")}${cap("<b>Published.</b> Live at once.")}</div>
        </div>
        <div class="ec-pair reveal" style="margin-top:1.5rem">
          <div>${browser("d-review-detail.webp", "Reviewer desktop view: a What changed panel with the old and new values, beside the preview")}${cap("<b>What changed.</b> Old struck through, new highlighted.")}</div>
          <div>${browser("d-returned-field.webp", "The editor's form with the reviewer's note shown beside the removal date field it refers to")}${cap("<b>Sent back.</b> The note lands beside its field.")}</div>
        </div>
        ${lawsBox("review")}
${head2("s-15", "Prototype", "The preview is the real page", "The preview and the public site use the same components and the same data. The centre’s site was redesigned too: blue with purple accents, orange only for alerts.")}
        <div class="ec-mix reveal">
          <div>${browser("d-site-home.webp", "The AMRUT Centre home page: floating menu, a blue hero with a Next up lecture card and an orange Last date soon workshop card, an at-a-glance band with counts, and announcement, event and workshop panels", "iitr.ac.in/centres/amrut-centre-urban-planning", "ec-site")}</div>
          <div>${phone("p-editor-preview.webp", "Editor on a phone switched to the Preview tab, showing the new announcement highlighted on the centre's site")}${cap("Form and preview are two tabs on a phone.")}</div>
        </div>
${head2("s-16", "Prototype", "Help and the assistant", "One button, top right on every screen. It answers from the website itself and points at the controls it talks about.")}
        <div class="ec-steps">
${step("?", "Help", "Help with this screen", "The assistant lists what this screen is for. Show me closes the panel and outlines each control.", ["Answers point at real controls"], browser("d-help.webp", "The assistant open beside an event form, listing the steps for this screen, each with a Show me button"))}
${step("AI", "Assistant", "An assistant that reads before it speaks", "It wears glasses because its job is to read carefully: what was sent back, what leaves the site this week, what fails a GIGW check. Paste a message and it drafts a notice, then hands it to the form for a person to confirm.", ["Answers come from the website’s own data", "Drafts open in the form, never straight to review", "Amber, like every other suggestion"], browser("d-assistant.webp", "The Easy CMS assistant panel open over the home page: an amber face with round glasses, a reply listing what was sent back and the open drafts, and an announcement drafted from a pasted message with an Open it in the announcement form button"), callout("ai", "ShieldCheck", "It only suggests. A person checks every field, and the Coordinator approves before anything goes live."))}
        </div>
${fig(`<ul class="ec-moods">${MOODS_CS.map(([m, name, when], i) => `<li>${faceSvg(m, "cm" + i, 72)}<b>${e(name)}</b><span>${e(when)}</span></li>`).join("")}</ul>`, "<b>Moods.</b> Like a cartoon, only the eyes, the brows and one small extra change, so it is always the same character. Each reply carries the face it was said in; the header shows the latest.", "ec-moods-fig")}
${head2("s-17", "Prototype", "Accessibility and GIGW", "The interface aims for WCAG 2.1 AA; what it publishes is GIGW-ready by default.")}
        <div class="ec-pair reveal">
          <div>${browser("d-home-hi.webp", "The editor home in Hindi")}${cap("<b>हिन्दी.</b> The whole interface, help included.")}</div>
          <div>${browser("d-home-dark.webp", "The editor home in dark mode, true neutral black")}${cap("<b>Dark.</b> True neutral black; every control keeps a visible edge.")}</div>
        </div>
        ${lawsBox("access")}
        <ul class="ec-checks reveal" aria-label="Accessibility and GIGW checks">
          ${[["Image", "Picture descriptions required"], ["Languages", "Hindi status on every item"], ["CalendarClock", "Removal dates, auto archive"], ["FileWarning", "Scanned PDFs flagged"], ["Paperclip", "Vague and broken links flagged"], ["UserRound", "Owner and date on every page"], ["Keyboard", "Keyboard throughout"], ["Eye", "High contrast and dark"], ["TextSq", "Text size that reflows"], ["Smartphone", "44 px touch targets"], ["RotateCcw", "Reduced motion"], ["Palette", "Never colour alone"]].map(([icon, l]) => `<li>${ico(solar.linear[icon] ? icon : "CircleCheck")}<span>${e(l)}</span></li>`).join("")}
        </ul>
${head2("s-18", "Prototype", "The design system", "Tokens, type, icons and components, shared by the editor and, in locked form, by every website it publishes.")}
${designSystem()}
${head2("s-19", "Test", "What to measure", "Before and after: the same three tasks, the same kind of users, Chakra against Easy CMS. Targets to validate, not results.")}
        <div class="ec-metrics reveal">
          ${[
            ["Task success", "9/10", "tasks done unaided", 90],
            ["Time on task", "½", "of the Chakra time", 50],
            ["Errors reaching live", "≈ 0", "after the pre-review check", 4],
            ["Help requests", "≤ 1", "per session", 20],
            ["Ease", "80+", "SUS score", 80],
            ["Memorability", "2 wk", "later, the same success", 90],
            ["Handover", "100%", "new editors finish a first update", 100],
          ].map(([a, b, c, pct]) => `<div class="ec-metric"><small>${e(a)}</small><b>${e(b)}</b><span>${e(c)}</span></div>`).join("")}
        </div>
        <ol class="ec-rounds reveal">
          <li><b>Round 1</b><span>Figma flows with 3 editors, to fix the words and the field order</span></li>
          <li><b>Round 2</b><span>The coded prototype with 5 editors and 2 reviewers, against the Chakra baseline</span></li>
        </ol>

      </div>
    </section>

    <section class="section case-next">
      <div class="wrap">
        <p class="eyebrow">Next project</p>
        <a class="next-project" href="paraga-mitra.html">
          <div class="next-project-media">
            <img src="../assets/parag/card.jpg" alt="Paraga Mitra title card" width="1600" height="1000" loading="lazy" decoding="async" />
          </div>
          <div class="next-project-body">
            <h2 class="display next-project-title">Paraga Mitra</h2>
            <p class="next-project-desc">
              Pollination as a service for India&rsquo;s farmers and migratory beekeepers:
              a service blueprint, the system under it, and both apps.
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

const html = head.replace("__SPRITE__", sprite) + main + tail;
fs.writeFileSync(SITE + "/projects/easy-cms.html", html.replace(/((?:href|src)="\.\.\/assets\/easycms\/(easycms[a-z0-9-]*\.(?:css|js)))"/g, (m, url, file) => url + "?v=" + ver(file) + '"'));
console.log("wrote projects/easy-cms.html", Math.round(html.length / 1024) + " KB");

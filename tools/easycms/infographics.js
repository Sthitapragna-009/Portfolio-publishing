// SVG infographics for the Easy CMS case study. Each function returns markup; colours come from
// classes styled in assets/easycms/easycms.css, so every diagram follows the light and dark themes.
// Geometry is computed here, so labels and content stay in one place.

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/'/g, "’");
const rad = (deg) => (deg * Math.PI) / 180;
// Angle 0 = top, clockwise.
const pol = (cx, cy, r, deg) => [cx + r * Math.sin(rad(deg)), cy - r * Math.cos(rad(deg))];
const f = (n) => Math.round(n * 10) / 10;
const use = (id, x, y, s, cls = "") => `<use href="#${id}" x="${f(x - s / 2)}" y="${f(y - s / 2)}" width="${s}" height="${s}"${cls ? ` class="${cls}"` : ""}/>`;

/* Text that sits outside a ring: anchored away from the centre so it never crosses the ring. */
function outsideLabel(x, y, cx, lines, cls, size, lh = 1.25) {
  const anchor = Math.abs(x - cx) < 30 ? "middle" : x > cx ? "start" : "end";
  return `<text x="${f(x)}" y="${f(y)}" text-anchor="${anchor}" class="${cls}" font-size="${size}">${lines
    .map((l, i) => `<tspan x="${f(x)}" dy="${i ? size * lh : 0}">${esc(l)}</tspan>`).join("")}</text>`;
}

/* ---------------------------------------------------------------------------------------------
   1. Today's update loop: six steps around one person. */
function problemLoop() {
  const W = 640, cx = 320, cy = 320, R = 214;
  const steps = [
    ["Chat", ["A message arrives", "on WhatsApp or email"]],
    ["Code", ["One person rewrites", "it as HTML"]],
    ["Globe", ["It goes live at once,", "with no preview"]],
    ["Eye", ["A reader spots", "the mistake"], "alert"],
    ["Phone2", ["A phone call", "asks for a fix"]],
    ["PencilLine", ["The same person", "fixes it again"]],
  ];
  let out = `<svg class="ig ig-loop" viewBox="-170 0 ${W + 340} ${W}" role="img" aria-labelledby="ig-loop-t">
  <title id="ig-loop-t">Today's update loop: a message arrives, one person rewrites it as HTML, it goes live with no preview, a reader spots the mistake, a phone call asks for a fix, and the same person fixes it again.</title>
  <circle cx="${cx}" cy="${cy}" r="${R}" class="ln ln-dash" fill="none"/>`;
  // arrowheads half-way between nodes, pointing clockwise
  steps.forEach((_, i) => {
    const a = i * 60 + 30;
    const [x, y] = pol(cx, cy, R, a);
    out += `<g transform="translate(${f(x)} ${f(y)}) rotate(${a})"><path d="M-7 -6 L4 0 L-7 6" class="arrow" fill="none"/></g>`;
  });
  steps.forEach(([icon, lines, tone], i) => {
    const a = i * 60;
    const [x, y] = pol(cx, cy, R, a);
    out += `<circle cx="${f(x)}" cy="${f(y)}" r="34" class="${tone === "alert" ? "node-alert" : i === 0 ? "node-acc" : "node"}"/>`;
    out += use(`i-${icon}`, x, y, 28, tone === "alert" || i === 0 ? "ico-on" : "ico");
    const [lx, ly] = pol(cx, cy, R + 56, a);
    out += outsideLabel(lx, ly - (a === 0 ? 14 : a === 180 ? -6 : 8), cx, lines, tone === "alert" ? "t-org" : "t-ink", 20.5);
  });
  out += `<text x="${cx}" y="${cy - 6}" text-anchor="middle" class="t-ink t-big" font-size="44">1 person</text>
  <text x="${cx}" y="${cy + 26}" text-anchor="middle" class="t-dim" font-size="20.5">for every update</text></svg>`;
  return out;
}

/* ---------------------------------------------------------------------------------------------
   2. The centre's live menu as a radial map: 6 groups, 32 pages, slips marked in orange. */
const SITEMAP = [
  ["About Us", ["About IITR", "About DAP", "About MoHUA", "Partners & MoUs", "About CUPCB", "Themes"], { "About IITR": "opens About CUPCB.html" }, "opens About MoHUA.html"],
  ["Projects", ["Action research", "Consultancy", "Punjab GIS master plan", "Upcoming", "Completed"]],
  ["Events", ["Workshops & training", "Student engagement", "Symposiums", "Special lectures", "Round tables"]],
  ["Announcements", ["Newsletter", "Stakeholder engagement", "News", "Staff", "Interns", "Advisory"]],
  ["People", ["Faculty", "Non-teaching staff", "Research staff"], { Faculty: "file name: Faculty .html" }],
  ["Repository", ["Infrastructure", "Proceedings", "Minutes", "Documented cases", "Photo gallery", "Related links", "Funding support"]],
];
function sitemap() {
  const W = 1000, cx = 500, cy = 500, Rg = 205, Rl = 330;
  const total = SITEMAP.reduce((n, g) => n + g[1].length, 0);
  const gap = 4; // degrees between groups
  const per = (360 - gap * SITEMAP.length) / total;
  let a0 = -per * SITEMAP[0][1].length / 2; // centre the first group on the top
  let lines = "", nodes = "", labels = "";
  SITEMAP.forEach(([name, leaves, flags = {}, groupFlag]) => {
    const span = per * leaves.length;
    const mid = a0 + span / 2;
    const [gx, gy] = pol(cx, cy, Rg, mid);
    const [cxl, cyl] = pol(cx, cy, 92, mid);
    lines += `<line x1="${f(cxl)}" y1="${f(cyl)}" x2="${f(gx)}" y2="${f(gy)}" class="ln"/>`;
    leaves.forEach((leaf, i) => {
      const a = a0 + per * (i + 0.5);
      const [lx, ly] = pol(cx, cy, Rl, a);
      const flag = flags[leaf];
      lines += `<path d="M${f(gx)} ${f(gy)} Q${f(pol(cx, cy, (Rg + Rl) / 2, a)[0])} ${f(pol(cx, cy, (Rg + Rl) / 2, a)[1])} ${f(lx)} ${f(ly)}" class="ln${flag ? " ln-org" : ""}" fill="none"/>`;
      nodes += `<circle cx="${f(lx)}" cy="${f(ly)}" r="${flag ? 8 : 5.5}" class="${flag ? "dot-org" : "dot"}"/>`;
      // radial label, flipped on the left half so it always reads left to right
      const norm = ((a % 360) + 360) % 360;
      const left = norm > 180;
      const [tx, ty] = pol(cx, cy, Rl + 16, a);
      const rot = left ? norm + 90 : norm - 90;
      labels += `<text x="${f(tx)}" y="${f(ty)}" transform="rotate(${f(rot)} ${f(tx)} ${f(ty)})" text-anchor="${left ? "end" : "start"}" dominant-baseline="middle" font-size="17" class="${flag ? "t-org t-b" : "t-dim"}">${esc(leaf)}</text>`;
    });
    nodes += `<circle cx="${f(gx)}" cy="${f(gy)}" r="68" class="${groupFlag ? "node-alert-ring" : "node-acc"}"/>
      <text x="${f(gx)}" y="${f(gy - 3)}" text-anchor="middle" font-size="17" class="t-on t-b">${esc(name)}</text>
      <text x="${f(gx)}" y="${f(gy + 21)}" text-anchor="middle" font-size="17" class="t-on-dim">${leaves.length} pages</text>`;
    a0 += span + gap;
  });
  return `<svg class="ig ig-sitemap" viewBox="-90 -90 1180 1180" role="img" aria-labelledby="ig-map-t">
  <title id="ig-map-t">The centre's live menu: six groups and ${total} pages. Orange marks slips seen on the live site: the About Us menu opens About MoHUA.html, About IITR opens About CUPCB.html, and the Faculty page's file name contains a space.</title>
  ${lines}<circle cx="${cx}" cy="${cy}" r="92" class="node-hub"/>
  <text x="${cx}" y="${cy - 8}" text-anchor="middle" font-size="22" class="t-on t-b">ACUPCB</text>
  <text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="17" class="t-on-dim">website menu</text>
  ${nodes}${labels}</svg>`;
}

/* ---------------------------------------------------------------------------------------------
   3. Stakeholder map: a half-circle of bands around a website update. Each group is a filled
   bubble with its name inside; the closer the band, the bigger the bubble. No outlines, no
   floating labels: band names and counts sit on the base line. */
function stakeholders() {
  const W = 1200, cx = 600, base = 592;
  // t = angle in degrees from the left end of the base line
  const bands = [
    { name: "Every week", count: "2 roles", outer: 238, R: 165, r: 70, cls: "sk-core", items: [["Editor", "office staff", 52], ["Reviewer", "coordinator or HoD", 128]] },
    { name: "Work with it", count: "4 groups", outer: 360, R: 300, r: 58, cls: "sk-work", items: [["Computer|Centre", "gives access", 24], ["New editor", "takes over", 68], ["Faculty", "own content", 112], ["Centre|office", "sends notices", 156]] },
    { name: "Read it", count: "6 audiences", outer: 470, R: 415, r: 58, cls: "sk-read", items: [["Students", "", 15], ["Applicants", "", 45], ["City|officials", "", 75], ["Researchers", "", 105], ["The public", "", 135], ["Partners", "", 165]] },
    { name: "Set the rules", count: "5 bodies", outer: 585, R: 525, r: 52, cls: "sk-rule", items: [["GIGW 3.0", "", 13], ["MoHUA", "", 51], ["NIC|S3WaaS", "", 90], ["Hindi|Cell", "", 129], ["IMG, IITR", "", 167]] },
  ];
  const hub = 88;
  const pt = (R, t) => [cx - R * Math.cos(rad(t)), base - R * Math.sin(rad(t))];
  const half = (r) => `M${f(cx - r)} ${base} A${r} ${r} 0 0 1 ${f(cx + r)} ${base} Z`;
  let out = `<svg class="ig ig-stake" viewBox="0 0 ${W} ${base + 56}" role="img" aria-labelledby="ig-stake-t">
  <title id="ig-stake-t">Stakeholder map. At the centre, a website update. Using it every week: the editor and the reviewer. Working with it: the Computer Centre, a new editor, faculty and the centre office. Reading it: students, applicants, city officials, researchers, the public and partners. Setting the rules: GIGW 3.0, MoHUA, NIC S3WaaS, the Hindi Cell and IMG at IIT Roorkee.</title>`;
  bands.slice().reverse().forEach((b, i) => { out += `<path d="${half(b.outer)}" class="sk-band sk-band${4 - i}"/>`; });
  out += `<path d="${half(hub)}" class="sk-hub"/>
  <text x="${cx}" y="${base - 42}" text-anchor="middle" font-size="20" class="sk-t-hub t-b">A website</text>
  <text x="${cx}" y="${base - 17}" text-anchor="middle" font-size="20" class="sk-t-hub t-b">update</text>`;
  bands.forEach((b, bi) => {
    const inner = bi ? bands[bi - 1].outer : hub;
    const mid = (inner + b.outer) / 2;
    out += `<text x="${f(cx - mid)}" y="${base + 30}" text-anchor="middle" font-size="16" class="t-ink t-b">${esc(b.name)}</text>`;
    out += `<text x="${f(cx + mid)}" y="${base + 30}" text-anchor="middle" font-size="16" class="t-dim">${esc(b.count)}</text>`;
    b.items.forEach(([name, sub, t]) => {
      const [x, y] = pt(b.R, t);
      out += `<circle cx="${f(x)}" cy="${f(y)}" r="${b.r}" class="${b.cls}"/>`;
      const fs = bi === 0 ? 21 : 17, ss = 14;
      const rows = name.split("|").map((l) => [l, fs, `${b.cls}-t t-b`]);
      if (sub) rows.push([sub, ss, `${b.cls}-t sk-sub`]);
      const gap = 1.2, total = rows.reduce((h, [, z]) => h + z * gap, 0);
      let yy = y - total / 2;
      rows.forEach(([l, z, c]) => { yy += z * gap; out += `<text x="${f(x)}" y="${f(yy - z * 0.28)}" text-anchor="middle" font-size="${z}" class="${c}">${esc(l)}</text>`; });
    });
  });
  return out + `</svg>`;
}

/* ---------------------------------------------------------------------------------------------
   4. Principle wheel: eight of Apple's principles around the feeling they add up to. */
const PRINCIPLES = [
  ["Purpose", "Five jobs, done perfectly"],
  ["Familiarity", "Forms and files they know"],
  ["Simplicity", "One task, plain verbs"],
  ["Forgiveness", "Nothing public without a person"],
  ["Responsibility", "Helper suggests, person decides"],
  ["Flexibility", "Hindi, text size, contrast, phone"],
  ["Craft", "Calm, nothing jumps"],
  ["Delight", "I did it, and it is right"],
];
function wheel() {
  const W = 1000, cx = 500, cy = 500, r0 = 150, r1 = 300;
  const n = PRINCIPLES.length, step = 360 / n;
  let out = `<svg class="ig ig-wheel" viewBox="-60 0 1120 1000" role="img" aria-labelledby="ig-wheel-t">
  <title id="ig-wheel-t">Design principles around one feeling, calm confidence: ${PRINCIPLES.map(([a, b]) => `${a}, ${b}`).join("; ")}.</title>`;
  PRINCIPLES.forEach(([name, rule], i) => {
    const a1 = i * step - step / 2 + 1.2, a2 = (i + 1) * step - step / 2 - 1.2;
    const [x1, y1] = pol(cx, cy, r1, a1), [x2, y2] = pol(cx, cy, r1, a2);
    const [x3, y3] = pol(cx, cy, r0, a2), [x4, y4] = pol(cx, cy, r0, a1);
    out += `<path d="M${f(x1)} ${f(y1)} A${r1} ${r1} 0 0 1 ${f(x2)} ${f(y2)} L${f(x3)} ${f(y3)} A${r0} ${r0} 0 0 0 ${f(x4)} ${f(y4)} Z" class="${i % 2 ? "seg-b" : "seg-a"}"/>`;
    const a = i * step;
    const [nx, ny] = pol(cx, cy, (r0 + r1) / 2, a);
    out += `
      <text x="${f(nx)}" y="${f(ny + 7)}" text-anchor="middle" font-size="20" class="t-on t-b">${esc(name)}</text>`;
    const [lx, ly] = pol(cx, cy, r1 + 34, a);
    const words = rule.split(" ");
    const half = Math.ceil(words.length / 2);
    const lines = words.length > 3 ? [words.slice(0, half).join(" "), words.slice(half).join(" ")] : [rule];
    out += outsideLabel(lx, ly + (a === 0 ? -22 : a === 180 ? 10 : -4), cx, lines, "t-ink", 20);
  });
  out += `<circle cx="${cx}" cy="${cy}" r="${r0 - 14}" class="node-hub"/>
  <text x="${cx}" y="${cy - 8}" text-anchor="middle" font-size="27" class="t-on t-b">Calm</text>
  <text x="${cx}" y="${cy + 24}" text-anchor="middle" font-size="27" class="t-on t-b">confidence</text></svg>`;
  return out;
}

/* ---------------------------------------------------------------------------------------------
   5. Brainstorm mind map: six directions from one idea. Filled = in the prototype, dashed = parked. */
const MIND = [
  ["Input", 300, [["Paste a message", 1], ["Attach like WhatsApp", 1], ["Speak it", 0], ["Scan a printed circular", 0]]],
  ["Trust", 0, [["True preview", 1], ["Review before live", 1], ["Version history", 1], ["Autosave", 1]]],
  ["Language", 60, [["Hindi interface", 1], ["Machine-translated label", 1], ["Plain verbs", 1]]],
  ["Rules", 120, [["GIGW checks", 1], ["Picture descriptions", 1], ["Removal dates", 1], ["Free page builder", 0]]],
  ["Handover", 180, [["Show me help", 1], ["Guided first task", 1], ["Video tutorials", 0]]],
  ["Admin", 240, [["Website setup wizard", 1], ["Access per section", 1], ["Theme editor", 0]]],
];
function mindmap() {
  const W = 1240, H = 860, cx = 620, cy = 430;
  let links = "", nodes = "";
  MIND.forEach(([name, a, leaves]) => {
    const [bx, by] = [cx + 300 * Math.sin(rad(a)), cy - 235 * Math.cos(rad(a))];
    links += `<path d="M${cx} ${cy} C${f(cx + (bx - cx) * 0.5)} ${cy} ${f(cx + (bx - cx) * 0.5)} ${f(by)} ${f(bx)} ${f(by)}" class="ln-strong" fill="none"/>`;
    const right = bx >= cx - 5;
    const vertical = Math.abs(bx - cx) < 10;
    nodes += `<rect x="${f(bx - 62)}" y="${f(by - 22)}" width="124" height="44" rx="10" class="mind-k"/>
      <text x="${f(bx)}" y="${f(by + 6)}" text-anchor="middle" font-size="18" class="t-on t-b">${esc(name)}</text>`;
    leaves.forEach(([leaf, chosen], i) => {
      const n = leaves.length;
      let lx, ly, toRight;
      if (vertical) {
        // Top and bottom branches split their ideas to both sides, rows growing away from the centre.
        toRight = i % 2 === 1;
        const row = Math.floor(i / 2);
        lx = bx + (toRight ? 1 : -1) * 120;
        ly = by + (a === 0 ? -1 : 1) * row * 50;
      } else {
        toRight = right;
        lx = bx + (right ? 1 : -1) * 120;
        ly = by + (i - (n - 1) / 2) * 50;
      }
      const w = leaf.length * 9.4 + 30;
      const x0 = toRight ? lx : lx - w;
      const ax = toRight ? x0 : x0 + w;
      const sx = bx + (toRight ? 62 : -62);
      links += `<path d="M${f(sx)} ${f(by)} C${f((sx + ax) / 2)} ${f(by)} ${f((sx + ax) / 2)} ${f(ly)} ${f(ax)} ${f(ly)}" class="ln" fill="none"/>`;
      nodes += `<rect x="${f(x0)}" y="${f(ly - 18)}" width="${f(w)}" height="36" rx="8" class="${chosen ? "pill-on" : "pill-off"}"/>
        <text x="${f(x0 + w / 2)}" y="${f(ly + 6)}" text-anchor="middle" font-size="16" class="${chosen ? "t-ink" : "t-faint"}">${esc(leaf)}</text>`;
    });
  });
  return `<svg class="ig ig-mind" viewBox="-50 105 ${W + 100} 650" role="img" aria-labelledby="ig-mind-t">
  <title id="ig-mind-t">Brainstorm around one idea, updating feels like filling a form. ${MIND.map(([n, , l]) => `${n}: ${l.map(([x, c]) => x + (c ? "" : " (parked)")).join(", ")}`).join(". ")}.</title>
  ${links}<rect x="${cx - 150}" y="${cy - 46}" width="300" height="92" rx="16" class="node-hub"/>
  <text x="${cx}" y="${cy - 6}" text-anchor="middle" font-size="21" class="t-on t-b">Updating feels like</text>
  <text x="${cx}" y="${cy + 22}" text-anchor="middle" font-size="21" class="t-on t-b">filling a form</text>
  ${nodes}</svg>`;
}

/* ---------------------------------------------------------------------------------------------
   Publishing workflow as a state diagram: four states in a row, Sent back loops under
   Waiting for review. Arrows carry the action that moves an update on. */
function workflow() {
  const W = 1200, w = 204, h = 112, top = 34, gap = (W - 4 * w) / 3;
  const xs = [0, 1, 2, 3].map((i) => i * (w + gap));
  const nodes = [
    ["wf-draft", "Draft", "Editor writes,|saves as they type", xs[0], top],
    ["wf-review", "Waiting for review", "The form locks,|the reviewer checks", xs[1], top],
    ["wf-live", "Live", "Owner and date|in the footer", xs[2], top],
    ["wf-expired", "Expired", "Archived on its|removal date", xs[3], top],
    ["wf-back", "Sent back", "A one-line note|beside the field", xs[1], top + h + 104],
  ];
  const H = top + h + 104 + h + 6;
  let out = `<svg class="ig ig-flow" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="ig-wf-t">
  <title id="ig-wf-t">Publishing workflow. Draft: the editor writes. Send for checking moves it to Waiting for review, where the form locks. The reviewer either approves and publishes, making it Live, or sends it back with a one-line note. A sent-back update is fixed and sent again to Waiting for review. A live update becomes Expired on its removal date and is archived.</title>
  <defs><marker id="wf-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" class="wf-ah"/></marker></defs>`;
  const arrow = (x1, y1, x2, y2) => `<path d="M${f(x1)} ${f(y1)} L${f(x2)} ${f(y2)}" class="wf-edge" marker-end="url(#wf-ah)"/>`;
  const mid = top + h / 2;
  const labels = [["Send for", "checking"], ["Approve", "and publish"], ["On its", "removal date"]];
  for (let i = 0; i < 3; i++) {
    const x1 = xs[i] + w + 8, x2 = xs[i + 1] - 8;
    out += arrow(x1, mid, x2, mid);
    const cx = (x1 + x2) / 2;
    out += `<text x="${f(cx)}" y="${f(mid - 30)}" text-anchor="middle" font-size="15" class="t-dim">${esc(labels[i][0])}</text><text x="${f(cx)}" y="${f(mid - 12)}" text-anchor="middle" font-size="15" class="t-dim">${esc(labels[i][1])}</text>`;
  }
  const bx = xs[1] + w / 2, y1 = top + h + 8, y2 = top + h + 104 - 8;
  out += arrow(bx - 26, y1, bx - 26, y2) + arrow(bx + 26, y2, bx + 26, y1);
  out += `<text x="${f(bx - 40)}" y="${f((y1 + y2) / 2 + 5)}" text-anchor="end" font-size="15" class="t-dim">Send back with a note</text>`;
  out += `<text x="${f(bx + 40)}" y="${f((y1 + y2) / 2 + 5)}" font-size="15" class="t-dim">Fix and send again</text>`;
  nodes.forEach(([cls, title, sub, x, y]) => {
    out += `<rect x="${f(x)}" y="${f(y)}" width="${w}" height="${h}" rx="14" class="${cls}"/>`;
    out += `<text x="${f(x + 18)}" y="${f(y + 36)}" font-size="19" class="${cls}-t t-b">${esc(title)}</text>`;
    sub.split("|").forEach((s, i) => { out += `<text x="${f(x + 18)}" y="${f(y + 66 + i * 21)}" font-size="15" class="${cls}-t wf-sub">${esc(s)}</text>`; });
  });
  return out + `</svg>`;
}

/* ---------------------------------------------------------------------------------------------
   The helper's limits as a flow across two zones: what the helper may do (it only
   suggests) and where people decide. The hand-off between the zones is the checkpoint. */
function helperFlow() {
  const W = 1200, w = 196, h = 124, gap = (W - 40 - 5 * w) / 4, x0 = 20, ny = 86;
  const xs = [0, 1, 2, 3, 4].map((i) => x0 + i * (w + gap));
  const nodes = [
    ["hf-in", "Rough text", "An email, a WhatsApp|forward or a circular"],
    ["hf-ai", "Helper suggests", "Fields, Hindi, alt|text and checks"],
    ["hf-gate", "A person confirms", "Each marked field:|Looks right or Clear"],
    ["hf-rev", "Reviewer approves", "Approve and publish,|or send it back"],
    ["hf-live", "Live", "On the website, with|owner and date"],
  ];
  const zA = xs[1] + w + gap / 2, H = ny + h + 26;
  let out = `<svg class="ig ig-flow" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="ig-hf-t">
  <title id="ig-hf-t">How the AI helper fits in. The helper's part: rough text, such as an email, a WhatsApp forward or a circular, goes in, and the helper suggests fields, a Hindi version, alt text and checks. People decide: a person confirms each marked field, the reviewer approves or sends it back, and only then is it live on the website.</title>
  <defs><marker id="hf-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" class="wf-ah"/></marker></defs>
  <rect x="0" y="0" width="${f(zA - 6)}" height="${H}" rx="18" class="hf-zone-ai"/>
  <rect x="${f(zA + 6)}" y="0" width="${f(W - zA - 6)}" height="${H}" rx="18" class="hf-zone-people"/>
  <text x="${x0}" y="44" font-size="17" class="t-ink t-b">The helper only suggests</text>
  <text x="${f(zA + 26)}" y="44" font-size="17" class="t-ink t-b">People decide; nothing goes live without them</text>`;
  for (let i = 0; i < 4; i++) out += `<path d="M${f(xs[i] + w + 6)} ${f(ny + h / 2)} L${f(xs[i + 1] - 6)} ${f(ny + h / 2)}" class="wf-edge" marker-end="url(#hf-ah)"/>`;
  nodes.forEach(([cls, title, sub], i) => {
    const x = xs[i];
    out += `<rect x="${f(x)}" y="${ny}" width="${w}" height="${h}" rx="14" class="${cls}"/>`;
    out += `<text x="${f(x + 18)}" y="${ny + 40}" font-size="17.5" class="${cls}-t t-b">${esc(title)}</text>`;
    sub.split("|").forEach((s, k) => { out += `<text x="${f(x + 18)}" y="${f(ny + 72 + k * 21)}" font-size="15" class="${cls}-t wf-sub">${esc(s)}</text>`; });
  });
  return out + `</svg>`;
}

/* ---------------------------------------------------------------------------------------------
   Small screens: the same content as lists, because the diagrams' labels would shrink below
   a readable size. CSS shows one or the other, never both. */
const LOOP_STEPS = [["Chat", "A message arrives on WhatsApp or email"], ["Code", "One person rewrites it as HTML"], ["Globe", "It goes live at once, with no preview"], ["Eye", "A reader spots the mistake", "alert"], ["Phone2", "A phone call asks for a fix"], ["PencilLine", "The same person fixes it again"]];
const icon = (n) => `<svg class="ec-i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const loopList = () => `<ol class="ec-alt ec-alt--loop">${LOOP_STEPS.map(([i, t, tone]) => `<li${tone ? ' class="is-alert"' : ""}>${icon(i)}<span>${esc(t)}</span></li>`).join("")}</ol>`;
const groups = (rows, cls = "") => `<dl class="ec-alt ec-alt--groups${cls}">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
const sitemapList = () => groups(SITEMAP.map(([n, leaves, flags = {}, gf]) => [`${esc(n)} <small>${leaves.length} pages</small>`, leaves.map((l) => (flags[l] ? `<mark>${esc(l)}</mark>` : esc(l))).join(", ") + (gf ? `. <mark>The menu label ${esc(gf)}</mark>` : "")]));
const stakeList = () => groups([
  ["Every week", "Editor, office staff. Reviewer, coordinator or HoD."],
  ["Work with it", "The Computer Centre, a new editor taking over, faculty and the centre office."],
  ["Read it", "Students, applicants, city officials, researchers, the public and partners."],
  ["Set the rules", "GIGW 3.0, MoHUA, NIC S3WaaS, the Hindi Cell and IMG at IIT Roorkee."],
], " ec-alt--bands");
const wheelList = () => groups(PRINCIPLES.map(([a, b]) => [esc(a), esc(b)]));
const mindList = () => groups(MIND.map(([n, , l]) => {
  const on = l.filter(([, c]) => c).map(([x]) => esc(x)), off = l.filter(([, c]) => !c).map(([x]) => esc(x));
  return [esc(n), on.join(", ") + (off.length ? `<em>Parked: ${off.join(", ")}</em>` : "")];
}));
const flowList = (rows) => `<ol class="ec-alt ec-alt--flow">${rows.map(([cls, t, d, via]) => `${via ? `<li class="ec-via">${esc(via)}</li>` : ""}<li class="${cls}"><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join("")}</ol>`;
const workflowList = () => flowList([
  ["fl-plain", "Draft", "The editor writes; it saves as they type"],
  ["fl-review", "Waiting for review", "The form locks and the reviewer checks", "Send for checking"],
  ["fl-back", "Sent back", "A one-line note beside the field. Fixed, it goes back to Waiting for review", "Send back with a note"],
  ["fl-live", "Live", "Owner and date in the footer", "Or approve and publish"],
  ["fl-plain", "Expired", "Archived on its removal date", "On its removal date"],
]);
const helperList = () => flowList([
  ["fl-plain", "Rough text", "An email, a WhatsApp forward or a circular"],
  ["fl-ai", "Helper suggests", "Fields, Hindi, alt text and checks", "The helper only suggests"],
  ["fl-plain", "A person confirms", "Each marked field: Looks right or Clear", "From here, people decide"],
  ["fl-review", "Reviewer approves", "Approve and publish, or send it back", "Send for checking"],
  ["fl-live", "Live", "On the website, with owner and date", "Approve and publish"],
]);

module.exports = { loopList, sitemapList, stakeList, wheelList, mindList, workflowList, helperList, problemLoop, sitemap, stakeholders, wheel, mindmap, workflow, helperFlow, SITEMAP, PRINCIPLES, MIND };

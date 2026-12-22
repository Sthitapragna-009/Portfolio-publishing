// Renders the H2o Connect app into the still images the case study uses. The app itself lives
// in prototypes/h2o/ (app-ui.js and app.css); this file only picks the states, the frames and
// the devices, so a still can never differ from the live prototype.
//
//   node tools/h2o/build-screens.js              writes every image into assets/h2o/
//   node tools/h2o/build-screens.js dark light   only these: hand, dark, light, island, components,
//                                                or a device (watch-glance, watch-leak, galaxy-low,
//                                                homeview, nest, echo)
//
// Needs Chrome or Edge, and ffmpeg on the PATH.
const fs = require("fs");
const path = require("path");
const os = require("os");
const run = require("util").promisify(require("child_process").execFile);
const SITE = path.resolve(__dirname, "../..");
const H = require(SITE + "/prototypes/h2o/app-ui.js");
const css = fs.readFileSync(SITE + "/prototypes/h2o/app.css", "utf8");
const OUT = path.join(SITE, "assets/h2o");

// The final screens, in the order the case study shows them: [file, state].
const SCREENS = [
  ["home", {}],
  ["sump", { tank: "sump" }],
  ["range", { screen: "range" }],
  ["motor", { screen: "motor" }],
  ["modes", { screen: "modes" }],
  ["smart", { screen: "modes", mode: "Smart", motor: false }],
  ["usage", { screen: "usage" }],
  ["low", { screen: "low", mode: "Manual", motor: false }],
  ["leak", { screen: "leak" }],
  ["stale", { stale: true, motor: false }],
  ["offline", { offline: true }],
  ["settings", { screen: "settings" }],
  ["lock", { screen: "lock" }],
];

const uri = (f) => "file:///" + path.join(SITE, f).replace(/\\/g, "/").replace(/ /g, "%20");
const page = (body, extra = "") => `<!doctype html><html lang="en"><head><meta charset="utf-8" /><link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700&display=swap" rel="stylesheet" /><style>${css}body{background:#000;font-family:Archivo,system-ui,sans-serif}${extra}</style></head><body>${body}</body></html>`;

const S0 = H.state();
const at = (theme, over) => H.state({ theme, appearance: theme === "light" ? "Light" : "Dark", ...over });

// ---------- devices ----------
// Product photographs with the app drawn over their displays. box is the display on the photo.
const dv = (box, inner, r) => `<div class="dv" style="left:${box[0]}px;top:${box[1]}px;width:${box[2]}px;height:${box[3]}px;border-radius:${r}px">${inner}</div>`;
const read = (sub) => `<span class="num">78<small>%</small></span><span class="sub">${sub}</span>`;
const soon = `Stops at 90%, in ${H.mins(S0)} min`;
const DEVICES = [
  ["watch-glance", "dev-aw-1.jpg", 420, 600, dv([90, 168, 224, 270], `<div class="w-h"><b>Overhead</b><span>9:41</span></div><div class="w-m">${H.tank(78, { w: 50, h: 104, lines: [90, 25] })}<div>${read("Stops in 6 min")}</div></div>${H.stopPill("Stop", "stop--wide")}`, 44), "w"],
  ["watch-leak", "dev-aw-1.jpg", 420, 600, dv([90, 168, 224, 270], `<div class="w-h"><b>H2o Connect</b><span>now</span></div><p class="w-t">Possible leak</p><p class="sub">42 L lost overnight.</p>${H.btn("", "btn btn-p btn-sm", "Pause filling")}${H.btn("", "btn btn-s btn-sm", "That was us")}`, 44), "w w--a"],
  ["galaxy-low", "dev-galaxy-2.jpg", 800, 936, dv([200, 267, 400, 400], `${H.tank(22, { w: 62, h: 104, tone: "low", lines: [90, 25] })}<p class="w-t">Water is low</p><p class="sub">22%, motor off</p>${H.btn("", "btn btn-p", "Start motor")}`, 200), "g"],
  ["homeview", "dev-homeview.jpg", 1200, 900, dv([304, 88, 592, 590], `<div class="w-h"><b>Overhead tank</b><span>9:41</span></div><div class="w-m">${H.tank(78, { w: 130, h: 270, lines: [90, 25] })}<div>${read("1,560 of 2,000 L")}<span class="sub">${soon}</span></div></div>${H.motorPanel(S0)}<p class="say">“Siri, stop the pump.”</p>`, 52), "v"],
  ["nest", "dev-nest.jpg", 776, 582, dv([119, 87, 541, 305], `<div class="w-m">${H.tank(78, { w: 84, h: 172, lines: [90, 25] })}<div><span class="lead">Overhead tank</span>${read(soon)}</div></div>${H.motorPanel(S0)}`, 6), "n"],
  ["echo", "dev-echo.jpg", 880, 660, `<div class="dv" style="left:0;top:0;width:960px;height:600px;border-radius:52px;transform-origin:0 0;transform:${quad(960, 600, [[156, 120], [688, 140], [776, 491], [240, 529]])}"><div class="w-m">${H.tank(78, { w: 190, h: 400, lines: [90, 25] })}<div><span class="lead">Overhead tank</span>${read(soon)}${H.stopPill()}</div></div><p class="say">“Alexa, how full is the tank?”</p></div>`, "e"],
];
const devCss = `
.stage{position:relative;overflow:hidden}.stage > img{position:absolute;inset:0;width:100%;height:100%}
.dv{position:absolute;background:#000;color:var(--ink);overflow:hidden;display:flex;flex-direction:column;font-family:Archivo,sans-serif;--s-bg:var(--lime);--s-ink:#0a0b0d;--s-sq:#0a0b0d}
.dv .motor{--s-bg:#0a0b0d;--s-ink:#f4f2ec;--s-sq:#ff4d5e}
.dv span{display:block}.dv .stop{display:flex}
.w-h{display:flex;justify-content:space-between}.w-m{display:flex;align-items:flex-end}
.w .dv{padding:24px 20px 20px;justify-content:space-between}
.w .w-h{font-size:13px}.w .w-h b{font-weight:600}.w .w-h span{font-weight:500;color:var(--ink-2)}
.w .w-m{gap:14px}.w .num{font-size:46px}.w .num small{display:inline;font-size:20px}.w .sub{font-size:14px;margin-top:4px;white-space:nowrap}
.w .tank{border-radius:14px}.w .stop{height:46px;font-size:16px}
.w--a .dv{justify-content:flex-start;gap:8px}.w-t{font:700 22px/1.1 Archivo;letter-spacing:-.02em}
.w--a .w-t{margin-top:14px}.w--a .sub{margin:-2px 0 10px}.w--a .btn{height:44px}
.g .dv{align-items:center;justify-content:center;gap:4px}.g .w-t{font-size:30px;margin-top:12px}.g .sub{font-size:19px}.g .btn{width:200px;height:60px;border-radius:30px;margin-top:14px;font-size:21px}.g .tank{border-radius:18px}
.v .dv{padding:38px 40px 30px;gap:24px}.v .w-h{font-size:22px;font-weight:600}.v .w-h span{color:var(--ink-2);font-weight:500}
.v .w-m{gap:34px}.v .num{font-size:118px}.v .num small{display:inline;font-size:46px}.v .sub{font-size:23px;margin-top:8px}
.v .motor{padding:22px 22px 22px 28px;border-radius:32px}.v .motor .lead{font-size:25px}.v .m-sub{font-size:20px}.v .m-sub span,.n .m-sub span{display:inline}.v .stop{height:70px;border-radius:35px;padding:0 34px;font-size:24px}
.v .tank{border-radius:34px}
.say{font:500 20px/1 Archivo;color:var(--ink-2)}
.n .dv{padding:20px 24px;justify-content:space-between}.n .w-m{gap:26px}.n .num{font-size:76px;margin-top:8px}.n .num small{display:inline;font-size:30px}.n .sub{margin-top:6px;font-size:17px}.n .motor{padding:9px 10px 9px 20px;border-radius:22px}.n .stop{height:44px}.n .motor .lead{font-size:16px}.n .m-sub{font-size:14px}.n .tank{height:158px!important;border-radius:20px}
.e .dv{padding:62px 70px 40px;justify-content:space-between}.e .w-m{gap:60px;align-items:center}.e .lead{font-size:34px;color:var(--ink-2);font-weight:500}.e .num{font-size:150px;margin-top:8px}.e .num small{display:inline;font-size:60px}.e .sub{font-size:34px;margin:10px 0 26px}.e .stop{width:230px;height:84px;border-radius:42px;font-size:32px}.e .tank{border-radius:44px}.e .say{font-size:30px}`;

// The CSS matrix that maps a w x h box onto four corners (clockwise from the top left).
function quad(w, h, [[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const d = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / d, k = (dx1 * dy3 - dx3 * dy1) / d;
  const m = [(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1];
  return `matrix3d(${m.map((n) => +n.toFixed(8)).join(",")})`;
}

// ---------- the component sheet ----------
const dsCol = (label, inner) => `<div class="ds-c"><div class="ds-x">${inner}</div><p class="meta">${label}</p></div>`;
const sheet = (theme) => `<div class="ds ${theme}">${[
  dsCol("Tank: live, low, not reporting", `<div class="ds-row">${[["water", 78], ["low", 22], ["stale", 78]].map(([t, l]) => H.tank(l, { w: 44, h: 112, tone: t })).join("")}</div>`),
  dsCol("Tank switch", `<div style="width:250px">${H.tankTabs(at(theme))}</div>`),
  dsCol("Motor panel, while it runs", `<div style="width:290px">${H.motorPanel(at(theme))}</div>`),
  dsCol("Buttons", `<div class="ds-st" style="width:170px">${H.btn("", "btn btn-p btn-sm", "Save range")}${H.btn("", "btn btn-s btn-sm", "That was us")}</div>`),
  dsCol("Toggle", `<div class="ds-st">${H.toggle(true)}${H.toggle(false)}</div>`),
].join("")}</div>`;
const dsCss = `.ds{width:1160px;height:210px;display:flex;justify-content:space-between;padding:28px 34px;background:var(--bg);color:var(--ink)}.ds-c{display:flex;flex-direction:column;justify-content:space-between;gap:14px}.ds-x{flex:1;display:flex;align-items:center}.ds-row{display:flex;gap:10px}.ds .tank{border-radius:14px}.ds-st{display:grid;gap:10px}`;

// ---------- render ----------
module.exports = { SCREENS };
if (require.main === module) {
  const exe = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((b) => fs.existsSync(b));
  if (!exe) throw new Error("No Chrome or Edge found to render with");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "h2o-"));
  let n = 0;
  const shoot = async (html, w, h, scale) => {
    const base = path.join(tmp, "p" + n++);
    fs.writeFileSync(base + ".html", html);
    await run(exe, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", `--user-data-dir=${base}`, `--window-size=${w},${h}`, `--force-device-scale-factor=${scale}`, "--virtual-time-budget=5000", `--screenshot=${base}.png`, "file:///" + (base + ".html").replace(/\\/g, "/")]);
    return base + ".png";
  };
  const save = async (png, file, crop) => { await run("ffmpeg", ["-y", "-v", "error", "-i", png, ...(crop ? ["-vf", `crop=${crop.join(":")}`] : []), "-c:v", "libwebp", "-quality", "90", path.join(OUT, file)]); console.log("  " + file); };

  // Every screen in both themes, on one board per theme, cut apart afterwards.
  const COLS = 7, W = 360, HT = 779, X = 2;
  const board = async (t) => {
    const cells = SCREENS.filter(([k]) => t === "dark" || k !== "lock").map(([k, o]) => [k + (t === "light" ? "-light" : ""), at(t, o)]);
    const png = await shoot(page(`<div style="display:grid;grid-template-columns:repeat(${COLS},${W}px)">${cells.map(([, s]) => `<div class="${H.cls(s)}">${H.screen(s)}</div>`).join("")}</div>`), COLS * W, Math.ceil(cells.length / COLS) * HT, X);
    for (let i = 0; i < cells.length; i++) await save(png, `app-${cells[i][0]}.webp`, [W * X, HT * X, (i % COLS) * W * X, Math.floor(i / COLS) * HT * X]);
  };
  // The Dynamic Island: the top of the phone, three states.
  const islands = async () => {
    const IS = ["compact", "open", "low"];
    const png = await shoot(page(`<div style="display:flex">${IS.map((k) => `<div class="scr scr--lock" style="height:240px;padding:0">${H.island(k, S0)}</div>`).join("")}</div>`), 1080, 240, 2);
    for (let i = 0; i < IS.length; i++) await save(png, `island-${IS[i]}.webp`, [720, 480, i * 720, 0]);
  };
  const device = ([k, photo, w, h, inner, c]) => async () => save(await shoot(page(`<div class="stage ${c}" style="width:${w}px;height:${h}px"><img src="${uri("assets/h2o/" + photo)}" />${inner}</div>`, devCss), w, h, w < 500 ? 2 : 1.5), `on-${k}.webp`);
  // The phone in a hand: the homepage card, the closing photo and the share image.
  const hand = async () => {
    const png = await shoot(page(`<div class="stage" style="width:1600px;height:1000px"><img src="${uri("tools/h2o/hand-source.jpg")}" /><div style="position:absolute;left:861.5px;top:52.7px;width:360px;height:779px;border-radius:50px;overflow:hidden;transform:rotate(-16deg) scale(.93)"><div class="${H.cls(S0)}">${H.screen(S0)}</div></div></div>`, devCss), 1600, 1000, 1);
    const as = (out, ...args) => run("ffmpeg", ["-y", "-v", "error", "-i", png, ...args, path.join(SITE, "assets", out)]).then(() => console.log("  " + out));
    await as("h2o-connect.webp", "-c:v", "libwebp", "-quality", "86");
    await as("h2o-connect.jpg", "-q:v", "3");
    await as("og/projects-h2o-connect.jpg", "-vf", "scale=1200:750", "-q:v", "4");
  };
  const all = [["hand", hand], ["dark", () => board("dark")], ["light", () => board("light")], ["island", islands], ...DEVICES.map((d) => [d[0], device(d)]),
    ["components", async () => save(await shoot(page(sheet("") + sheet("light"), dsCss), 1160, 420, 2), "app-components.webp")]];
  const only = process.argv.slice(2);
  const jobs = all.filter(([k]) => !only.length || only.includes(k)).map(([, job]) => job);
  // Three browsers at a time: quick, without swamping the machine.
  const worker = async () => { while (jobs.length) await jobs.shift()(); };
  Promise.all([worker(), worker(), worker()])
    .finally(() => fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }))
    .catch((e) => { console.error(e); process.exit(1); });
}

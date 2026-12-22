// Copies the Convocation 2026 website, app and design system into the portfolio.
// Source: "After IIT Roorkee/Convocation 2026". Edit there, then run: node tools/convocation/sync.js
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "../.."), src = path.join(root, "../../Convocation 2026"), out = path.join(root, "prototypes/convocation");

// The shared folder is not called "assets" here: vercel.json caches prototypes/*/assets for a year.
for (const [from, to] of [["website", "website"], ["app", "app"], ["design-system", "design-system"], ["assets", "shared"]])
  fs.cpSync(path.join(src, from), path.join(out, to), { recursive: true });

let n = 0;
(function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) { walk(p); continue; }
    if (!/\.(html|css|js)$/.test(f.name)) continue;
    const a = fs.readFileSync(p, "utf8");
    let b = a.split("../assets/").join("../shared/");
    if (f.name.endsWith(".html") && !b.includes('name="robots"')) b = b.replace(/<meta charset="utf-8">/i, '$&<meta name="robots" content="noindex, follow">');
    if (a !== b) { fs.writeFileSync(p, b); n++; }
  }
})(out);
console.log("synced to prototypes/convocation,", n, "files adjusted");

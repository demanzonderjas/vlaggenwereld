// Zet het spel klaar voor de apps in www/ (Capacitor kopieert die map naar ios/ en android/).
// Draaien: npm run app:build. De website zelf gebruikt www/ niet.
const fs = require("fs");
const path = require("path");

const wortel = path.join(__dirname, "..");
const www = path.join(wortel, "www");
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www);

for (const deel of ["css", "js", "fonts", "puzzel", "vlaggen", "iconen"]) {
  fs.cpSync(path.join(wortel, deel), path.join(www, deel), { recursive: true });
}
fs.copyFileSync(
  path.join(wortel, "node_modules/@capacitor/core/dist/capacitor.js"),
  path.join(www, "js/capacitor.js")
);

// index.html met de twee app-scripts vooraan, zonder de dingen die alleen een website nodig heeft
let html = fs.readFileSync(path.join(wortel, "index.html"), "utf8");
const eerste = '  <script src="js/data/countries.js"></script>';
if (!html.includes(eerste)) throw new Error("index.html: script van countries.js niet gevonden");
html = html
  .replace(eerste, `  <script src="js/capacitor.js"></script>\n  <script src="js/app-native.js"></script>\n${eerste}`)
  .replace(/\s*<link rel="manifest"[^>]*>/, "")
  .replace(/\s*<meta name="apple-mobile-web-app[^>]*>/g, "");
fs.writeFileSync(path.join(www, "index.html"), html);

const grootte = (map) => fs.readdirSync(map, { withFileTypes: true })
  .reduce((som, d) => som + (d.isDirectory() ? grootte(path.join(map, d.name)) : fs.statSync(path.join(map, d.name)).size), 0);
console.log(`www/ klaar (${(grootte(www) / 1e6).toFixed(1)} MB)`);

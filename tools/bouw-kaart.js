// Zet tools/bron/countries-50m.json (world-atlas, Natural Earth) om naar js/data/map.js.
// Draaien: node tools/bouw-kaart.js
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");

global.window = {};
require(path.join(root, "js/data/countries.js"));
require(path.join(root, "js/projectie.js"));
const { LANDEN } = window.VLAG_DATA;
const P = window.Projectie;

const topo = JSON.parse(fs.readFileSync(path.join(__dirname, "bron/countries-50m.json")));
const { scale, translate } = topo.transform;
const arcs = topo.arcs.map((arc) => {
  let x = 0, y = 0;
  return arc.map(([dx, dy]) => {
    x += dx; y += dy;
    return [x * scale[0] + translate[0], y * scale[1] + translate[1]];
  });
});

function ring(indexes) {
  const out = [];
  for (const i of indexes) {
    const arc = i < 0 ? arcs[~i].slice().reverse() : arcs[i];
    out.push(...(out.length ? arc.slice(1) : arc));
  }
  return out;
}

// Knip een ring (in verschoven lengtegraden) af op een meridiaan.
function knip(punten, grens, kant) {
  const binnen = (p) => (kant > 0 ? p[0] <= grens : p[0] >= grens);
  const uit = [];
  for (let i = 0; i < punten.length; i++) {
    const a = punten[i], b = punten[(i + 1) % punten.length];
    const snij = () => [grens, a[1] + ((grens - a[0]) / (b[0] - a[0])) * (b[1] - a[1])];
    if (binnen(a)) {
      uit.push(a);
      if (!binnen(b)) uit.push(snij());
    } else if (binnen(b)) uit.push(snij());
  }
  return uit;
}

// Geeft de stukken van een ring binnen [-180, 180] rond de middelste meridiaan.
function stukken(punten) {
  let vorige = null;
  const doorlopend = punten.map(([lon, lat]) => {
    let x = P.verschuif(lon);
    if (vorige !== null) {
      while (x - vorige > 180) x -= 360;
      while (x - vorige < -180) x += 360;
    }
    vorige = x;
    return [x, lat];
  });
  const uit = [];
  for (const draai of [-360, 0, 360]) {
    const stuk = knip(knip(doorlopend.map(([x, y]) => [x + draai, y]), 180, 1), -180, -1);
    if (stuk.length > 2) uit.push(stuk);
  }
  return uit;
}

function naarPad(punten) {
  let d = "", laatste = "";
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [lon, lat] of punten) {
    const [x, y] = P.uitVerschoven(lon, lat);
    x0 = Math.min(x0, x); x1 = Math.max(x1, x);
    y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    const s = `${x.toFixed(1)},${y.toFixed(1)}`;
    if (s === laatste) continue;
    d += (d ? "L" : "M") + s;
    laatste = s;
  }
  return { d: d + "Z", maat: Math.max(x1 - x0, y1 - y0) };
}

const perNummer = new Map(LANDEN.map((l) => [l.nummer, l.code]));
const landen = {};
const maten = {};
let overig = "";
const onbekend = [];

for (const geo of topo.objects.countries.geometries) {
  const nummer = Number(geo.id);
  if (nummer === 10) continue; // Antarctica
  const polygonen = geo.type === "Polygon" ? [geo.arcs] : geo.type === "MultiPolygon" ? geo.arcs : [];
  let d = "", maat = 0;
  for (const polygoon of polygonen)
    for (const r of polygoon)
      for (const stuk of stukken(ring(r))) {
        const pad = naarPad(stuk);
        d += pad.d;
        maat = Math.max(maat, pad.maat);
      }
  const code = perNummer.get(nummer);
  if (code) {
    landen[code] = (landen[code] || "") + d;
    maten[code] = Math.max(maten[code] || 0, Math.round(maat * 10) / 10);
  } else {
    overig += d;
    onbekend.push(geo.properties.name);
  }
}

const kaart = { breedte: P.BREEDTE, hoogte: P.HOOGTE, landen, maten, overig };
fs.writeFileSync(
  path.join(root, "js/data/map.js"),
  "// Gemaakt door tools/bouw-kaart.js. Bron: world-atlas 2.0.2 (Natural Earth).\n" +
    "window.KAART = " + JSON.stringify(kaart) + ";\n"
);

console.log("landen met vorm:", Object.keys(landen).length);
console.log("zonder vorm:", LANDEN.filter((l) => !landen[l.code]).map((l) => l.naam).join(", ") || "-");
console.log("vormen zonder land:", onbekend.join(", "));

// Controle: ligt de opgegeven positie in de buurt van de vorm met hetzelfde ISO-nummer?
for (const l of LANDEN) {
  const d = landen[l.code];
  if (!d) continue;
  const [px, py] = P.punt(l.lng, l.lat);
  let beste = Infinity;
  for (const m of d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)) beste = Math.min(beste, Math.hypot(m[1] - px, m[2] - py));
  if (beste > 60) console.log("CONTROLEER", l.naam, Math.round(beste));
}

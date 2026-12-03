// Tekent het app-icoon (wereldbol met vlaggetje) als PNG. Draaien: node tools/maak-iconen.js
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const crcTabel = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc = (b) => {
  let c = 0xffffffff;
  for (const v of b) c = crcTabel[(c ^ v) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
function blok(naam, data) {
  const kop = Buffer.alloc(4);
  kop.writeUInt32BE(data.length);
  const inhoud = Buffer.concat([Buffer.from(naam), data]);
  const som = Buffer.alloc(4);
  som.writeUInt32BE(crc(inhoud));
  return Buffer.concat([kop, inhoud, som]);
}

const cirkel = (x, y, cx, cy, r) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
const ovaal = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;

// Coördinaten van 0 tot 1. In de stijl van het spel: lucht, inktlijnen, een wereldbol met een
// wapperende Nederlandse vlag (rood, wit, blauw).
const INKT = [58, 45, 99];
const LUCHT_BOVEN = [140, 208, 255];
const LUCHT_ONDER = [205, 238, 255];
const meng = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

function kleur(x, y) { // eslint-disable-line no-param-reassign
  // vlag (wappert): stok links, doek rechts
  const golf = 0.028 * Math.sin((x - 0.62) * 13);
  const boven = 0.13 + golf, onder = 0.40 + golf;
  const lijn = 0.016;
  if (x >= 0.62 && x <= 0.92 && y >= boven - lijn && y <= onder + lijn) {
    if (x > 0.92 - lijn || y < boven || y > onder) return INKT;
    const deel = (y - boven) / (onder - boven);
    return deel < 1 / 3 ? [205, 30, 45] : deel < 2 / 3 ? [255, 255, 255] : [33, 70, 139];
  }
  // stok met gouden knop
  if (cirkel(x, y, 0.6, 0.095, 0.042)) return cirkel(x, y, 0.6, 0.095, 0.042 - lijn) ? [255, 200, 61] : INKT;
  if (x >= 0.578 && x <= 0.622 && y >= 0.12 && y <= 0.52) {
    return x < 0.578 + lijn || x > 0.622 - lijn ? INKT : [176, 112, 64];
  }
  // wereldbol met inktrand en wat glans
  // (de vormen hieronder zijn getekend voor een bol op 0.47, 0.64 met straal 0.3; hij staat iets hoger en kleiner)
  const cx = 0.46, cy = 0.6, r = 0.28;
  if (cirkel(x, y, cx, cy, r)) {
    const oud = [x, y];
    x = 0.47 + (oud[0] - cx) * (0.3 / r);
    y = 0.64 + (oud[1] - cy) * (0.3 / r);
    if (!cirkel(x, y, 0.47, 0.64, 0.3 - 0.021)) return INKT;
    const land =
      ovaal(x, y, 0.36, 0.53, 0.1, 0.065) || ovaal(x, y, 0.4, 0.66, 0.055, 0.11) ||
      ovaal(x, y, 0.6, 0.6, 0.085, 0.1) || ovaal(x, y, 0.56, 0.82, 0.075, 0.045) || ovaal(x, y, 0.27, 0.74, 0.04, 0.05);
    const glans = ovaal(x, y, 0.37, 0.47, 0.07, 0.035);
    if (glans && !land) return [150, 210, 255];
    return land ? [92, 201, 107] : [64, 160, 240];
  }
  // lucht van boven naar beneden iets lichter
  return meng(LUCHT_BOVEN, LUCHT_ONDER, Math.min(1, Math.max(0, y)));
}

// Een PNG zonder doorzichtigheid (iOS wil dat zo). verf(x, y) geeft de kleur op plek 0..1
function schrijf(bestand, maat, verf, stappen = 3) {
  const rauw = Buffer.alloc((maat * 3 + 1) * maat);
  for (let j = 0; j < maat; j++) {
    for (let i = 0; i < maat; i++) {
      const som = [0, 0, 0];
      for (let a = 0; a < stappen; a++)
        for (let b = 0; b < stappen; b++) {
          const k = verf((i + (a + 0.5) / stappen) / maat, (j + (b + 0.5) / stappen) / maat);
          for (let c = 0; c < 3; c++) som[c] += k[c];
        }
      for (let c = 0; c < 3; c++) rauw[j * (maat * 3 + 1) + 1 + i * 3 + c] = Math.round(som[c] / stappen ** 2);
    }
  }
  const kop = Buffer.alloc(13);
  kop.writeUInt32BE(maat, 0);
  kop.writeUInt32BE(maat, 4);
  kop[8] = 8;
  kop[9] = 2;
  fs.mkdirSync(path.dirname(bestand), { recursive: true });
  fs.writeFileSync(bestand, Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    blok("IHDR", kop),
    blok("IDAT", zlib.deflateSync(rauw)),
    blok("IEND", Buffer.alloc(0))
  ]));
}

for (const [naam, maat] of [["icoon-180.png", 180], ["icoon-192.png", 192], ["icoon-512.png", 512]]) {
  schrijf(path.join(__dirname, "../iconen", naam), maat, kleur);
}

// Voor de apps (npx @capacitor/assets generate leest de map assets/)
const assets = path.join(__dirname, "../assets");
schrijf(path.join(assets, "icon-only.png"), 1024, kleur);
// Android snijdt de rand van de voorgrond af: het icoon kleiner in het midden
const midden = (x, y, deel = 0.62) => {
  const u = (x - (1 - deel) / 2) / deel, v = (y - (1 - deel) / 2) / deel;
  return u < 0 || u > 1 || v < 0 || v > 1 ? meng(LUCHT_BOVEN, LUCHT_ONDER, y) : kleur(u, v);
};
schrijf(path.join(assets, "icon-foreground.png"), 1024, midden);
schrijf(path.join(assets, "icon-background.png"), 1024, (x, y) => meng(LUCHT_BOVEN, LUCHT_ONDER, y));
// Opstartscherm: hemelsblauw met het icoon in het midden, met ronde hoeken
const LUCHT = [159, 220, 255];
const opstart = (x, y) => {
  const r = 0.11, h = 0.12; // halve breedte van het icoon, straal van de hoeken (als deel van het icoon)
  const u = (x - 0.5 + r) / (2 * r), v = (y - 0.5 + r) / (2 * r);
  if (u < 0 || u > 1 || v < 0 || v > 1) return LUCHT;
  const dx = Math.max(h - u, 0, u - (1 - h)), dy = Math.max(h - v, 0, v - (1 - h));
  return dx * dx + dy * dy > h * h ? LUCHT : kleur(u, v);
};
schrijf(path.join(assets, "splash.png"), 2732, opstart, 1);
schrijf(path.join(assets, "splash-dark.png"), 2732, opstart, 1);
console.log("iconen klaar");

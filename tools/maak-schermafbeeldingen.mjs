// Maakt de App Store-afbeeldingen: zes schermen per taal, voor iPhone 6,9" en iPad 13",
// met een kop erboven. Draaien terwijl het spel op http://localhost:8765 staat
// (python3 -m http.server 8765), met playwright-core en zijn WebKit:
//   node tools/maak-schermafbeeldingen.mjs <pad/naar/playwright-core> [uitmap]
// Uitkomst: art/app-store/<taal>/<toestel>-<n>.png
import fs from "fs";
import path from "path";
import { createRequire } from "module";

const [pwPad, uitArg] = process.argv.slice(2);
const { webkit } = createRequire(import.meta.url)(pwPad);
const UIT = uitArg || path.join(path.dirname(new URL(import.meta.url).pathname), "../art/app-store");
const ADRES = "http://localhost:8765/";

const TOESTELLEN = {
  iphone: { breed: 402, hoog: 874, schaal: 3 }, // 1206 x 2622: App Store Connect wil "medium display", de grotere iPhones gebruiken die ook
  ipad: { breed: 1032, hoog: 1376, schaal: 2 } // 2064 x 2752
};

const KOPPEN = {
  nl: ["Leer alle vlaggen van de wereld", "Weetjes over dieren en eten", "Zes vrolijke spelletjes",
    "Ontdek waar elk land ligt", "Ook alle hoofdsteden", "Verzamel stempels in je paspoort"],
  en: ["Learn every flag in the world", "Fun facts about animals and food", "Six cheerful games",
    "Find where every country is", "All the capitals too", "Collect stamps in your passport"]
};

// Een speler met wat voortgang; Zuid-Amerika nog leeg, zodat "Op reis" met Brazilië begint
function demo(landen) {
  const nu = Date.now();
  const per = { europa: 41, azie: 16, afrika: 12, "noord-amerika": 9, oceanie: 4 };
  const stempels = {};
  for (const [deel, n] of Object.entries(per)) {
    landen.filter((l) => l.deel === deel).slice(0, n).forEach((l, i) => {
      stempels[l.code] = { n: [3, 2, 1, 3, 2, 3, 1][i % 7], t: nu, m: 0 };
    });
  }
  const hs = {};
  landen.filter((l) => l.deel === "europa").slice(0, 20).forEach((l, i) => { hs[l.code] = { n: 1 + (i % 3), t: nu, m: 0 }; });
  return { actief: "demo", spelers: [{ id: "demo", naam: "Lotte", dier: "eenhoorn", sterren: 214, landen: stempels, hoofdsteden: hs }], instellingen: { geluid: false, vanzelfVerder: false } };
}

const wacht = (ms) => new Promise((r) => setTimeout(r, ms));

// De zes schermen; elk zet de pagina klaar
const SCHERMEN = [
  async (p) => p.evaluate(() => App.thuis()),
  async (p) => {
    await p.evaluate(() => { App.thuis(); document.querySelector(".reis").click(); });
    await wacht(200);
    await p.evaluate(() => document.querySelector(".deel[data-deel=zuid-amerika]").click());
  },
  async (p) => p.evaluate(() => Spellen.ronde({ titel: T("spellen").vlag[0], vragen: [{ code: "it", soort: "vlag" }, { code: "fr", soort: "vlag" }], terug() {}, klaar() {} })),
  async (p) => p.evaluate(() => Spellen.ronde({ titel: T("spellen").kaart[0], vragen: [{ code: "fr", soort: "kaart" }, { code: "it", soort: "kaart" }], terug() {}, klaar() {} })),
  async (p) => {
    await p.evaluate(() => Spellen.ronde({ titel: T("spellenHs").vlag[0], vragen: [{ code: "jp", soort: "vlag", hs: true }, { code: "fr", soort: "vlag", hs: true }], terug() {}, klaar() {} }));
    await wacht(300);
    await p.evaluate(() => document.querySelector('.optie[data-code="jp"]').click());
  },
  async (p) => p.evaluate(() => { App.thuis(); document.querySelector(".boek").click(); })
];

const browser = await webkit.launch();
for (const taal of ["nl", "en"]) {
  for (const [naam, t] of Object.entries(TOESTELLEN)) {
    const ctx = await browser.newContext({ viewport: { width: t.breed, height: t.hoog }, deviceScaleFactor: t.schaal, hasTouch: true, isMobile: naam === "iphone" });
    const p = await ctx.newPage();
    await p.goto(ADRES);
    const landen = await p.evaluate(() => window.VLAG_DATA.LANDEN.map((l) => ({ code: l.code, deel: l.deel })));
    await p.evaluate(([d, taal]) => {
      localStorage.clear();
      localStorage.setItem("vlaggenspel-v1", JSON.stringify(d));
      localStorage.setItem("vlaggenspel-taal", taal);
      localStorage.setItem("vlaggenspel-modus", "vlag");
    }, [demo(landen), taal]);
    await p.goto(ADRES);
    await p.evaluate(() => document.fonts.ready);
    // Geen bewegende dingen op de foto
    await p.addStyleTag({ content: "*,*::before,*::after{animation-play-state:paused!important;transition:none!important} .raak,.optie.juist{animation:none!important} .confetti{display:none}" });
    fs.mkdirSync(path.join(UIT, taal), { recursive: true });
    for (let i = 0; i < SCHERMEN.length; i++) {
      await SCHERMEN[i](p);
      await wacht(900);
      await p.evaluate(() => window.scrollTo(0, 0));
      const ruw = await p.screenshot();
      fs.writeFileSync(path.join(UIT, taal, `${naam}-ruw-${i + 1}.png`), ruw);
      // Opmaken: kop bovenaan, het scherm eronder in een afgerond kader
      const opmaakCtx = await browser.newContext({ viewport: { width: t.breed, height: t.hoog }, deviceScaleFactor: t.schaal });
      const opmaak = await opmaakCtx.newPage();
      await opmaak.setContent(`<!doctype html><html><head><style>
        @font-face { font-family: Fredoka; src: url("${ADRES}fonts/Fredoka.ttf"); font-weight: 300 700; }
        html, body { margin: 0; width: ${t.breed}px; height: ${t.hoog}px; overflow: hidden; }
        body { background: radial-gradient(rgb(255 255 255 / 0.35) 2.5px, transparent 3.5px) 0 0 / 26px 26px, linear-gradient(#7fc8ff, #b9e6ff);
          font-family: Fredoka, sans-serif; color: #3a2d63; display: flex; flex-direction: column; align-items: center; }
        h1 { margin: ${naam === "iphone" ? 64 : 70}px 30px 0; font-size: ${naam === "iphone" ? 40 : 58}px; line-height: 1.12; font-weight: 700; text-align: center; max-width: ${naam === "iphone" ? 380 : 820}px;
          min-height: 2.24em; display: flex; align-items: center; justify-content: center; }
        .kader { margin-top: ${naam === "iphone" ? 34 : 44}px; width: ${naam === "iphone" ? 86 : 84}%; border: 7px solid #3a2d63; border-radius: ${naam === "iphone" ? 46 : 38}px; overflow: hidden; box-shadow: 0 14px 0 rgb(58 45 99 / 0.25); background: #fff; }
        img { display: block; width: 100%; }
      </style></head><body><h1>${KOPPEN[taal][i]}</h1><div class="kader"><img src="data:image/png;base64,${ruw.toString("base64")}"></div></body></html>`);
      await opmaak.evaluate(() => document.fonts.ready);
      await wacht(200);
      fs.writeFileSync(path.join(UIT, taal, `${naam}-${i + 1}.png`), await opmaak.screenshot());
      await opmaakCtx.close();
    }
    await ctx.close();
    console.log(taal, naam, "klaar");
  }
}
await browser.close();

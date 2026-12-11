// Maakt de App Store-afbeeldingen: zes schermen per taal, voor iPhone 6,9" en iPad 13",
// met een kop erboven. Draaien terwijl het spel op http://localhost:8765 staat
// (python3 -m http.server 8765), met playwright-core en zijn WebKit:
//   node tools/maak-schermafbeeldingen.mjs <pad/naar/playwright-core> [uitmap]
// Uitkomst: art/app-store/<taal>/<toestel>-<n>.png
import fs from "fs";
import path from "path";
import { createRequire } from "module";

const [pwPad, uitArg] = process.argv.slice(2);
// Standaard WebKit (zoals Safari); BROWSER=chromium als die van deze playwright-versie er niet is
const pw = createRequire(import.meta.url)(pwPad);
const motor = pw[process.env.BROWSER || "webkit"];
const UIT = uitArg || path.join(path.dirname(new URL(import.meta.url).pathname), "../art/app-store");
const ADRES = "http://localhost:8765/";

const TOESTELLEN = {
  iphone: { breed: 402, hoog: 874, schaal: 3 }, // 1206 x 2622: App Store Connect wil "medium display", de grotere iPhones gebruiken die ook
  ipad: { breed: 1032, hoog: 1376, schaal: 2 }, // 2064 x 2752
  android: { breed: 360, hoog: 640, schaal: 3 }, // 1080 x 1920: Google Play wil hoogstens 2:1
  // Google Play-tablets (7 en 10 inch) willen 16:9 of 9:16; het spel zelf draait liggend op tabletformaat
  tablet: { breed: 1280, hoog: 720, schaal: 2, ruw: { breed: 1180, hoog: 820 } } // 2560 x 1440
};
// Kop en kader per toestel
const MAAT = {
  iphone: { kopBoven: 64, kop: 40, kopBreed: 340, regels: 2, kaderBoven: 34, kader: 86, hoek: 46 },
  ipad: { kopBoven: 70, kop: 58, kopBreed: 820, regels: 2, kaderBoven: 44, kader: 84, hoek: 38 },
  android: { kopBoven: 44, kop: 34, kopBreed: 340, regels: 2, kaderBoven: 26, kader: 80, hoek: 28 },
  tablet: { kopBoven: 30, kop: 46, kopBreed: 1100, regels: 1, kaderBoven: 22, kader: 62, hoek: 30 }
};
const ALLEEN = process.env.TOESTEL; // bijv. TOESTEL=android om alleen die te maken

const KOPPEN = {
  nl: ["Leer alle vlaggen van de wereld", "Weetjes over dieren en eten", "Zes vrolijke spelletjes",
    "Ontdek waar elk land ligt", "Ook alle hoofdsteden", "Verzamel stempels in je paspoort"],
  en: ["Learn every flag in the world", "Fun facts about animals and food", "Six cheerful games",
    "Find where every country is", "All the capitals too", "Collect stamps in your passport"],
  de: ["Lerne alle Flaggen der Welt", "Wissen über Tiere und Essen", "Sechs fröhliche Spiele",
    "Entdecke, wo jedes Land liegt", "Auch alle Hauptstädte", "Sammle Stempel in deinem Pass"],
  fr: ["Apprends tous les drapeaux du monde", "Des anecdotes sur les animaux et la cuisine", "Six jeux joyeux",
    "Découvre où se trouve chaque pays", "Toutes les capitales aussi", "Collectionne des tampons"],
  es: ["Aprende todas las banderas del mundo", "Datos curiosos de animales y comida", "Seis juegos divertidos",
    "Descubre dónde está cada país", "También todas las capitales", "Colecciona sellos en tu pasaporte"],
  it: ["Impara tutte le bandiere del mondo", "Curiosità su animali e cibo", "Sei giochi allegri",
    "Scopri dove si trova ogni paese", "Anche tutte le capitali", "Raccogli timbri sul passaporto"]
};
// Welke talen (standaard alle); bijv. TALEN=de,fr
const TALEN = (process.env.TALEN || "nl,en,de,fr,es,it").split(",");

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

// Het lettertype zelf in de opmaakpagina's (een lege pagina mag in Chromium niet bij localhost)
const FONT = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), "../fonts/Fredoka.ttf")).toString("base64");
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

const browser = await motor.launch();
for (const taal of TALEN) {
  for (const [naam, t] of Object.entries(TOESTELLEN)) {
    if (ALLEEN && naam !== ALLEEN) continue;
    const scherm = t.ruw || { breed: t.breed, hoog: t.hoog };
    const ctx = await browser.newContext({ viewport: { width: scherm.breed, height: scherm.hoog }, deviceScaleFactor: t.schaal, hasTouch: true, isMobile: naam === "iphone" });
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
      const m = MAAT[naam];
      const opmaakCtx = await browser.newContext({ viewport: { width: t.breed, height: t.hoog }, deviceScaleFactor: t.schaal });
      const opmaak = await opmaakCtx.newPage();
      await opmaak.setContent(`<!doctype html><html><head><style>
        @font-face { font-family: Fredoka; src: url(data:font/ttf;base64,${FONT}); font-weight: 300 700; }
        html, body { margin: 0; width: ${t.breed}px; height: ${t.hoog}px; overflow: hidden; }
        body { background: radial-gradient(rgb(255 255 255 / 0.35) 2.5px, transparent 3.5px) 0 0 / 26px 26px, linear-gradient(#7fc8ff, #b9e6ff);
          font-family: Fredoka, sans-serif; color: #3a2d63; display: flex; flex-direction: column; align-items: center; }
        h1 { margin: ${m.kopBoven}px 30px 0; font-size: ${m.kop}px; line-height: 1.12; font-weight: 700; text-align: center; max-width: ${m.kopBreed}px;
          min-height: ${m.regels * 1.12}em; display: flex; align-items: center; justify-content: center; }
        .kader { margin-top: ${m.kaderBoven}px; width: ${m.kader}%; border: 7px solid #3a2d63; border-radius: ${m.hoek}px; overflow: hidden; box-shadow: 0 14px 0 rgb(58 45 99 / 0.25); background: #fff; }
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
// Google Play: de "feature graphic" (1024 x 500) per taal
const ONDER = { nl: "Leer alle vlaggen en hoofdsteden van de wereld", en: "Learn every flag and capital in the world",
  de: "Lerne alle Flaggen und Hauptstädte der Welt", fr: "Apprends tous les drapeaux et capitales du monde",
  es: "Aprende todas las banderas y capitales del mundo", it: "Impara tutte le bandiere e capitali del mondo" };
const TITEL = { nl: "Vlaggenwereld", en: "Flag World", de: "Flaggenwelt", fr: "Drapeaux du monde", es: "Banderas del mundo", it: "Bandiere del mondo" };
const icoon = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), "../assets/icon-only.png")).toString("base64");
for (const taal of TALEN) {
  if (ALLEEN && ALLEEN !== "android") break; // alleen bij een volledige run of TOESTEL=android
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await p.setContent(`<!doctype html><html><head><style>
    @font-face { font-family: Fredoka; src: url(data:font/ttf;base64,${FONT}); font-weight: 300 700; }
    html, body { margin: 0; width: 1024px; height: 500px; overflow: hidden; }
    body { background: radial-gradient(rgb(255 255 255 / 0.35) 2.5px, transparent 3.5px) 0 0 / 26px 26px, linear-gradient(#8cd0ff, #cdeeff);
      font-family: Fredoka, sans-serif; color: #3a2d63; display: flex; align-items: center; gap: 48px; padding: 0 70px; box-sizing: border-box; }
    img { width: 300px; height: 300px; border-radius: 66px; border: 7px solid #3a2d63; box-shadow: 0 12px 0 rgb(58 45 99 / 0.25); flex: none; }
    h1 { margin: 0; font-size: 84px; font-weight: 700; line-height: 1; }
    p { margin: 18px 0 0; font-size: 34px; font-weight: 600; line-height: 1.2; max-width: 520px; }
  </style></head><body><img src="data:image/png;base64,${icoon}"><div><h1>${TITEL[taal]}</h1><p>${ONDER[taal]}</p></div></body></html>`);
  await p.evaluate(() => document.fonts.ready);
  await wacht(200);
  fs.writeFileSync(path.join(UIT, taal, "play-feature.png"), await p.screenshot());
  await ctx.close();
}
await browser.close();

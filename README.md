# Vlaggenwereld

Een vlaggenspel voor kinderen: alle 195 landen, met hoofdstad, plek op de wereld en een weetje over een dier en over eten. Gemaakt voor de iPad.

## Spelen

**Op de Mac:** open `index.html` in de browser.

**Op de iPad, via de Mac** (zelfde wifi, de Mac moet aanstaan). Start in deze map:

```bash
python3 -m http.server 8080
```

Open daarna op de iPad in Safari `http://<naam-van-de-mac>.local:8080`. De naam van de Mac vind je met `scutil --get LocalHostName`. Zolang deze server draait kan iedereen op hetzelfde netwerk de map bekijken.

**Op het beginscherm:** deelknop in Safari, dan *Zet op beginscherm*. Doe dit vóór het eerste spel: het icoon heeft een eigen opslag.

**Online:** het spel staat op https://vlaggenwereld.vercel.app. Na de eerste keer werkt het daar ook zonder internet.

De code staat op https://github.com/demanzonderjas/vlaggenwereld. Elke push naar `main` gaat vanzelf online via Vercel. Zonder GitHub kan het ook met de hand:

```bash
vercel deploy --prod
```

`.vercelignore` houdt `tools/`, `.claude/`, `.env*` en deze README offline.

## Bewaren

Stempels staan in de opslag van de browser op dat apparaat, per speler. Via *Voor ouders* onderaan het beginscherm maak je een reservekopie of zet je die terug. Een ander adres (andere naam of poort) begint met een lege opslag.

## Bestanden

| Map of bestand | Inhoud |
|---|---|
| `js/data/countries.js` | landen, hoofdsteden en weetjes |
| `js/tekeningen.js` | alle getekende dieren en gerechten |
| `js/plaatjes.js` | Pip, tegels en landschap |
| `js/app.js`, `js/spellen.js` | schermen en spelletjes |
| `css/stijl.css` | vormgeving |
| `tools/` | kaart en iconen opnieuw maken; `tekeningen.html` toont alle tekeningen |

Na een wijziging in de bestandenlijst: verhoog `CACHE` in `sw.js`.

## Bronnen

- Vlaggen: [flag-icons](https://github.com/lipis/flag-icons) 7.6.0, MIT (`vlaggen/LICENSE.txt`)
- Kaart: [world-atlas](https://github.com/topojson/world-atlas) 2.0.2, ISC, gegevens van Natural Earth (`tools/bron/LICENSE.txt`)

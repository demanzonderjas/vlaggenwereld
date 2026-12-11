# Vlaggenwereld / Flag World

Een vlaggenspel voor kinderen: alle 195 landen, met hoofdstad, plek op de wereld en een weetje over een dier en over eten. In het Nederlands, Engels, Duits, Frans, Spaans en Italiaans, voor iPad, telefoon en computer, als website en als app.

## Spelen

**Op de Mac:** open `index.html` in de browser.

**Op de iPad, via de Mac** (zelfde wifi, de Mac moet aanstaan). Start in deze map:

```bash
python3 -m http.server 8080
```

Open daarna op de iPad in Safari `http://<naam-van-de-mac>.local:8080`. De naam van de Mac vind je met `scutil --get LocalHostName`. Zolang deze server draait kan iedereen op hetzelfde netwerk de map bekijken.

**Op het beginscherm:** deelknop in Safari, dan *Zet op beginscherm*. Doe dit vóór het eerste spel: het icoon heeft een eigen opslag.

**Online:** het spel staat op https://vlaggenwereld.puzzel.org (Vercel-project `vlaggenwereld`; *.puzzel.org wijst al naar Vercel, dus een nieuw subdomein werkt zodra het aan een project hangt). Het oude adres vlaggenwereld.vercel.app werkt ook nog, maar heeft een eigen opslag. Na de eerste keer werkt het spel ook zonder internet.

De code staat op https://github.com/demanzonderjas/vlaggenwereld. Elke push naar `main` gaat vanzelf online via Vercel. Zonder GitHub kan het ook met de hand:

```bash
vercel deploy --prod
```

`.vercelignore` houdt `tools/`, `.claude/`, `.env*`, de apps en deze README offline.

## Talen

Nederlands, Engels, Duits, Frans, Spaans en Italiaans. Alle teksten van het spel staan in `js/taal.js`; de landen, hoofdsteden en weetjes in het Nederlands in `js/data/countries.js`, in de andere talen in `js/data/countries-<taal>.js` (`window.VLAG_TALEN.<taal>`). Zo'n taalbestand heeft ook:

- `zin`: hoe een land midden in een zin heet en met "van" ervoor, waar dat niet gewoon de naam is ("la France" / "de la France", "der Irak" / "vom Irak"). De zinnen in `js/taal.js` krijgen een land mee en kiezen daarmee zelf (`land`, `Land`, `van`, en `mv` voor een meervoudig werkwoord: "Wo liegen die Niederlande?").
- `ook` en `hsOok`: andere namen die in het typspel ook goed zijn. Een hoofdstad mag in elke taal van het spel.

Het spel volgt de taal van het apparaat (onbekend: Engels; wie al speelde voordat er Engels was houdt Nederlands). Wie in de tijd van alleen NL | EN Engels kreeg op een Duits, Frans, Spaans of Italiaans apparaat, krijgt één keer zijn eigen taal (`vlaggenspel-talen`). De knop met het wereldbolletje onderaan het welkomst- en beginscherm opent de taalkeuze; wisselen gaat meteen, zonder herladen (`T.wissel`). Een nieuwe tekst: zet hem in alle talen in `js/taal.js` (ontbreekt hij, dan valt het spel terug op Engels).

In de iOS-app ziet de webview alleen talen die de app zelf kent: daarom heeft `ios/App/App` een `<taal>.lproj` per taal (en `CFBundleLocalizations` in `Info.plist`). De naam onder het icoon: Vlaggenwereld, Flag World, Flaggenwelt, Drapeaux, Banderas, Bandiere (iOS: `InfoPlist.strings`, Android: `res/values-<taal>/strings.xml`).

## De apps (iOS en Android)

Dezelfde bestanden in een app (Capacitor 8). `npm install` één keer, daarna:

```bash
npm run app:build
```

Dat zet het spel in `www/` (`tools/maak-www.js`, met `js/capacitor.js` en `js/app-native.js` erbij) en kopieert het naar `ios/` en `android/`. Daarna `npx cap open ios` of `npx cap open android`.

- Bundle id `org.puzzel.vlaggenwereld`, Apple-team 8SKCX47WYD. App Store Connect: app "Vlaggenwereld", TestFlight-groep "Familie".
- In de app gaan de stempels ook naar de eigen opslag van de app (Preferences): iOS kan de opslag van de webview opruimen. Staat er niets in de webview, dan komt alles daarvandaan terug.
- Telefoons staan altijd rechtop, tablets mogen alle kanten op. De terugknop van Android doet hetzelfde als de terugknop in het spel.
- Naam onder het icoon: per taal, zie Talen.
- Icoon en opstartscherm: `npm run app:iconen`.
- Een nieuwe versie naar TestFlight: verhoog `CURRENT_PROJECT_VERSION` (en bij een nieuwe versie `MARKETING_VERSION`) in Xcode, `npm run app:build`, dan `xcodebuild archive` en `-exportArchive` met `method app-store-connect` en `destination upload`.
- Privacy: `privacy.html` (op de website, voor de stores).

## Puzzel.org-strook

`puzzel/banner.js` is de strook "Een spel van Puzzel.org" met het logo, bedoeld voor alle spellen van Puzzel.org: één bestand zonder bouwstap, met eigen opmaak (shadow DOM). Gebruik `<script src="puzzel/banner.js"></script>` en `<puzzel-banner lang="nl"></puzzel-banner>`. Met `vorm="balk"` wordt het een smalle voettekst over de hele breedte; wat je erin zet (in Vlaggenwereld de taalknop) komt rechts, en `--puzzel-banner-achtergrond` zet de kleur. Vlaggenwereld gebruikt de balk onderaan het welkomst- en beginscherm (`#app.met-balk` in `css/stijl.css`). Een tik vraagt eerst een rekensom voor ouders (zet `gate="false"` om dat over te slaan); daarna opent puzzel.org in de juiste taal. Het logo komt uit puzzel-svelte (`static/logo-puzzel.svg`, ook in `puzzel/logo.svg`).

## Bewaren

Stempels staan in de opslag van de browser op dat apparaat, per speler (in de app ook in de eigen opslag van de app). Er is geen oudergedeelte meer (weggehaald op 3 december 2026): geluid staat aan. "Vanzelf verder" is een knop bij Spelletjes (standaard uit). Een ander adres (andere naam of poort) begint met een lege opslag.

## Bestanden

| Map of bestand | Inhoud |
|---|---|
| `js/data/countries.js` | landen, hoofdsteden en weetjes |
| `js/tekeningen.js` | alle getekende dieren en gerechten |
| `js/plaatjes.js` | Pip, tegels en landschap |
| `js/app.js`, `js/spellen.js` | schermen en spelletjes |
| `js/taal.js`, `js/data/countries-<taal>.js` | teksten in alle talen |
| `ios/`, `android/`, `capacitor.config.json` | de apps |
| `css/stijl.css` | vormgeving |
| `tools/` | kaart en iconen opnieuw maken; `tekeningen.html` toont alle tekeningen |

Na een wijziging in de bestandenlijst: verhoog `CACHE` in `sw.js`.

## Bronnen

- Vlaggen: [flag-icons](https://github.com/lipis/flag-icons) 7.6.0, MIT (`vlaggen/LICENSE.txt`)
- Kaart: [world-atlas](https://github.com/topojson/world-atlas) 2.0.2, ISC, gegevens van Natural Earth (`tools/bron/LICENSE.txt`)

/* <puzzel-banner>: de "Een spel van Puzzel.org"-strook voor alle spellen van Puzzel.org.
   Gebruik: <script src="puzzel/banner.js"></script> en dan <puzzel-banner></puzzel-banner>.
   Eigenschappen (allemaal optioneel):
     lang="nl|en|de|fr|es|it" taal van de tekst en de link (standaard: de taal van de pagina)
     href="..."         waar de link heen gaat (standaard https://puzzel.org/<taal>)
     gate="false"       geen rekensom vooraf (standaard: wel, want het zijn kinderspellen)
     vorm="balk"        een smalle voettekst over de hele breedte in plaats van een kaartje;
                        wat je erin zet (bijv. een knop "Voor ouders") komt rechts in de balk
   Kleur van de balk: zet --puzzel-banner-achtergrond op het element (standaard wit).
   Werkt zonder bouwstap, met eigen opmaak in een shadow root, dus los van de css van het spel. */
(function () {
  if (customElements.get("puzzel-banner")) return;

  const LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2.00 -3.00 103.86 34.50" role="img" aria-label="Puzzel.org"><!-- BetaLogo as outlines: favicon.svg tiles + "puzzel" in the self-hosted Bricolage Grotesque, wght 700 opsz 21, tracking -0.025em --><g transform="scale(0.28)"><path fill="#549065" d="M20.240000000000002,0H35.2A8.8,8.8 0 0 1 44,8.8V35.2A8.8,8.8 0 0 1 35.2,44H8.8A8.8,8.8 0 0 1 0,35.2V20.240000000000002A20.240000000000002,20.240000000000002 0 0 1 20.240000000000002,0Z"/><path fill="#549065" d="M64.8,0H79.75999999999999A20.240000000000002,20.240000000000002 0 0 1 100,20.240000000000002V35.2A8.8,8.8 0 0 1 91.2,44H64.8A8.8,8.8 0 0 1 56,35.2V8.8A8.8,8.8 0 0 1 64.8,0Z"/><path fill="#549065" d="M8.8,56H35.2A8.8,8.8 0 0 1 44,64.8V91.2A8.8,8.8 0 0 1 35.2,100H20.240000000000002A20.240000000000002,20.240000000000002 0 0 1 0,79.75999999999999V64.8A8.8,8.8 0 0 1 8.8,56Z"/><path fill="#986ea2" transform="rotate(14 82 82)" d="M68.8,60H95.2A8.8,8.8 0 0 1 104,68.8V83.75999999999999A20.240000000000002,20.240000000000002 0 0 1 83.75999999999999,104H68.8A8.8,8.8 0 0 1 60,95.2V68.8A8.8,8.8 0 0 1 68.8,60Z"/></g><path fill="#1f1b17" d="M39.35 24.41 39.35 15.39 39.35 9.9H41.86L41.86 13L42.21 13.03Q42.42 11.9 42.9 11.14Q43.37 10.38 44.12 9.99Q44.87 9.61 45.87 9.61Q47.32 9.61 48.36 10.33Q49.39 11.04 49.94 12.35Q50.49 13.67 50.49 15.47Q50.49 17.14 49.99 18.44Q49.49 19.74 48.5 20.48Q47.51 21.22 46.04 21.22Q44.99 21.22 44.26 20.82Q43.54 20.42 43.06 19.68Q42.58 18.94 42.28 17.91L41.9 17.91Q42.02 18.49 42.13 19.09Q42.23 19.68 42.3 20.25Q42.36 20.82 42.36 21.34V24.41ZM44.98 18.79Q45.73 18.79 46.25 18.37Q46.78 17.95 47.06 17.21Q47.34 16.46 47.34 15.48Q47.34 14.45 47.05 13.7Q46.76 12.95 46.21 12.54Q45.67 12.12 44.93 12.12Q44.27 12.12 43.78 12.41Q43.3 12.7 42.98 13.18Q42.67 13.65 42.51 14.21Q42.36 14.76 42.36 15.28V15.67Q42.36 16.09 42.47 16.52Q42.58 16.96 42.8 17.36Q43.02 17.77 43.34 18.09Q43.65 18.42 44.07 18.6Q44.48 18.79 44.98 18.79ZM55.79 21.22Q53.87 21.22 52.9 19.91Q51.93 18.6 51.93 15.92V9.9H54.97V15.57Q54.97 17.17 55.44 17.94Q55.91 18.71 56.89 18.71Q57.48 18.71 57.91 18.42Q58.35 18.13 58.66 17.6Q58.97 17.07 59.14 16.35Q59.3 15.63 59.32 14.76V9.9H62.34V16.38L62.34 20.93H59.88L59.88 17.41H59.51Q59.23 18.74 58.75 19.59Q58.27 20.43 57.55 20.82Q56.82 21.22 55.79 21.22ZM63.85 20.93V18.39L69.51 12.61V12.32H63.96V9.9H73.33V12.41L67.63 18.22V18.49H73.38V20.93ZM74.25 20.93V18.39L79.9 12.61V12.32H74.36V9.9H83.72V12.41L78.02 18.22V18.49H83.78V20.93ZM90.42 21.22Q89.04 21.22 87.98 20.84Q86.92 20.46 86.19 19.73Q85.46 19.01 85.08 17.97Q84.69 16.93 84.69 15.62Q84.69 14.32 85.06 13.22Q85.43 12.12 86.14 11.31Q86.84 10.5 87.87 10.06Q88.9 9.61 90.21 9.61Q91.48 9.61 92.46 10.03Q93.44 10.45 94.1 11.27Q94.75 12.09 95.05 13.27Q95.36 14.45 95.25 15.97L86.66 16.04V14.39L93.47 14.32L92.46 15.17Q92.59 14.06 92.31 13.35Q92.03 12.64 91.48 12.3Q90.92 11.96 90.23 11.96Q89.43 11.96 88.84 12.39Q88.24 12.81 87.91 13.61Q87.59 14.41 87.59 15.56Q87.59 17.33 88.36 18.17Q89.13 19.01 90.41 19.01Q91.01 19.01 91.41 18.85Q91.81 18.69 92.08 18.44Q92.34 18.18 92.49 17.86Q92.65 17.54 92.73 17.21L95.37 17.75Q95.22 18.52 94.85 19.16Q94.49 19.79 93.89 20.25Q93.28 20.71 92.43 20.97Q91.57 21.22 90.42 21.22ZM96.89 20.93V5.96H99.86V20.93Z"/></svg>`;
  const TEKST = {
    nl: { door: "Een spel van", oproep: "Maak zelf puzzels en spelletjes", vraag: (a, b) => `Even voor een grote mens: hoeveel is ${a}\u00a0×\u00a0${b}?`, ga: "Naar Puzzel.org", terug: "Terug", fout: "Dat klopt niet, probeer nog eens." },
    de: { door: "Ein Spiel von", oproep: "Mach selbst Rätsel und Spiele", vraag: (a, b) => `Nur für Erwachsene: Wie viel ist ${a}\u00a0×\u00a0${b}?`, ga: "Zu Puzzel.org", terug: "Zurück", fout: "Das stimmt nicht. Bitte noch einmal versuchen." },
    fr: { door: "Un jeu de", oproep: "Crée tes propres puzzles et jeux", vraag: (a, b) => `Réservé aux adultes\u00a0: combien font ${a}\u00a0×\u00a0${b}\u00a0?`, ga: "Aller sur Puzzel.org", terug: "Retour", fout: "Ce n'est pas la bonne réponse, réessayez." },
    es: { door: "Un juego de", oproep: "Crea tus propios puzles y juegos", vraag: (a, b) => `Solo para adultos: ¿cuánto es ${a}\u00a0×\u00a0${b}?`, ga: "Ir a Puzzel.org", terug: "Volver", fout: "No es correcto. Inténtelo de nuevo." },
    it: { door: "Un gioco di", oproep: "Crea i tuoi puzzle e giochi", vraag: (a, b) => `Solo per adulti: quanto fa ${a}\u00a0×\u00a0${b}?`, ga: "Vai su Puzzel.org", terug: "Indietro", fout: "Non è giusto. Riprovi." },
    en: { door: "A game by", oproep: "Make your own puzzles and games", vraag: (a, b) => `Grown-ups only: what is ${a}\u00a0×\u00a0${b}?`, ga: "Go to Puzzel.org", terug: "Back", fout: "That's not right, try again." }
  };

  const STIJL = `
    :host { display: block; margin: 20px auto 0; max-width: 440px; font-family: inherit; color: #1f1b17; }
    .strook { display: flex; align-items: center; gap: 14px; width: 100%; padding: 10px 16px 10px 14px; border: 2px solid rgb(31 27 23 / 0.12);
      border-radius: 18px; background: rgb(255 255 255 / 0.92); box-shadow: 0 4px 0 rgb(31 27 23 / 0.08); font: inherit; color: inherit;
      text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
    .strook:active { transform: translateY(2px); box-shadow: 0 2px 0 rgb(31 27 23 / 0.08); }
    .strook:focus-visible { outline: 3px solid #549065; outline-offset: 3px; }
    .merk { display: flex; flex-direction: column; gap: 2px; flex: none; }
    .door { font-size: 0.72rem; font-weight: 600; opacity: 0.65; letter-spacing: 0.02em; }
    .merk svg { display: block; height: 26px; width: auto; }
    .oproep { flex: 1; min-width: 0; font-size: 0.9rem; font-weight: 600; color: #549065; line-height: 1.25; }
    .pijl { flex: none; width: 30px; height: 30px; border-radius: 50%; background: #549065; color: #fff; display: grid; place-items: center; }
    .pijl svg { width: 16px; height: 16px; }
    @media (max-width: 340px) { .oproep { display: none; } .strook { justify-content: space-between; } }
    :host([vorm="balk"]) { max-width: none; margin: 0; }
    .balk { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 54px; box-sizing: border-box;
      padding: 6px 16px; background: var(--puzzel-banner-achtergrond, #fff); border-top: 2px solid rgb(31 27 23 / 0.1); }
    .balk .strook { width: auto; padding: 6px 8px; margin-left: -8px; gap: 8px; border: 0; background: none; box-shadow: none; border-radius: 12px; }
    .balk .strook:active { transform: none; background: rgb(31 27 23 / 0.06); }
    .balk .door { font-size: 0.8rem; opacity: 0.75; }
    .balk .merk { flex-direction: row; align-items: center; gap: 8px; }
    .balk .merk svg { height: 22px; }
    .balk .pijl { width: 22px; height: 22px; }
    .balk .pijl svg { width: 12px; height: 12px; }
    .balk ::slotted(*) { flex: none; }
    .scherm { box-sizing: border-box; position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; padding: 20px; background: rgb(31 27 23 / 0.55); }
    .slot { box-sizing: border-box; width: min(100%, 360px); margin: 0; background: #fff; border-radius: 22px; padding: 22px; display: flex; flex-direction: column; gap: 14px; box-shadow: 0 10px 40px rgb(0 0 0 / 0.25); }
    .slot p { margin: 0; font-size: 1.05rem; font-weight: 600; line-height: 1.35; }
    .slot input { font: inherit; font-size: 1.3rem; padding: 10px 14px; border: 2px solid rgb(31 27 23 / 0.2); border-radius: 14px; width: 100%; box-sizing: border-box; text-align: center; }
    .slot .fout { color: #c0392b; font-size: 0.9rem; min-height: 1.2em; font-weight: 500; }
    .knoppen { display: flex; gap: 10px; }
    .knoppen button { flex: 1; font: inherit; font-weight: 700; padding: 12px; border-radius: 14px; border: 0; cursor: pointer; }
    .ga { background: #549065; color: #fff; }
    .terug { background: #f0ece6; color: #1f1b17; }
  `;
  const PIJL = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.5 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  class PuzzelBanner extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const taal = (this.getAttribute("lang") || document.documentElement.lang || "en").slice(0, 2).toLowerCase();
      const t = TEKST[taal] || TEKST.en;
      this.t = t;
      this.href = this.getAttribute("href") || `https://puzzel.org/${TEKST[taal] ? taal : "en"}`;
      const wortel = this.attachShadow({ mode: "open" });
      const balk = this.getAttribute("vorm") === "balk";
      const knop = `<button class="strook" type="button" aria-label="${t.door} Puzzel.org">
          <span class="merk"><span class="door">${t.door}</span>${LOGO}</span>
          ${balk ? "" : `<span class="oproep">${t.oproep}</span>`}
          <span class="pijl">${PIJL}</span>
        </button>`;
      wortel.innerHTML = `<style>${STIJL}</style>${balk ? `<div class="balk">${knop}<slot></slot></div>` : knop}`;
      wortel.querySelector(".strook").addEventListener("click", () => {
        if (this.getAttribute("gate") === "false") this.open();
        else this.vraagEerst();
      });
    }

    open() {
      window.open(this.href, "_blank", "noopener");
    }

    // Een rekensom zodat een kind niet zomaar het spel uit tikt
    vraagEerst() {
      const a = 6 + Math.floor(Math.random() * 4);
      const b = 6 + Math.floor(Math.random() * 4);
      const t = this.t;
      const scherm = document.createElement("div");
      scherm.className = "scherm";
      scherm.innerHTML = `<form class="slot" role="dialog" aria-modal="true">
          <p>${t.vraag(a, b)}</p>
          <input inputmode="numeric" autocomplete="off" aria-label="${t.vraag(a, b)}">
          <span class="fout" aria-live="polite"></span>
          <div class="knoppen"><button type="button" class="terug">${t.terug}</button><button class="ga">${t.ga}</button></div>
        </form>`;
      this.shadowRoot.appendChild(scherm);
      const veld = scherm.querySelector("input");
      const dicht = () => scherm.remove();
      scherm.querySelector(".terug").addEventListener("click", dicht);
      scherm.addEventListener("click", (e) => { if (e.target === scherm) dicht(); });
      scherm.querySelector("form").addEventListener("submit", (e) => {
        e.preventDefault();
        if (Number(veld.value) === a * b) {
          dicht();
          this.open();
        } else {
          scherm.querySelector(".fout").textContent = t.fout;
          veld.select();
        }
      });
      setTimeout(() => veld.focus(), 50);
    }
  }

  customElements.define("puzzel-banner", PuzzelBanner);
})();

/* De quizvragen en spelletjes. */
(function () {
  const { LANDEN, WERELDDELEN, TWEELINGEN } = window.VLAG_DATA;
  const { opCode, deelVan, app, vlag, schud, landenVan, heeft, scherm, op, balk, straks, feest, deelTegels } = window.App;
  const { pip, ico } = window.Plaatjes;

  const SPELLEN = [
    { id: "vlag", naam: "Zoek de vlag", uitleg: "Welke vlag hoort bij het land?", kleur: "#ff6b5e" },
    { id: "naam", naam: "Welk land?", uitleg: "Van wie is deze vlag?", kleur: "#8b5cf6" },
    { id: "kaart", naam: "Waar ligt het?", uitleg: "Tik de goede plek op de kaart", kleur: "#21a8d8" },
    { id: "letters", naam: "Letterpuzzel", uitleg: "Spel de naam van het land", kleur: "#2fae68" },
    { id: "typen", naam: "Typ het land", uitleg: "Ken je deze vlag? Schrijf het op!", kleur: "#e64980" },
    { id: "memory", naam: "Memory", uitleg: "Zoek vlag en naam bij elkaar", kleur: "#f08c1a" }
  ];
  const JUICH = ["Goed zo!", "Super!", "Knap hoor!", "Wauw!", "Helemaal goed!", "Toppie!"];
  const MAX_LETTERS = 12;

  const letters = (naam) => [...naam].filter((c) => /\p{L}/u.test(c));
  const kies = (lijst) => lijst[Math.floor(Math.random() * lijst.length)];
  const isTweeling = (a, b) => TWEELINGEN.some((t) => t.includes(a) && t.includes(b));

  function afleiders(code, n) {
    const land = opCode.get(code);
    const uit = [];
    for (const l of schud(landenVan(land.deel))) {
      if (uit.length === n) break;
      if (l.code !== code && !isTweeling(l.code, code) && !uit.some((u) => isTweeling(u.code, l.code))) uit.push(l);
    }
    return uit;
  }

  // Een stippellijn waarover het vliegtuigje vooruit vliegt
  const route = (deel, van) =>
    `<div class="route" aria-hidden="true"><b style="width:${(100 * deel) / van}%"></b><i style="left:${(100 * deel) / van}%">${Plaatjes.vliegtuig()}</i></div>`;

  // Pip stelt de vraag
  const pipVraagt = (tekst) => `<div class="pipvraagt">${pip("blij")}<h2 class="ballon">${tekst}</h2></div>`;

  /* ---------- een ronde met vragen ---------- */
  function ronde({ titel, vragen, klaar, terug, herhaalFouten = false }) {
    const rij = vragen.slice();
    const uitslag = { goed: 0, van: vragen.length, sterren: 0 };
    const herhaald = new Set();
    let i = 0;

    function volgende() {
      if (i >= rij.length) return klaar(uitslag);
      const vraag = rij[i];
      const land = opCode.get(vraag.code);
      let fouten = 0;
      let af = false;

      scherm(`${balk(titel, `<span class="pil sterren">${ico.ster} ${uitslag.sterren}</span>`)}
        ${route(i, rij.length)}
        <div class="vraag soort-${vraag.soort}"></div>
        <div class="uitslag" aria-live="polite"></div>`, vraag.soort === "kaart" ? "vol" : "");
      op(".terug", terug);
      const vak = app.querySelector(".vraag");
      const onder = app.querySelector(".uitslag");

      const mis = (bericht) => {
        if (fouten++ === 0) {
          Opslag.antwoord(land.code, false);
          if (herhaalFouten && !herhaald.has(land.code)) {
            herhaald.add(land.code);
            rij.push(vraag);
          }
        }
        Geluid.fout();
        onder.innerHTML = bericht ? `<p class="mis">${bericht}</p>` : "";
      };

      const raak = (uitleg = "") => {
        af = true;
        if (fouten === 0) {
          Opslag.antwoord(land.code, true);
          uitslag.sterren++;
          if (i < vragen.length) uitslag.goed++;
        } else {
          Opslag.stempel(land.code);
        }
        Geluid.goed();
        app.querySelector(".pil.sterren").innerHTML = `${ico.ster} ${uitslag.sterren}`;
        const dier = Math.random() < 0.5;
        onder.innerHTML = `
          <div class="raak">
            ${pip("juich")}
            <div class="tekst"><strong>${kies(JUICH)} Dit is ${land.naam}.</strong>
              ${uitleg ? `<p class="spelling">${uitleg}</p>` : ""}
              <p>${dier ? land.dierWeetje : land.etenWeetje}</p></div>
            ${dier ? Teken.dier(land.dier) : Teken.eten(land.eten)}
            <button class="knop groen door ${Opslag.instellingen().vanzelfVerder ? "aftellen" : ""}">Verder ${ico.verder}</button>
          </div>`;
        let verder = false;
        const door = () => {
          if (verder) return;
          verder = true;
          i++;
          volgende();
        };
        op(".door", door, onder);
        if (Opslag.instellingen().vanzelfVerder) straks(door, 1000);
        onder.scrollIntoView({ block: "nearest", behavior: "smooth" });
      };

      if (vraag.soort === "vlag" || vraag.soort === "naam") keuze(vak, land, vraag.soort, () => af, raak, mis);
      else if (vraag.soort === "kaart") opDeKaart(vak, onder, land, () => af, raak, mis);
      else if (vraag.soort === "typen") typen(vak, land, () => af, raak, mis);
      else spellen(vak, land, () => af, raak, mis);
    }
    volgende();
  }

  function keuze(vak, land, soort, isAf, raak, mis) {
    const opties = schud([land, ...afleiders(land.code, 3)]);
    vak.innerHTML = soort === "vlag"
      ? `${pipVraagt(`Welke vlag is van <em>${land.naam}</em>?`)}
         <div class="keuzes vlaggen">${opties.map((o) => `<button class="optie" data-code="${o.code}" aria-label="Vlag">${vlag(o.code)}</button>`).join("")}</div>`
      : `${pipVraagt("Van welk land is deze vlag?")}
         <div class="lijst">${vlag(land.code, "reus wapper")}</div>
         <div class="keuzes namen">${opties.map((o) => `<button class="optie" data-code="${o.code}">${o.naam}</button>`).join("")}</div>`;
    op(".optie", (el) => {
      if (isAf() || el.disabled) return;
      if (el.dataset.code === land.code) {
        el.classList.add("juist");
        raak();
      } else {
        el.disabled = true;
        el.classList.add("onjuist");
        mis(soort === "vlag" ? `Dat is de vlag van ${opCode.get(el.dataset.code).naam}. Probeer nog eens!` : "Bijna! Probeer nog eens.");
      }
    }, vak);
  }

  function opDeKaart(vak, onder, land, isAf, raak, mis) {
    const deel = deelVan.get(land.deel);
    const P = window.Projectie;
    const [, , breed] = P.vak(deel.vak);
    const afstand = (a, b) => {
      const [x1, y1] = P.punt(a.lng, a.lat);
      const [x2, y2] = P.punt(b.lng, b.lat);
      return Math.hypot(x1 - x2, y1 - y2);
    };
    // Andere plekken ver genoeg uit elkaar zodat je ze kunt onderscheiden
    const plekken = [land];
    for (const l of schud(landenVan(land.deel))) {
      if (plekken.length === 3) break;
      if (plekken.every((p) => afstand(p, l) > breed * 0.16)) plekken.push(l);
    }
    vak.innerHTML = `
      ${pipVraagt(`Waar ligt <em>${land.naam}</em>? ${vlag(land.code, "mini")}`)}
      <div class="kaartvlak"></div>`;
    const vlak = vak.querySelector(".kaartvlak");
    // Hoe ver staat een plek van boven, als deel van de kaarthoogte (0 tot 1)
    const hoogte = (code) => {
      const pin = vlak.querySelector(`[data-pin="${code}"] circle`).getBoundingClientRect();
      const kader = vlak.getBoundingClientRect();
      return (pin.top + pin.height / 2 - kader.top) / kader.height;
    };
    const lijst = schud(plekken).map((p, k) => ({ code: p.code, lat: p.lat, lng: p.lng, letter: "ABC"[k] }));
    const kaart = WereldKaart.maak(vlak, {
      vak: deel.vak,
      stippen: false,
      opPin(code) {
        if (isAf()) return;
        if (code === land.code) {
          kaart.merk(code, "juist");
          kaart.merk(code, "kies");
          // De uitleg komt aan de andere kant dan het goede antwoord
          onder.classList.toggle("boven", hoogte(code) > 0.5);
          raak();
        } else {
          kaart.merk(code, "onjuist");
          // Aan de rand waar de plekken het verst vandaan liggen
          const alle = lijst.map((p) => hoogte(p.code));
          onder.classList.toggle("boven", Math.min(...alle) > 1 - Math.max(...alle));
          mis(`Daar ligt ${opCode.get(code).naam}. Probeer nog eens!`);
        }
      }
    });
    kaart.zetPins(lijst);
    // De uitleg zweeft over de kaart, zodat de kaart niet verspringt
    vlak.appendChild(onder);
  }

  function spellen(vak, land, isAf, raak, mis) {
    const nodig = letters(land.naam);
    const gelijk = (a, b) => a.toLocaleUpperCase("nl") === b.toLocaleUpperCase("nl");
    let plek = 0;
    vak.innerHTML = `
      ${pipVraagt("Hoe heet dit land?")}
      <div class="lijst">${vlag(land.code, "reus wapper")}</div>
      <div class="woord">${land.naam.split(" ").map((woord) => `<span class="stukje">${[...woord]
        .map((c) => (/\p{L}/u.test(c) ? `<span class="vakje"></span>` : `<span class="teken-los">${c}</span>`)).join("")}</span>`).join("")}</div>
      <div class="blokken">${schud(nodig).map((c) => `<button class="blokje">${c.toLocaleUpperCase("nl")}</button>`).join("")}</div>
      <button class="pil hint">${ico.hulp} Help mij</button>`;
    const vakjes = vak.querySelectorAll(".vakje");

    function zet(blokje) {
      vakjes[plek].textContent = nodig[plek].toLocaleUpperCase("nl");
      vakjes[plek].classList.add("vol-letter");
      blokje.disabled = true;
      plek++;
      if (plek === nodig.length) {
        vak.querySelector(".hint").remove();
        raak();
      } else Geluid.tik();
    }
    op(".blokje", (el) => {
      if (isAf()) return;
      if (gelijk(el.textContent, nodig[plek])) return zet(el);
      mis();
      el.classList.remove("schud");
      void el.offsetWidth;
      el.classList.add("schud");
    }, vak);
    op(".hint", () => {
      if (isAf()) return;
      mis(); // met hulp geen ster
      const blokje = [...vak.querySelectorAll(".blokje")].find((b) => !b.disabled && gelijk(b.textContent, nodig[plek]));
      zet(blokje);
    }, vak);
  }

  /* ---------- typ het land: alleen de vlag, zelf de naam bedenken ---------- */
  function typen(vak, land, isAf, raak, mis) {
    let hulp = 0;
    let pogingen = 0;
    vak.innerHTML = `
      ${pipVraagt("Welk land is dit?")}
      <div class="lijst">${vlag(land.code, "reus wapper")}</div>
      <form class="typvak" autocomplete="off">
        <input class="typveld" type="text" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false"
          enterkeyhint="done" aria-label="Naam van het land" placeholder="Typ hier het land">
        <button class="knop groen">Klaar ${ico.verder}</button>
      </form>
      <p class="hulptekst" aria-live="polite"></p>
      <div class="voet hulpknoppen">
        <button type="button" class="pil hint">${ico.hulp} Help mij</button>
        <button type="button" class="pil weetniet">Ik weet het niet</button>
      </div>`;
    const veld = vak.querySelector(".typveld");
    const hulptekst = vak.querySelector(".hulptekst");
    const toonHulp = () => {
      hulp = Math.min(hulp + 1, land.naam.length);
      hulptekst.textContent = `Het begint met: ${land.naam.slice(0, hulp)}…`;
    };
    const stop = () => {
      veld.disabled = true;
      veld.blur();
      vak.querySelector(".hulpknoppen").remove();
      vak.querySelector(".typvak .knop").remove();
    };
    try { veld.focus({ preventScroll: true }); } catch { /* geen toetsenbord, niet erg */ }

    vak.querySelector("form").addEventListener("submit", (e) => {
      e.preventDefault();
      if (isAf()) return;
      const tekst = veld.value.trim();
      if (!tekst) return veld.focus();
      const uitkomst = Spelling.vergelijk(tekst, land.code);
      if (uitkomst.goed) {
        stop();
        return raak(uitkomst.precies ? "" : `Zo schrijf je het: <strong>${land.naam}</strong>`);
      }
      // Vlaggen die bijna gelijk zijn (Monaco en Indonesië): de naam van de tweeling telt ook
      const tweeling = LANDEN.find((l) => l.code !== land.code && isTweeling(l.code, land.code) && Spelling.vergelijk(tekst, l.code).goed);
      if (tweeling) {
        stop();
        return raak(`Ook goed! ${tweeling.naam} heeft bijna dezelfde vlag. Deze is van <strong>${land.naam}</strong>.`);
      }
      pogingen++;
      mis(uitkomst.ander ? `${opCode.get(uitkomst.ander).naam} is een ander land. Probeer nog eens!` : "Nog niet goed. Probeer nog eens!");
      if (pogingen >= 2 && hulp === 0) toonHulp();
      veld.select();
    });
    op(".hint", () => {
      if (isAf()) return;
      mis(); // met hulp geen ster
      toonHulp();
      veld.focus();
    }, vak);
    op(".weetniet", () => {
      if (isAf()) return;
      mis();
      veld.value = land.naam;
      hulptekst.textContent = "";
      stop();
      raak();
    }, vak);
  }

  /* ---------- memory ---------- */
  function memory(codes, opnieuw) {
    const kaarten = schud(codes.flatMap((c) => [{ code: c, soort: "vlag" }, { code: c, soort: "naam" }]));
    let open = [];
    let gevonden = 0;
    let beurten = 0;
    const achterkant = pip("blij");
    scherm(`${balk("Memory", `<span class="pil beurten">0 beurten</span>`)}
      <div class="memory">${kaarten.map((k, i) => `
        <button class="mkaart" data-i="${i}" aria-label="Dichte kaart">
          <span class="achter">${achterkant}</span>
          <span class="voor">${k.soort === "vlag" ? vlag(k.code) : `<b>${opCode.get(k.code).naam}</b>`}</span>
        </button>`).join("")}</div>
      <p class="zacht midden">Zoek steeds de vlag en de naam die bij elkaar horen.</p>`);
    op(".terug", menu);
    op(".mkaart", (el) => {
      if (open.length === 2 || el.classList.contains("om")) return;
      el.classList.add("om");
      el.removeAttribute("aria-label");
      Geluid.tik();
      open.push(el);
      if (open.length < 2) return;
      beurten++;
      app.querySelector(".beurten").textContent = `${beurten} ${beurten === 1 ? "beurt" : "beurten"}`;
      const [a, b] = open.map((e) => kaarten[e.dataset.i]);
      if (a.code === b.code && a.soort !== b.soort) {
        straks(() => {
          open.forEach((e) => e.classList.add("paar"));
          open = [];
          Geluid.goed();
          Opslag.stempel(a.code);
          if (++gevonden === codes.length) {
            straks(() => klaarScherm(`Alle paren gevonden in ${beurten} beurten!`, opnieuw), 700);
          }
        }, 450);
      } else {
        straks(() => {
          open.forEach((e) => {
            e.classList.remove("om");
            e.setAttribute("aria-label", "Dichte kaart");
          });
          open = [];
        }, 1300);
      }
    });
  }

  /* ---------- menu's ---------- */
  function menu() {
    scherm(`${balk("Spelletjes")}<nav class="menu spelmenu">${SPELLEN.map((s) => `
      <button class="tegel kleur spel" data-id="${s.id}" style="--kleur:${s.kleur}">${Plaatjes.spel(s.id)}<span>${s.naam}</span><small>${s.uitleg}</small></button>`).join("")}</nav>`);
    op(".terug", window.App.thuis);
    op(".spel", (el) => stofKiezen(SPELLEN.find((s) => s.id === el.dataset.id)));
  }

  function stofKiezen(spel) {
    const eigen = LANDEN.filter((l) => heeft(l.code) && past(spel.id, l));
    const genoeg = eigen.length >= (spel.id === "memory" ? 6 : 4);
    const lastig = LANDEN.filter((l) => Opslag.lastig(l.code) && past(spel.id, l)).length;
    scherm(`${balk(spel.naam)}
      <nav class="menu delen">
        <button class="tegel deel eigen" data-deel="eigen" style="--kleur:#e8590c" ${genoeg ? "" : "disabled"}>
          <div class="vorm">${ico.stempel}</div><span>Mijn stempels</span><small>${genoeg ? `${eigen.length} landen` : "Verdien eerst een paar stempels"}</small></button>
        ${spel.id === "memory" ? "" : `
        <button class="tegel deel eigen" data-deel="lastig" style="--kleur:#d6336c" ${lastig ? "" : "disabled"}>
          <div class="vorm">${ico.hulp}</div><span>Lastige vlaggen</span><small>${lastig ? `${lastig} om te oefenen` : "Nog geen lastige vlaggen"}</small></button>`}
        ${deelTegels()}
      </nav>`);
    op(".terug", menu);
    op(".deel", (el) => { if (!el.disabled) speel(spel, el.dataset.deel); });
  }

  const past = (spelId, land) => spelId !== "letters" || letters(land.naam).length <= MAX_LETTERS;

  // Op volgorde van dringend, maar om de beurt uit elk werelddeel: landen van
  // dezelfde reis zijn even dringend en zouden anders allemaal samen komen.
  function mengDelen(landen) {
    const dringend = new Map(landen.map((l) => [l.code, Opslag.dringend(l.code)]));
    const stapels = new Map();
    for (const l of schud(landen).sort((a, b) => dringend.get(b.code) - dringend.get(a.code))) {
      if (!stapels.has(l.deel)) stapels.set(l.deel, []);
      stapels.get(l.deel).push(l);
    }
    const uit = [];
    while (uit.length < landen.length) {
      const beurt = [...stapels.values()].filter((s) => s.length)
        .sort((a, b) => dringend.get(b[0].code) - dringend.get(a[0].code));
      for (const s of beurt) uit.push(s.shift());
    }
    return uit;
  }

  // Herhalen wat aan de beurt is, aangevuld met de bekendste nieuwe landen
  function kiesLanden(spelId, deelId, n) {
    const lijst = (deelId === "eigen" ? LANDEN.filter((l) => heeft(l.code))
      : deelId === "lastig" ? LANDEN.filter((l) => Opslag.lastig(l.code))
      : landenVan(deelId)).filter((l) => past(spelId, l));
    const gehad = mengDelen(lijst.filter((l) => heeft(l.code)));
    const nieuw = lijst.filter((l) => !heeft(l.code));
    const herhaal = gehad.slice(0, Math.max(n - Math.min(nieuw.length, 3), 0));
    const gekozen = herhaal.concat(nieuw.slice(0, n - herhaal.length));
    for (const l of gehad) if (gekozen.length < n && !gekozen.includes(l)) gekozen.push(l);
    return schud(gekozen);
  }

  function speel(spel, deelId) {
    const opnieuw = () => speel(spel, deelId);
    if (spel.id === "memory") {
      const codes = [];
      for (const l of kiesLanden(spel.id, deelId, 14)) {
        if (codes.length < 6 && !codes.some((c) => isTweeling(c, l.code))) codes.push(l.code);
      }
      return memory(codes, opnieuw);
    }
    const n = spel.id === "letters" ? 5 : 8;
    ronde({
      titel: spel.naam,
      vragen: kiesLanden(spel.id, deelId, n).map((l) => ({ code: l.code, soort: spel.id })),
      terug: menu,
      herhaalFouten: true,
      klaar: (u) => klaarScherm(`${u.goed} van de ${u.van} in één keer goed. ${u.sterren} ${u.sterren === 1 ? "ster" : "sterren"} erbij!`, opnieuw)
    });
  }

  function klaarScherm(tekst, opnieuw) {
    scherm(`
      <div class="welkom">
        <div class="pipvak groot">${pip("juich")}</div>
        <h1 class="titel">Klaar!</h1>
        <p class="ballon boven">${tekst}</p>
        <div class="voet">
          <button class="knop groen nog">${ico.opnieuw} Nog een keer</button>
          <button class="knop ander">Ander spel</button>
          <button class="knop huis">${ico.huis} Naar huis</button>
        </div>
      </div>`);
    feest();
    op(".nog", opnieuw);
    op(".ander", menu);
    op(".huis", window.App.thuis);
  }

  window.Spellen = { menu, ronde };
})();

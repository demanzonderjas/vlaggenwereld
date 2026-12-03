/* De quizvragen en spelletjes, voor vlaggen en voor hoofdsteden.
   Een vraag is { code, soort, hs }: soort is het spelletje (vlag, naam, kaart, letters, typen),
   hs = true voor de hoofdsteden-versie. Hoofdsteden hebben hun eigen voortgang (Opslag, soort "hs"). */
(function () {
  const { LANDEN, TWEELINGEN } = window.VLAG_DATA;
  const { opCode, deelVan, app, vlag, schud, landenVan, heeft, scherm, op, balk, straks, feest, deelTegels } = window.App;
  const { pip, ico } = window.Plaatjes;

  const KLEUREN = { vlag: "#ff6b5e", naam: "#8b5cf6", kaart: "#21a8d8", letters: "#2fae68", typen: "#e64980", memory: "#f08c1a" };
  const spellenVan = (hs) => Object.entries(KLEUREN).map(([id, kleur]) => {
    const [naam, uitleg] = T(hs ? "spellenHs" : "spellen")[id];
    return { id, kleur, naam, uitleg, hs };
  });
  const hoofd = () => (T.taal === "nl" ? "nl" : "en"); // voor hoofdletters (ij → IJ)
  const MAX_LETTERS = 12;
  const WERELD = "#5468ff";

  // Vlaggen of hoofdsteden: wat het kind het laatst koos
  const MODUS = "vlaggenspel-modus";
  let hsModus = (() => { try { return localStorage.getItem(MODUS) === "hs"; } catch { return false; } })();
  const zetModus = (hs) => {
    hsModus = hs;
    try { localStorage.setItem(MODUS, hs ? "hs" : "vlag"); } catch { /* niet erg */ }
  };

  const letters = (naam) => [...naam].filter((c) => /\p{L}/u.test(c));
  const kies = (lijst) => lijst[Math.floor(Math.random() * lijst.length)];
  const isTweeling = (a, b) => TWEELINGEN.some((t) => t.includes(a) && t.includes(b));
  // Wat er bij een vraag geraden moet worden: de naam van het land of van de hoofdstad
  const woordVan = (land, hs) => (hs ? land.hoofdstad : land.naam);
  const soortVan = (hs) => (hs ? "hs" : undefined);
  // Al eens gehad: voor vlaggen een stempel, voor hoofdsteden een eerder antwoord
  const gezien = (code, hs) => Opslag.niveau(code, soortVan(hs)) !== null;
  const hsGekend = (code) => Opslag.niveau(code, "hs") > 0;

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
      const hs = !!vraag.hs;
      let fouten = 0;
      let af = false;

      scherm(`${balk(titel, `<span class="pil sterren">${ico.ster} ${uitslag.sterren}</span>`)}
        ${route(i, rij.length)}
        <div class="vraag soort-${vraag.soort}${hs ? " hs" : ""}"></div>
        <div class="uitslag" aria-live="polite"></div>`, vraag.soort === "kaart" ? "vol" : "");
      op(".terug", terug);
      const vak = app.querySelector(".vraag");
      const onder = app.querySelector(".uitslag");

      const mis = (bericht) => {
        if (fouten++ === 0) {
          Opslag.antwoord(land.code, false, soortVan(hs));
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
          Opslag.antwoord(land.code, true, soortVan(hs));
          uitslag.sterren++;
          if (i < vragen.length) uitslag.goed++;
        } else if (!hs) {
          Opslag.stempel(land.code);
        }
        Geluid.goed();
        onder.classList.add("klaar");
        app.querySelector(".pil.sterren").innerHTML = `${ico.ster} ${uitslag.sterren}`;
        const dier = Math.random() < 0.5;
        onder.innerHTML = `
          <div class="raak">
            ${pip("juich")}
            <div class="tekst"><strong>${kies(T("juich"))} ${hs ? T("hsDitIs", land.hoofdstad, T.land(land)) : T("ditIs", T.land(land))}</strong>
              ${uitleg ? `<p class="spelling">${uitleg}</p>` : ""}
              <p>${dier ? land.dierWeetje : land.etenWeetje}</p></div>
            ${dier ? Teken.dier(land.dier) : Teken.eten(land.eten)}
            <button class="knop groen door ${Opslag.instellingen().vanzelfVerder ? "aftellen" : ""}">${T("verder")} ${ico.verder}</button>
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

      const isAf = () => af;
      if (vraag.soort === "vlag" || vraag.soort === "naam") (hs ? keuzeHs : keuze)(vak, land, vraag.soort, isAf, raak, mis);
      else if (vraag.soort === "kaart") opDeKaart(vak, onder, land, hs, isAf, raak, mis);
      else if (vraag.soort === "typen") typen(vak, land, hs, isAf, raak, mis);
      else spellen(vak, land, hs, isAf, raak, mis);
    }
    volgende();
  }

  // Kies uit vier knoppen; het juiste antwoord heeft de code van het land
  function knoppen(vak, land, isAf, raak, mis, foutTekst) {
    op(".optie", (el) => {
      if (isAf() || el.disabled) return;
      if (el.dataset.code === land.code) {
        el.classList.add("juist");
        raak();
      } else {
        el.disabled = true;
        el.classList.add("onjuist");
        mis(foutTekst(opCode.get(el.dataset.code)));
      }
    }, vak);
  }

  function keuze(vak, land, soort, isAf, raak, mis) {
    const opties = schud([land, ...afleiders(land.code, 3)]);
    vak.innerHTML = soort === "vlag"
      ? `${pipVraagt(T("welkeVlag", T.land(land)))}
         <div class="keuzes vlaggen">${opties.map((o) => `<button class="optie" data-code="${o.code}" aria-label="${T("vlag")}">${vlag(o.code)}</button>`).join("")}</div>`
      : `${pipVraagt(T("vanWelkLand"))}
         <div class="lijst">${vlag(land.code, "reus wapper")}</div>
         <div class="keuzes namen">${opties.map((o) => `<button class="optie" data-code="${o.code}">${o.naam}</button>`).join("")}</div>`;
    knoppen(vak, land, isAf, raak, mis, (o) => (soort === "vlag" ? T("vlagVan", T.land(o)) : T("bijna")));
  }

  // Hoofdsteden: "vlag" = bij een land de hoofdstad zoeken, "naam" = bij een hoofdstad het land
  function keuzeHs(vak, land, soort, isAf, raak, mis) {
    const opties = schud([land, ...afleiders(land.code, 3)]);
    vak.innerHTML = soort === "vlag"
      ? `${pipVraagt(T("hsVan", T.land(land)))}
         <div class="lijst">${vlag(land.code, "reus wapper")}</div>
         <div class="keuzes namen">${opties.map((o) => `<button class="optie" data-code="${o.code}">${o.hoofdstad}</button>`).join("")}</div>`
      : `${pipVraagt(T("hsWelkLand", land.hoofdstad))}
         <div class="keuzes namen">${opties.map((o) => `<button class="optie" data-code="${o.code}">${o.naam}</button>`).join("")}</div>`;
    knoppen(vak, land, isAf, raak, mis, (o) => (soort === "vlag" ? T("hsMis", o.hoofdstad, T.land(o)) : T("hsLandMis", T.land(o), o.hoofdstad)));
  }

  function opDeKaart(vak, onder, land, hs, isAf, raak, mis) {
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
      ${pipVraagt(hs ? T("hsWaar", land.hoofdstad) : `${T("waarLigt", T.land(land))} ${vlag(land.code, "mini")}`)}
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
          const ander = opCode.get(code);
          mis(hs ? T("hsKaartMis", T.land(ander), ander.hoofdstad) : T("daarLigt", T.land(ander)));
        }
      }
    });
    kaart.zetPins(lijst);
    // De uitleg zweeft over de kaart, zodat de kaart niet verspringt
    vlak.appendChild(onder);
  }

  function spellen(vak, land, hs, isAf, raak, mis) {
    const woord = woordVan(land, hs);
    const nodig = letters(woord);
    const gelijk = (a, b) => a.toLocaleUpperCase(hoofd()) === b.toLocaleUpperCase(hoofd());
    let plek = 0;
    vak.innerHTML = `
      ${pipVraagt(hs ? T("hsVan", T.land(land)) : T("hoeHeet"))}
      <div class="lijst">${vlag(land.code, "reus wapper")}</div>
      <div class="woord">${woord.split(" ").map((stuk) => `<span class="stukje">${[...stuk]
        .map((c) => (/\p{L}/u.test(c) ? `<span class="vakje"></span>` : `<span class="teken-los">${c}</span>`)).join("")}</span>`).join("")}</div>
      <div class="blokken">${schud(nodig).map((c) => `<button class="blokje">${c.toLocaleUpperCase(hoofd())}</button>`).join("")}</div>
      <button class="pil hint">${ico.hulp} ${T("helpMij")}</button>`;
    const vakjes = vak.querySelectorAll(".vakje");

    function zet(blokje) {
      vakjes[plek].textContent = nodig[plek].toLocaleUpperCase(hoofd());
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

  /* ---------- typ het land (of de hoofdstad): zelf de naam bedenken ---------- */
  function typen(vak, land, hs, isAf, raak, mis) {
    const woord = woordVan(land, hs);
    const vergelijk = hs ? Spelling.vergelijkHoofdstad : Spelling.vergelijk;
    let hulp = 0;
    let pogingen = 0;
    vak.innerHTML = `
      ${pipVraagt(hs ? T("hsVan", T.land(land)) : T("welkLand"))}
      <div class="lijst">${vlag(land.code, "reus wapper")}</div>
      <form class="typvak" autocomplete="off">
        <input class="typveld" type="text" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false"
          enterkeyhint="done" aria-label="${T(hs ? "hsNaamVeld" : "naamLand")}" placeholder="${T(hs ? "hsTypVeld" : "typLand")}">
        <button class="knop groen">${T("klaarKnop")} ${ico.verder}</button>
      </form>
      <p class="hulptekst" aria-live="polite"></p>
      <div class="voet hulpknoppen">
        <button type="button" class="pil hint">${ico.hulp} ${T("helpMij")}</button>
        <button type="button" class="pil weetniet">${T("weetNiet")}</button>
      </div>`;
    const veld = vak.querySelector(".typveld");
    const hulptekst = vak.querySelector(".hulptekst");
    const toonHulp = () => {
      hulp = Math.min(hulp + 1, woord.length);
      hulptekst.textContent = T("beginMet", woord.slice(0, hulp));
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
      const uitkomst = vergelijk(tekst, land.code);
      if (uitkomst.goed) {
        stop();
        return raak(uitkomst.precies ? "" : T("zoSchrijf", woord));
      }
      // Vlaggen die bijna gelijk zijn (Monaco en Indonesië): de naam van de tweeling telt ook
      const tweeling = !hs && LANDEN.find((l) => l.code !== land.code && isTweeling(l.code, land.code) && Spelling.vergelijk(tekst, l.code).goed);
      if (tweeling) {
        stop();
        return raak(T("ookGoed", T.Land(tweeling), T.land(land)));
      }
      pogingen++;
      const ander = uitkomst.ander && opCode.get(uitkomst.ander);
      mis(!ander ? T("nietGoed") : hs ? T("hsMis", ander.hoofdstad, T.land(ander)) : T("anderLand", T.Land(ander)));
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
      veld.value = woord;
      hulptekst.textContent = "";
      stop();
      raak();
    }, vak);
  }

  /* ---------- memory: vlag en naam, of land en hoofdstad ---------- */
  function memory(codes, opnieuw, hs) {
    const kaarten = schud(codes.flatMap((c) => [{ code: c, soort: "vlag" }, { code: c, soort: "naam" }]));
    const voorkant = (k) => {
      const land = opCode.get(k.code);
      if (k.soort === "vlag") return hs ? `${vlag(k.code)}<small class="onder">${land.naam}</small>` : vlag(k.code);
      return hs ? `<b class="stad">${ico.ster}${land.hoofdstad}</b>` : `<b>${land.naam}</b>`;
    };
    let open = [];
    let gevonden = 0;
    let beurten = 0;
    const achterkant = pip("blij");
    scherm(`${balk(T(hs ? "spellenHs" : "spellen").memory[0], `<span class="pil beurten">${T("beurten", 0)}</span>`)}
      <div class="memory${hs ? " hs" : ""}">${kaarten.map((k, i) => `
        <button class="mkaart" data-i="${i}" aria-label="${T("dichteKaart")}">
          <span class="achter">${achterkant}</span>
          <span class="voor">${voorkant(k)}</span>
        </button>`).join("")}</div>
      <p class="zacht midden">${T(hs ? "hsMemoryUitleg" : "memoryUitleg")}</p>`);
    op(".terug", menu);
    op(".mkaart", (el) => {
      if (open.length === 2 || el.classList.contains("om")) return;
      el.classList.add("om");
      el.removeAttribute("aria-label");
      Geluid.tik();
      open.push(el);
      if (open.length < 2) return;
      beurten++;
      app.querySelector(".beurten").textContent = T("beurten", beurten);
      const [a, b] = open.map((e) => kaarten[e.dataset.i]);
      if (a.code === b.code && a.soort !== b.soort) {
        straks(() => {
          open.forEach((e) => e.classList.add("paar"));
          open = [];
          Geluid.goed();
          if (!hs) Opslag.stempel(a.code);
          if (++gevonden === codes.length) {
            straks(() => klaarScherm(T("alleParen", beurten), opnieuw), 700);
          }
        }, 450);
      } else {
        straks(() => {
          open.forEach((e) => {
            e.classList.remove("om");
            e.setAttribute("aria-label", T("dichteKaart"));
          });
          open = [];
        }, 1300);
      }
    });
  }

  /* ---------- menu's ---------- */
  function menu() {
    const spellenNu = spellenVan(hsModus);
    const vanzelf = Opslag.instellingen().vanzelfVerder;
    scherm(`${balk(T("spelletjes"))}
      <div class="modus">
        <div class="modusgroep" role="group" aria-label="${T("watOefenen")}">
          <button class="pil modusknop ${hsModus ? "" : "actief"}" data-hs="">${ico.stempel} ${T("modusVlag")}</button>
          <button class="pil modusknop ${hsModus ? "actief" : ""}" data-hs="1">${ico.ster} ${T("modusHs")}</button>
        </div>
        <button class="pil modusknop vanzelf ${vanzelf ? "actief" : ""}" aria-pressed="${vanzelf}">${ico.verder} ${T("vanzelfVerder")}</button>
      </div>
      <nav class="menu spelmenu">${spellenNu.map((s) => `
      <button class="tegel kleur spel" data-id="${s.id}" style="--kleur:${s.kleur}">${Plaatjes.spel(s.id)}<span>${s.naam}</span><small>${s.uitleg}</small></button>`).join("")}</nav>`);
    op(".terug", window.App.thuis);
    op(".vanzelf", () => {
      Geluid.tik();
      Opslag.zetInstelling("vanzelfVerder", !vanzelf);
      menu();
    });
    op(".modusgroep .modusknop", (el) => {
      if (!!el.dataset.hs === hsModus) return;
      Geluid.tik();
      zetModus(!!el.dataset.hs);
      menu();
    });
    op(".spel", (el) => stofKiezen(spellenNu.find((s) => s.id === el.dataset.id)));
  }

  function stofKiezen(spel) {
    const hs = spel.hs;
    const eigen = LANDEN.filter((l) => heeft(l.code) && past(spel, l));
    const genoeg = eigen.length >= (spel.id === "memory" ? 6 : 4);
    const lastig = LANDEN.filter((l) => Opslag.lastig(l.code, soortVan(hs)) && past(spel, l)).length;
    const telt = hs ? hsGekend : (code) => heeft(code);
    const wereldTeller = LANDEN.filter((l) => telt(l.code)).length;
    scherm(`${balk(spel.naam)}
      <nav class="menu delen">
        ${deelTegels(telt)}
        <button class="tegel deel wereld" data-deel="wereld" style="--kleur:${WERELD}">
          ${Plaatjes.wereld()}<span>${T("heleWereld")}</span>
          <small>${T("van", wereldTeller, LANDEN.length)}</small>${App.meter(wereldTeller, LANDEN.length)}</button>
        <button class="tegel deel eigen" data-deel="eigen" style="--kleur:#e8590c" ${genoeg ? "" : "disabled"}>
          <div class="vorm">${ico.stempel}</div><span>${T("mijnStempels")}</span><small>${genoeg ? T("landen", eigen.length) : T("eerstStempels")}</small></button>
        ${spel.id === "memory" ? "" : `
        <button class="tegel deel eigen" data-deel="lastig" style="--kleur:#d6336c" ${lastig ? "" : "disabled"}>
          <div class="vorm">${ico.hulp}</div><span>${T(hs ? "lastigHs" : "lastig")}</span><small>${lastig ? T("omTeOefenen", lastig) : T(hs ? "geenLastigHs" : "geenLastig")}</small></button>`}
      </nav>`);
    op(".terug", menu);
    op(".deel", (el) => { if (!el.disabled) speel(spel, el.dataset.deel); });
  }

  // De letterpuzzel past niet bij hele lange namen
  const past = (spel, land) => spel.id !== "letters" || letters(woordVan(land, spel.hs)).length <= MAX_LETTERS;

  // Op volgorde van dringend, maar om de beurt uit elk werelddeel: landen van
  // dezelfde reis zijn even dringend en zouden anders allemaal samen komen.
  function mengDelen(landen, hs) {
    const dringend = new Map(landen.map((l) => [l.code, Opslag.dringend(l.code, soortVan(hs))]));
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

  // Nieuwe landen van de hele wereld: om de beurt uit een ander werelddeel (in willekeurige
  // volgorde), en per werelddeel de bekendste eerst
  function rondDeWereld(landen) {
    const stapels = schud([...new Set(landen.map((l) => l.deel))]).map((d) => landen.filter((l) => l.deel === d));
    const uit = [];
    while (uit.length < landen.length) for (const s of stapels) if (s.length) uit.push(s.shift());
    return uit;
  }

  // Herhalen wat aan de beurt is, aangevuld met de bekendste nieuwe landen
  function kiesLanden(spel, deelId, n) {
    const hs = spel.hs;
    const lijst = (deelId === "eigen" ? LANDEN.filter((l) => heeft(l.code))
      : deelId === "lastig" ? LANDEN.filter((l) => Opslag.lastig(l.code, soortVan(hs)))
      : deelId === "wereld" ? LANDEN
      : landenVan(deelId)).filter((l) => past(spel, l));
    const gehad = mengDelen(lijst.filter((l) => gezien(l.code, hs)), hs);
    let nieuw = lijst.filter((l) => !gezien(l.code, hs));
    if (deelId === "wereld") nieuw = rondDeWereld(nieuw);
    const herhaal = gehad.slice(0, Math.max(n - Math.min(nieuw.length, 3), 0));
    const gekozen = herhaal.concat(nieuw.slice(0, n - herhaal.length));
    for (const l of gehad) if (gekozen.length < n && !gekozen.includes(l)) gekozen.push(l);
    return schud(gekozen);
  }

  function speel(spel, deelId) {
    const opnieuw = () => speel(spel, deelId);
    if (spel.id === "memory") {
      const codes = [];
      for (const l of kiesLanden(spel, deelId, 14)) {
        if (codes.length < 6 && !codes.some((c) => isTweeling(c, l.code))) codes.push(l.code);
      }
      return memory(codes, opnieuw, spel.hs);
    }
    const n = spel.id === "letters" ? 5 : 8;
    ronde({
      titel: spel.naam,
      vragen: kiesLanden(spel, deelId, n).map((l) => ({ code: l.code, soort: spel.id, hs: spel.hs })),
      terug: menu,
      herhaalFouten: true,
      klaar: (u) => klaarScherm(T("rondeUitslag", u.goed, u.van, u.sterren), opnieuw)
    });
  }

  function klaarScherm(tekst, opnieuw) {
    scherm(`
      <div class="welkom">
        <div class="pipvak groot">${pip("juich")}</div>
        <h1 class="titel">${T("klaar")}</h1>
        <p class="ballon boven">${tekst}</p>
        <div class="voet">
          <button class="knop groen nog">${ico.opnieuw} ${T("nogKeer")}</button>
          <button class="knop ander">${T("anderSpel")}</button>
          <button class="knop huis">${ico.huis} ${T("naarHuis")}</button>
        </div>
      </div>`);
    feest();
    op(".nog", opnieuw);
    op(".ander", menu);
    op(".huis", window.App.thuis);
  }

  window.Spellen = { menu, ronde };
})();

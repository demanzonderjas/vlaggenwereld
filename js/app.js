/* Schermen: speler kiezen, thuis, op reis, paspoort, wereldkaart, ouders. */
(function () {
  const { LANDEN, WERELDDELEN } = window.VLAG_DATA;
  const { pip, ico } = window.Plaatjes;
  const opCode = new Map(LANDEN.map((l) => [l.code, l]));
  const deelVan = new Map(WERELDDELEN.map((d) => [d.id, d]));
  const app = document.getElementById("app");

  const RANGEN = [
    [0, "Beginnende ontdekker"], [10, "Speurneus"], [25, "Reiziger"],
    [50, "Avonturier"], [100, "Wereldreiziger"], [150, "Kapitein"], [195, "Vlaggenmeester"]
  ];
  const AVATARS = ["vos", "panda", "eenhoorn", "tijger", "kikker", "octopus", "uil", "dolfijn", "vlinder", "koala", "leeuw", "pinguin"];

  /* ---------- hulpjes ---------- */
  const veilig = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const vlag = (code, extra = "") => `<img class="vlag ${extra}" src="vlaggen/${code}.svg" alt="" draggable="false">`;
  const schud = (lijst) => {
    const a = lijst.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const landenVan = (deel) => LANDEN.filter((l) => l.deel === deel);
  const heeft = (code) => Opslag.niveau(code) !== null;
  const aantal = (lijst) => lijst.filter((l) => heeft(l.code)).length;
  const stempelKlasse = (code) => {
    const n = Opslag.niveau(code);
    return n === null ? "" : n >= 3 ? "goud" : "gehad";
  };

  let wachters = [];
  const straks = (fn, ms) => wachters.push(setTimeout(fn, ms));

  function scherm(html, klasse = "") {
    wachters.forEach(clearTimeout);
    wachters = [];
    sluitKaartje();
    app.className = klasse;
    app.innerHTML = html;
    window.scrollTo(0, 0);
    return app;
  }

  function op(selector, fn, wortel = app) {
    for (const el of wortel.querySelectorAll(selector)) el.addEventListener("click", (e) => fn(el, e));
  }

  const balk = (titel, rechts = "") => `
    <header class="balk">
      <button class="rond terug" aria-label="Terug">${ico.terug}</button>
      <h1>${titel}</h1>
      <div class="rechts">${rechts}</div>
    </header>`;

  const meter = (deel, van) => `<div class="meter"><i style="width:${(100 * deel) / van}%"></i></div>`;

  function feest() {
    Geluid.feest();
    const doos = document.createElement("div");
    doos.className = "confetti";
    for (let i = 0; i < 80; i++) {
      const s = document.createElement("i");
      s.style.cssText = `left:${Math.random() * 100}%;background:hsl(${Math.random() * 360} 90% 62%);` +
        `animation-delay:${Math.random() * 0.8}s;animation-duration:${2 + Math.random() * 1.6}s`;
      doos.appendChild(s);
    }
    document.body.appendChild(doos);
    setTimeout(() => doos.remove(), 4600);
  }

  /* ---------- speler ---------- */
  function spelerKiezen() {
    const spelers = Opslag.spelers();
    let dier = AVATARS[0];
    scherm(`
      <div class="welkom">
        <div class="pipvak groot">${pip("blij")}</div>
        <h1 class="titel">Vlaggenwereld</h1>
        <p class="ballon boven">Hoi! Ik ben Pip. Wie gaat er met mij op reis?</p>
        ${spelers.length ? `<div class="spelers">${spelers.map((s) => `
          <button class="tegel speler" data-id="${s.id}">${Teken.dier(s.dier)}<span>${veilig(s.naam)}</span></button>`).join("")}</div>
          <h2>Of een nieuwe reiziger:</h2>` : ""}
        <form class="nieuw">
          <input id="naam" maxlength="20" placeholder="Typ hier je naam" autocomplete="off" autocorrect="off" aria-label="Je naam">
          <p>Kies jouw reismaatje:</p>
          <div class="dieren">${AVATARS.map((d, i) => `<button type="button" class="avatar ${i ? "" : "gekozen"}" data-dier="${d}" aria-label="${d}">${Teken.dier(d)}</button>`).join("")}</div>
          <button class="knop groen">Op reis! ${ico.verder}</button>
        </form>
      </div>`);
    op(".speler", (el) => { Opslag.kiesSpeler(el.dataset.id); thuis(); });
    op(".avatar", (el) => {
      dier = el.dataset.dier;
      app.querySelectorAll(".avatar").forEach((d) => d.classList.toggle("gekozen", d === el));
      Geluid.tik();
    });
    app.querySelector("form").addEventListener("submit", (e) => {
      e.preventDefault();
      const veld = app.querySelector("#naam");
      const naam = veld.value.trim();
      if (!naam) return veld.focus();
      Opslag.maakSpeler(naam, dier);
      thuis();
    });
  }

  /* ---------- thuis ---------- */
  function rang(n) {
    let i = 0;
    while (i + 1 < RANGEN.length && n >= RANGEN[i + 1][0]) i++;
    return { trap: i, nu: RANGEN[i], volgende: RANGEN[i + 1] };
  }

  function thuis() {
    const s = Opslag.speler();
    if (!s) return spelerKiezen();
    const n = aantal(LANDEN);
    const { trap, nu, volgende } = rang(n);
    scherm(`
      <header class="balk">
        <button class="pil wissel">${Teken.dier(s.dier)} ${veilig(s.naam)}</button>
        <h1 class="titel">Vlaggenwereld</h1>
        <div class="rechts"><span class="pil">${ico.ster} ${s.sterren}</span></div>
      </header>
      <section class="held">
        <div class="pipvak">${pip("blij")}</div>
        <p class="ballon">Hoi <strong>${veilig(s.naam)}</strong>! Waar vliegen we vandaag naartoe?</p>
      </section>
      <section class="voortgang paneel-licht">
        ${Plaatjes.medaille(trap)}
        <div>
          <p><strong>${nu[1]}</strong> · <strong>${n}</strong> van de ${LANDEN.length} stempels</p>
          ${meter(n, LANDEN.length)}
          <p class="zacht">${volgende ? `Nog ${volgende[0] - n} tot ${volgende[1]}!` : "Je kent de hele wereld!"}</p>
        </div>
      </section>
      <nav class="menu thuis">
        <button class="tegel kleur blauw reis">${Plaatjes.reis()}<span>Op reis</span><small>Ontdek nieuwe landen</small></button>
        <button class="tegel kleur paars spellen">${Plaatjes.spellen()}<span>Spelletjes</span><small>Oefen je vlaggen</small></button>
        <button class="tegel kleur groen kaartknop">${Plaatjes.kaart()}<span>Wereldkaart</span><small>Waar ben je geweest?</small></button>
        <button class="tegel kleur rood boek">${Plaatjes.paspoort()}<span>Mijn paspoort</span><small>Al je stempels</small></button>
      </nav>
      ${Opslag.werktOpslaan() ? "" : `<p class="waarschuwing">Let op: op dit apparaat kan het spel nu niets bewaren.</p>`}
      <button class="ouders-knop">Voor ouders</button>`);
    op(".wissel", spelerKiezen);
    op(".reis", reisKiezen);
    op(".spellen", () => Spellen.menu());
    op(".kaartknop", () => wereldkaart());
    op(".boek", () => paspoort());
    op(".ouders-knop", ouderSlot);
  }

  /* ---------- op reis ---------- */
  function deelTegels() {
    return WERELDDELEN.map((d) => {
      const lijst = landenVan(d.id);
      const n = aantal(lijst);
      return `<button class="tegel deel" data-deel="${d.id}" style="--kleur:${d.kleur}">
        ${Plaatjes.deel(d)}${Teken.dier(d.dier)}<span>${d.naam}</span>
        <small>${n} van ${lijst.length}${n === lijst.length ? " · helemaal klaar!" : ""}</small>${meter(n, lijst.length)}</button>`;
    }).join("");
  }

  function reisKiezen() {
    scherm(`${balk("Waar vliegen we heen?")}<nav class="menu delen">${deelTegels()}</nav>`);
    op(".terug", thuis);
    op(".deel", (el) => reis(el.dataset.deel));
  }

  function reis(deelId) {
    const lijst = landenVan(deelId);
    const nieuw = lijst.filter((l) => !heeft(l.code)).slice(0, 5);
    // Alles al gehad? Dan herhalen we wat het langst geleden is.
    const groep = nieuw.length ? nieuw : lijst.slice().sort((a, b) => Opslag.dringend(b.code) - Opslag.dringend(a.code)).slice(0, 5);
    const oud = schud(lijst.filter((l) => heeft(l.code) && !groep.includes(l)))
      .sort((a, b) => Opslag.dringend(b.code) - Opslag.dringend(a.code))
      .slice(0, 2);
    ontdek(deelId, groep, oud, 0);
  }

  function ontdek(deelId, groep, oud, i) {
    const land = groep[i];
    const deel = deelVan.get(deelId);
    scherm(`${balk(`Op reis in ${deel.naam}`, `<span class="pil">${i + 1} van ${groep.length}</span>`)}
      <div class="kaartje-vak"></div>
      <div class="voet plakt">
        ${i ? `<button class="knop vorige">${ico.terug} Vorige</button>` : ""}
        <button class="knop groen verder">${i + 1 < groep.length ? "Volgend land" : "Nu de quiz!"} ${ico.verder}</button>
      </div>`);
    vulKaartje(app.querySelector(".kaartje-vak"), land);
    op(".terug", reisKiezen);
    op(".vorige", () => ontdek(deelId, groep, oud, i - 1));
    op(".verder", () => {
      Geluid.tik();
      if (i + 1 < groep.length) return ontdek(deelId, groep, oud, i + 1);
      const vragen = schud(groep.concat(oud)).map((l, k) => ({ code: l.code, soort: k % 2 ? "naam" : "vlag" }));
      const nieuweStempels = groep.filter((l) => !heeft(l.code)).map((l) => l.code);
      Spellen.ronde({
        titel: "Reisquiz",
        vragen,
        herhaalFouten: true,
        terug: reisKiezen,
        klaar(uitslag) {
          // De reis is af: alle bezochte landen krijgen een stempel
          groep.forEach((l) => Opslag.stempel(l.code));
          reisKlaar(deelId, nieuweStempels, uitslag);
        }
      });
    });
  }

  function reisKlaar(deelId, nieuweStempels, uitslag) {
    const deel = deelVan.get(deelId);
    const lijst = landenVan(deelId);
    const af = aantal(lijst) === lijst.length;
    scherm(`
      <div class="welkom">
        <div class="pipvak groot">${pip("juich")}</div>
        <h1 class="titel">${af ? `Je hebt heel ${deel.naam} bezocht!` : "Wat een mooie reis!"}</h1>
        <p class="ballon boven">${uitslag.goed} van de ${uitslag.van} vragen in één keer goed. Je kreeg ${uitslag.sterren} ${uitslag.sterren === 1 ? "ster" : "sterren"}.</p>
        ${nieuweStempels.length ? `<h2>Nieuwe stempels in je paspoort</h2>
          <div class="stempelrij">${nieuweStempels.map((c) => `<figure class="zegel gehad">${vlag(c)}<figcaption>${opCode.get(c).naam}</figcaption></figure>`).join("")}</div>` : ""}
        <div class="voet">
          <button class="knop groen nog">${ico.opnieuw} Nog een reis</button>
          <button class="knop huis">${ico.huis} Naar huis</button>
        </div>
      </div>`);
    feest();
    op(".nog", () => reis(deelId));
    op(".huis", thuis);
  }

  /* ---------- landkaartje ---------- */
  function vulKaartje(houder, land) {
    const deel = deelVan.get(land.deel);
    const n = Opslag.niveau(land.code);
    houder.innerHTML = `
      <article class="kaartje" style="--kleur:${deel.kleur}">
        <div class="kop">
          <div class="mast">${vlag(land.code, "reus wapper")}</div>
          <div class="info">
            <h2>${land.naam}</h2>
            <p>Hoofdstad: <strong>${land.hoofdstad}</strong></p>
            <p class="werelddeel">${deel.naam}</p>
            ${n === null ? "" : `<p class="niveau">${n >= 3 ? `${ico.beker} Gouden stempel` : `${ico.stempel} Stempel`} <span>${ico.ster.repeat(n)}</span></p>`}
          </div>
        </div>
        <div class="plek"></div>
        <div class="weetjes">
          <div class="weetje">${Teken.dier(land.dier)}<div><h3>Dieren</h3><p>${land.dierWeetje}</p></div></div>
          <div class="weetje eten">${Teken.eten(land.eten)}<div><h3>Smikkelen</h3><p>${land.etenWeetje}</p></div></div>
        </div>
      </article>`;
    const kaart = WereldKaart.maak(houder.querySelector(".plek"), {
      vast: true, stippen: false, vak: deel.vak, klasse: (c) => (c === land.code ? "kies" : "")
    });
    kaart.zetPins([{ code: land.code, lat: land.lat, lng: land.lng }]);
  }

  let open = null;
  function sluitKaartje() {
    open?.remove();
    open = null;
  }

  // Kaartje als venster bovenop het paspoort of de wereldkaart
  function toonLand(code, ververs) {
    sluitKaartje();
    const land = opCode.get(code);
    open = document.createElement("div");
    open.className = "venster";
    open.innerHTML = `<div class="blad" role="dialog" aria-label="${veilig(land.naam)}">
      <button class="rond sluit" aria-label="Sluiten">${ico.sluit}</button>
      <div class="inhoud"></div>
      ${heeft(code) ? "" : `<div class="voet"><button class="knop groen verdien">${ico.stempel} Verdien de stempel</button></div>`}
    </div>`;
    document.body.appendChild(open);
    vulKaartje(open.querySelector(".inhoud"), land);
    op(".sluit", sluitKaartje, open);
    open.addEventListener("click", (e) => { if (e.target === open) sluitKaartje(); });
    op(".verdien", () => {
      Spellen.ronde({
        titel: "Verdien de stempel",
        vragen: [{ code, soort: "naam" }],
        terug: ververs,
        klaar: () => { ververs(); toonLand(code, ververs); feest(); }
      });
    }, open);
  }

  /* ---------- paspoort ---------- */
  function paspoort(deelId = WERELDDELEN[0].id) {
    const deel = deelVan.get(deelId);
    const lijst = landenVan(deelId).slice().sort((a, b) => a.naam.localeCompare(b.naam, "nl"));
    const goud = LANDEN.filter((l) => Opslag.niveau(l.code) >= 3).length;
    scherm(`${balk("Mijn paspoort", `<span class="pil">${ico.stempel} ${aantal(LANDEN)}</span><span class="pil">${ico.beker} ${goud}</span>`)}
      <div class="tabs">${WERELDDELEN.map((d) => {
        const l = landenVan(d.id);
        return `<button class="pil tab ${d.id === deelId ? "actief" : ""}" data-deel="${d.id}" style="--kleur:${d.kleur}">${Teken.dier(d.dier)} ${d.naam} <small>${aantal(l)}/${l.length}</small></button>`;
      }).join("")}</div>
      <section class="bladzijde" style="--kleur:${deel.kleur}">
        <p class="zacht midden">Goud verdien je door een vlag drie keer goed te raden.</p>
        <div class="boekje">${lijst.map((l) => `
          <button class="zegel ${stempelKlasse(l.code) || "leeg"}" data-code="${l.code}">
            ${vlag(l.code)}<span>${l.naam}</span></button>`).join("")}</div>
      </section>`);
    op(".terug", thuis);
    op(".tab", (el) => paspoort(el.dataset.deel));
    op(".boekje .zegel", (el) => toonLand(el.dataset.code, () => paspoort(deelId)));
  }

  /* ---------- wereldkaart ---------- */
  function wereldkaart(vak) {
    scherm(`${balk("Wereldkaart", `<span class="pil">${ico.stempel} ${aantal(LANDEN)}</span>`)}
      <div class="tabs">
        <button class="pil tab" data-deel="">Alles</button>
        ${WERELDDELEN.map((d) => `<button class="pil tab" data-deel="${d.id}" style="--kleur:${d.kleur}">${Teken.dier(d.dier)} ${d.naam}</button>`).join("")}
      </div>
      <div class="kaartvlak">
        <div class="zoomknoppen"><button class="rond in" aria-label="Inzoomen">${ico.plus}</button><button class="rond uit" aria-label="Uitzoomen">${ico.min}</button></div>
      </div>
      <p class="legenda">Tik op een land! <span class="blok licht"></span> nog niet <span class="blok fel"></span> stempel <span class="blok goud"></span> goud</p>`, "vol");
    let huidig = vak || deelVan.get("europa").vak;
    const kaart = WereldKaart.maak(app.querySelector(".kaartvlak"), {
      klasse: stempelKlasse,
      vak: huidig,
      opTik: (code) => { Geluid.tik(); toonLand(code, () => wereldkaart(huidig)); }
    });
    op(".terug", thuis);
    op(".tab", (el) => {
      huidig = deelVan.get(el.dataset.deel)?.vak || [-169, -57, 190, 83];
      kaart.naar(huidig);
    });
    op(".in", () => kaart.zoom(1.6));
    op(".uit", () => kaart.zoom(1 / 1.6));
  }

  /* ---------- ouders ---------- */
  function ouderSlot() {
    const a = 6 + Math.floor(Math.random() * 4);
    const b = 6 + Math.floor(Math.random() * 4);
    scherm(`${balk("Voor ouders")}
      <form class="paneel">
        <label for="som">Even controleren: hoeveel is ${a} × ${b}?</label>
        <input id="som" inputmode="numeric" autocomplete="off">
        <button class="knop groen">Verder</button>
      </form>`);
    op(".terug", thuis);
    app.querySelector("form").addEventListener("submit", (e) => {
      e.preventDefault();
      if (Number(app.querySelector("#som").value) === a * b) ouders();
      else ouderSlot();
    });
  }

  function ouders(melding = "") {
    const inst = Opslag.instellingen();
    const s = Opslag.speler();
    scherm(`${balk("Voor ouders")}
      <div class="paneel">
        ${melding ? `<p class="melding">${melding}</p>` : ""}
        <h2>Instellingen</h2>
        <button class="knop schakel" data-naam="geluid">Geluidjes: ${inst.geluid ? "aan" : "uit"}</button>
        <button class="knop schakel" data-naam="vanzelfVerder">Na een goed antwoord vanzelf verder na 1 seconde: ${inst.vanzelfVerder ? "aan" : "uit"}</button>
        <p class="zacht">Hoor je niets op de iPad? Zet dan de stille modus uit.</p>

        <h2>Op het beginscherm zetten</h2>
        <p>Open het spel in Safari, tik op het deelknopje en kies <strong>Zet op beginscherm</strong>.
        Zo voelt het als een echte app en wist Safari de stempels niet na een tijdje niet spelen.
        Het icoon op het beginscherm heeft een eigen opslag: zet het er dus op vóór het eerste spel.</p>

        <h2>Reservekopie</h2>
        <p>De stempels staan alleen op dit apparaat. Kopieer de code en bewaar hem bijvoorbeeld in Notities.</p>
        <textarea id="code" rows="4" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Reservecode"></textarea>
        <div class="voet">
          <button class="knop maak">Toon en kopieer code</button>
          <button class="knop terugzet">Zet code terug</button>
        </div>

        <h2>Speler wissen</h2>
        <button class="knop rood wis">Wis ${veilig(s.naam)} en alle stempels</button>
      </div>`);
    op(".terug", thuis);
    op(".schakel", (el) => { Opslag.zetInstelling(el.dataset.naam, !inst[el.dataset.naam]); ouders(); });
    const veld = app.querySelector("#code");
    op(".maak", (el) => {
      veld.value = Opslag.exporteer();
      veld.select();
      navigator.clipboard?.writeText(veld.value).then(() => { el.textContent = "Gekopieerd!"; }, () => {});
    });
    op(".terugzet", () => {
      const n = Opslag.importeer(veld.value);
      ouders(n ? `Gelukt: ${n} speler(s) teruggezet.` : "Dat is geen geldige code.");
    });
    op(".wis", (el) => {
      if (!el.dataset.zeker) {
        el.dataset.zeker = "1";
        el.textContent = "Zeker weten? Tik nog een keer om te wissen";
        return;
      }
      Opslag.verwijderSpeler(s.id);
      spelerKiezen();
    });
  }

  window.App = {
    opCode, deelVan, app, veilig, vlag, schud, landenVan, heeft, scherm, op, balk, meter,
    straks, feest, thuis, deelTegels,
    start() {
      Plaatjes.landschap();
      if (Opslag.speler()) thuis();
      else spelerKiezen();
      if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
        navigator.serviceWorker.register("sw.js").catch(() => {});
      }
    }
  };
})();

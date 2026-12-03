/* Schermen: speler kiezen, thuis, op reis, paspoort, wereldkaart, ouders. */
(function () {
  const { LANDEN, WERELDDELEN } = window.VLAG_DATA;
  const { pip, ico } = window.Plaatjes;
  const opCode = new Map(LANDEN.map((l) => [l.code, l]));
  const deelVan = new Map(WERELDDELEN.map((d) => [d.id, d]));
  const app = document.getElementById("app");

  const RANGEN = [0, 10, 25, 50, 100, 150, 195].map((n, i) => [n, T("rangen")[i]]);
  // In de app (Capacitor) en niet in de browser
  const IN_APP = !!window.Capacitor?.isNativePlatform?.();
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

  // Opnieuw laden (bijv. na taal wisselen). Een nieuwe navigatie in plaats van location.reload():
  // na een reload vergeet de iOS-app de veilige rand bovenin (de klok staat dan over de balk).
  const herlaad = () => location.replace(location.pathname);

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
      <button class="rond terug" aria-label="${T("terug")}">${ico.terug}</button>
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
        <h1 class="titel">${T("titel")}</h1>
        <p class="ballon boven">${T("welkom")}</p>
        ${spelers.length ? `<div class="spelers">${spelers.map((s) => `
          <button class="tegel speler" data-id="${s.id}">${Teken.dier(s.dier)}<span>${veilig(s.naam)}</span></button>`).join("")}</div>
          <h2>${T("nieuweReiziger")}</h2>` : ""}
        <form class="nieuw">
          <input id="naam" maxlength="20" placeholder="${T("typNaam")}" autocomplete="off" autocorrect="off" aria-label="${T("jeNaam")}">
          <p>${T("kiesMaatje")}</p>
          <div class="dieren">${AVATARS.map((d, i) => `<button type="button" class="avatar ${i ? "" : "gekozen"}" data-dier="${d}" aria-label="${d}">${Teken.dier(d)}</button>`).join("")}</div>
          <button class="knop groen">${T("opReisKnop")} ${ico.verder}</button>
        </form>
      </div>
      <puzzel-banner vorm="balk" lang="${T.taal}"></puzzel-banner>`, "met-balk");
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
        <h1 class="titel">${T("titel")}</h1>
        <div class="rechts"><span class="pil">${ico.ster} ${s.sterren}</span></div>
      </header>
      <section class="held">
        <div class="pipvak">${pip("blij")}</div>
        <p class="ballon">${T("hoi", veilig(s.naam))}</p>
      </section>
      <section class="voortgang paneel-licht">
        ${Plaatjes.medaille(trap)}
        <div>
          <p>${T("stempelsTeller", nu[1], n, LANDEN.length)}</p>
          ${meter(n, LANDEN.length)}
          <p class="zacht">${volgende ? T("nogTot", volgende[0] - n, volgende[1]) : T("helewereld")}</p>
        </div>
      </section>
      <nav class="menu thuis">
        <button class="tegel kleur paars spellen">${Plaatjes.spellen()}<span>${T("spelletjes")}</span><small>${T("spelletjesUitleg")}</small></button>
        <button class="tegel kleur groen kaartknop">${Plaatjes.kaart()}<span>${T("wereldkaart")}</span><small>${T("wereldkaartUitleg")}</small></button>
        <button class="tegel kleur rood boek">${Plaatjes.paspoort()}<span>${T("paspoort")}</span><small>${T("paspoortUitleg")}</small></button>
        <button class="tegel kleur blauw reis">${Plaatjes.reis()}<span>${T("opReis")}</span><small>${T("opReisUitleg")}</small></button>
      </nav>
      ${Opslag.werktOpslaan() ? "" : `<p class="waarschuwing">${T("geenOpslag")}</p>`}
      <puzzel-banner vorm="balk" lang="${T.taal}"><button class="ouders-knop">${T("voorOuders")}</button></puzzel-banner>`, "met-balk");
    op(".wissel", spelerKiezen);
    op(".reis", reisKiezen);
    op(".spellen", () => Spellen.menu());
    op(".kaartknop", () => wereldkaart());
    op(".boek", () => paspoort());
    op(".ouders-knop", ouderSlot);
  }

  /* ---------- op reis ---------- */
  // De werelddelen als tegels; telt standaard de stempels, of wat `telt` zegt (bijv. hoofdsteden)
  function deelTegels(telt = (code) => heeft(code)) {
    return WERELDDELEN.map((d) => {
      const lijst = landenVan(d.id);
      const n = lijst.filter((l) => telt(l.code)).length;
      return `<button class="tegel deel" data-deel="${d.id}" style="--kleur:${d.kleur}">
        ${Plaatjes.deel(d)}${Teken.dier(d.dier)}<span>${d.naam}</span>
        <small>${T("van", n, lijst.length)}${n === lijst.length ? T("klaarDeel") : ""}</small>${meter(n, lijst.length)}</button>`;
    }).join("");
  }

  function reisKiezen() {
    scherm(`${balk(T("waarHeen"))}<nav class="menu delen">${deelTegels()}</nav>`);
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
    scherm(`${balk(T("opReisIn", deel.naam), `<span class="pil">${T("van", i + 1, groep.length)}</span>`)}
      <div class="kaartje-vak"></div>
      <div class="voet plakt">
        ${i ? `<button class="knop vorige">${ico.terug} ${T("vorige")}</button>` : ""}
        <button class="knop groen verder">${i + 1 < groep.length ? T("volgendLand") : T("nuQuiz")} ${ico.verder}</button>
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
        titel: T("reisquiz"),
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
        <h1 class="titel">${af ? T("heelBezocht", deel.naam) : T("mooieReis")}</h1>
        <p class="ballon boven">${T("reisUitslag", uitslag.goed, uitslag.van, uitslag.sterren)}</p>
        ${nieuweStempels.length ? `<h2>${T("nieuweStempels")}</h2>
          <div class="stempelrij">${nieuweStempels.map((c) => `<figure class="zegel gehad">${vlag(c)}<figcaption>${opCode.get(c).naam}</figcaption></figure>`).join("")}</div>` : ""}
        <div class="voet">
          <button class="knop groen nog">${ico.opnieuw} ${T("nogReis")}</button>
          <button class="knop huis">${ico.huis} ${T("naarHuis")}</button>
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
            <p>${T("hoofdstad")} <strong>${land.hoofdstad}</strong></p>
            <p class="werelddeel">${deel.naam}</p>
            ${n === null ? "" : `<p class="niveau">${n >= 3 ? `${ico.beker} ${T("goudenStempel")}` : `${ico.stempel} ${T("stempel")}`} <span>${ico.ster.repeat(n)}</span></p>`}
          </div>
        </div>
        <div class="plek"></div>
        <div class="weetjes">
          <div class="weetje">${Teken.dier(land.dier)}<div><h3>${T("dieren")}</h3><p>${land.dierWeetje}</p></div></div>
          <div class="weetje eten">${Teken.eten(land.eten)}<div><h3>${T("eten")}</h3><p>${land.etenWeetje}</p></div></div>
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
      <button class="rond sluit" aria-label="${T("sluiten")}">${ico.sluit}</button>
      <div class="inhoud"></div>
      ${heeft(code) ? "" : `<div class="voet"><button class="knop groen verdien">${ico.stempel} ${T("verdien")}</button></div>`}
    </div>`;
    document.body.appendChild(open);
    vulKaartje(open.querySelector(".inhoud"), land);
    op(".sluit", sluitKaartje, open);
    open.addEventListener("click", (e) => { if (e.target === open) sluitKaartje(); });
    op(".verdien", () => {
      Spellen.ronde({
        titel: T("verdien"),
        vragen: [{ code, soort: "naam" }],
        terug: ververs,
        klaar: () => { ververs(); toonLand(code, ververs); feest(); }
      });
    }, open);
  }

  /* ---------- paspoort ---------- */
  function paspoort(deelId = WERELDDELEN[0].id) {
    const deel = deelVan.get(deelId);
    const lijst = landenVan(deelId).slice().sort((a, b) => a.naam.localeCompare(b.naam, T.taal));
    const goud = LANDEN.filter((l) => Opslag.niveau(l.code) >= 3).length;
    scherm(`${balk(T("paspoort"), `<span class="pil">${ico.stempel} ${aantal(LANDEN)}</span><span class="pil">${ico.beker} ${goud}</span>`)}
      <div class="tabs">${WERELDDELEN.map((d) => {
        const l = landenVan(d.id);
        return `<button class="pil tab ${d.id === deelId ? "actief" : ""}" data-deel="${d.id}" style="--kleur:${d.kleur}">${Teken.dier(d.dier)} ${d.naam} <small>${aantal(l)}/${l.length}</small></button>`;
      }).join("")}</div>
      <section class="bladzijde" style="--kleur:${deel.kleur}">
        <p class="zacht midden">${T("goudUitleg")}</p>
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
    scherm(`${balk(T("wereldkaart"), `<span class="pil">${ico.stempel} ${aantal(LANDEN)}</span>`)}
      <div class="tabs">
        <button class="pil tab" data-deel="">${T("alles")}</button>
        ${WERELDDELEN.map((d) => `<button class="pil tab" data-deel="${d.id}" style="--kleur:${d.kleur}">${Teken.dier(d.dier)} ${d.naam}</button>`).join("")}
      </div>
      <div class="kaartvlak">
        <div class="zoomknoppen"><button class="rond in" aria-label="${T("inzoomen")}">${ico.plus}</button><button class="rond uit" aria-label="${T("uitzoomen")}">${ico.min}</button></div>
      </div>
      <p class="legenda">${T("legenda")}</p>`, "vol");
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
    scherm(`${balk(T("voorOuders"))}
      <form class="paneel">
        <label for="som">${T("controle", a, b)}</label>
        <input id="som" inputmode="numeric" autocomplete="off">
        <button class="knop groen">${T("verder")}</button>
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
    const aanUit = (aan) => T(aan ? "aan" : "uit");
    scherm(`${balk(T("voorOuders"))}
      <div class="paneel">
        ${melding ? `<p class="melding">${melding}</p>` : ""}
        <h2>${T("instellingen")}</h2>
        <button class="knop schakel" data-naam="geluid">${T("geluid", aanUit(inst.geluid))}</button>
        <button class="knop schakel" data-naam="vanzelfVerder">${T("vanzelf", aanUit(inst.vanzelfVerder))}</button>
        <p class="zacht">${T("stil")}</p>

        <h2>${T("taal")}</h2>
        <div class="voet links">
          <button class="knop taalknop ${T.taal === "nl" ? "groen" : ""}" data-taal="nl">Nederlands</button>
          <button class="knop taalknop ${T.taal === "en" ? "groen" : ""}" data-taal="en">English</button>
        </div>
        <p class="zacht">${T("taalUitleg")}</p>

        ${IN_APP ? "" : `<h2>${T("beginscherm")}</h2>
        <p>${T("beginschermUitleg")}</p>`}

        <h2>${T("reserve")}</h2>
        <p>${T("reserveUitleg")}</p>
        <textarea id="code" rows="4" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="${T("reserveCode")}"></textarea>
        <div class="voet">
          <button class="knop maak">${T("toonCode")}</button>
          <button class="knop terugzet">${T("zetTerug")}</button>
        </div>

        ${s ? `<h2>${T("wisKop")}</h2>
        <button class="knop rood wis">${T("wis", veilig(s.naam))}</button>` : ""}

        <h2>${T("over")}</h2>
        <p>${T("overUitleg")}</p>
        <p class="zacht">${T("bronnen")}</p>
      </div>`);
    op(".terug", thuis);
    op(".taalknop", (el) => {
      if (el.dataset.taal === T.taal) return;
      T.zet(el.dataset.taal);
      herlaad();
    });
    op(".schakel", (el) => { Opslag.zetInstelling(el.dataset.naam, !inst[el.dataset.naam]); ouders(); });
    const veld = app.querySelector("#code");
    op(".maak", (el) => {
      veld.value = Opslag.exporteer();
      veld.select();
      navigator.clipboard?.writeText(veld.value).then(() => { el.textContent = T("gekopieerd"); }, () => {});
    });
    op(".terugzet", () => {
      const n = Opslag.importeer(veld.value);
      ouders(n ? T("teruggezet", n) : T("geenCode"));
    });
    op(".wis", (el) => {
      if (!el.dataset.zeker) {
        el.dataset.zeker = "1";
        el.textContent = T("zeker");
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
      // Na herladen (taal wisselen, opslag terugzetten) bovenaan beginnen
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      Plaatjes.landschap();
      const draai = document.createElement("div");
      draai.className = "draai";
      draai.innerHTML = `<div class="pipvak">${pip("blij")}</div><p class="ballon boven">${T("draai")}</p>`;
      document.body.appendChild(draai);
      if (Opslag.speler()) thuis();
      else spelerKiezen();
      window.Bewaar?.herstel(); // alleen in de app
      if (!IN_APP && "serviceWorker" in navigator && location.protocol.startsWith("http")) {

        navigator.serviceWorker.register("sw.js").catch(() => {});
      }
    }
  };
})();

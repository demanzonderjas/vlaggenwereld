/* Bewaart spelers en hun stempels in de browser (localStorage).
   Een land in speler.landen = stempel verdiend. n = 0..3, bij 3 is de stempel goud.
   m = hoe vaak dit land fout ging.
   speler.hoofdsteden houdt hetzelfde bij voor de hoofdsteden (soort "hs"), los van de vlaggen. */
(function () {
  const SLEUTEL = "vlaggenspel-v1";
  const DAG = 864e5;
  const WACHT = [0, 1, 3, 10]; // dagen voor een land weer aan de beurt is
  const codes = new Set(window.VLAG_DATA.LANDEN.map((l) => l.code));

  // Maakt van willekeurige invoer (ook een reservekopie) veilige gegevens.
  function schoon(ruw) {
    const uit = { actief: null, spelers: [], instellingen: { geluid: true, vanzelfVerder: false } };
    if (!ruw || typeof ruw !== "object") return uit;
    for (const s of Array.isArray(ruw.spelers) ? ruw.spelers : []) {
      if (!s || typeof s.naam !== "string") continue;
      const lijst = (ruw) => {
        const uit = {};
        for (const [code, v] of Object.entries(ruw || {})) {
          if (codes.has(code) && v) uit[code] = { n: Math.min(3, Math.max(0, v.n | 0)), t: Number(v.t) || 0, m: Math.max(0, v.m | 0) };
        }
        return uit;
      };
      uit.spelers.push({
        id: String(s.id || Date.now()).replace(/[^\w-]/g, ""),
        naam: s.naam.slice(0, 20),
        dier: /^[a-z]{1,16}$/.test(s.dier) ? s.dier : "vos",
        sterren: Math.max(0, s.sterren | 0),
        landen: lijst(s.landen),
        hoofdsteden: lijst(s.hoofdsteden)
      });
    }
    uit.actief = uit.spelers.some((s) => s.id === ruw.actief) ? ruw.actief : null;
    uit.instellingen.geluid = ruw.instellingen?.geluid !== false;
    uit.instellingen.vanzelfVerder = ruw.instellingen?.vanzelfVerder === true;
    return uit;
  }

  let data;
  try {
    data = schoon(JSON.parse(localStorage.getItem(SLEUTEL)));
  } catch {
    data = schoon(null);
  }
  let lukt = true;

  function bewaar() {
    try {
      const tekst = JSON.stringify(data);
      localStorage.setItem(SLEUTEL, tekst);
      window.Bewaar?.schrijf(SLEUTEL, tekst); // in de app ook in de eigen opslag
      lukt = true;
    } catch {
      lukt = false;
    }
  }

  const speler = () => data.spelers.find((s) => s.id === data.actief) || null;
  // De vlaggen (stempels) of de hoofdsteden van een speler
  const van = (s, soort) => (soort === "hs" ? s?.hoofdsteden : s?.landen);

  window.Opslag = {
    speler,
    spelers: () => data.spelers,
    instellingen: () => data.instellingen,
    werktOpslaan: () => lukt,
    zetInstelling(naam, waarde) {
      data.instellingen[naam] = waarde;
      bewaar();
    },
    maakSpeler(naam, dier) {
      const s = { id: "s" + Date.now().toString(36), naam: naam.slice(0, 20), dier, sterren: 0, landen: {}, hoofdsteden: {} };
      data.spelers.push(s);
      data.actief = s.id;
      bewaar();
      navigator.storage?.persist?.().catch(() => {});
      return s;
    },
    kiesSpeler(id) {
      data.actief = id;
      bewaar();
    },
    verwijderSpeler(id) {
      data.spelers = data.spelers.filter((s) => s.id !== id);
      if (data.actief === id) data.actief = null;
      bewaar();
    },
    // null = nog geen stempel (of: deze hoofdstad nog nooit gehad)
    niveau: (code, soort) => van(speler(), soort)?.[code]?.n ?? null,
    stempel(code) {
      const s = speler();
      if (s.landen[code]) return false;
      s.landen[code] = { n: 0, t: Date.now() };
      bewaar();
      return true;
    },
    antwoord(code, goed, soort) {
      const s = speler();
      const lijst = van(s, soort);
      const land = lijst[code];
      if (goed) {
        lijst[code] = { n: Math.min(3, (land?.n || 0) + 1), t: Date.now(), m: land?.m || 0 };
        s.sterren += 1;
      } else if (land) {
        land.n = Math.max(0, land.n - 1);
        land.t = 0; // meteen weer aan de beurt
        land.m = (land.m || 0) + 1;
      } else {
        // Ook een nieuw land dat fout ging onthouden we, zodat het snel terugkomt
        lijst[code] = { n: 0, t: 0, m: 1 };
      }
      bewaar();
    },
    // Een keer fout gegaan en nog niet twee keer goed geraden sindsdien
    lastig(code, soort) {
      const land = van(speler(), soort)?.[code];
      return !!land && land.m > 0 && land.n < 2;
    },
    // Hoe hoger, hoe dringender om te herhalen
    dringend(code, soort) {
      const land = van(speler(), soort)?.[code];
      if (!land) return 0;
      return (Date.now() - land.t) / DAG - WACHT[land.n] + (3 - land.n);
    },
    exporteer: () => JSON.stringify(data),
    // Voegt een reservekopie samen met wat er al is: er gaat niets verloren.
    importeer(tekst) {
      let nieuw;
      try {
        nieuw = schoon(JSON.parse(tekst));
      } catch {
        return 0;
      }
      for (const s of nieuw.spelers) {
        const oud = data.spelers.find((o) => o.id === s.id);
        if (!oud) {
          data.spelers.push(s);
          continue;
        }
        oud.sterren = Math.max(oud.sterren, s.sterren);
        for (const soort of ["landen", "hoofdsteden"]) {
          for (const [code, v] of Object.entries(s[soort])) {
            if (!oud[soort][code] || oud[soort][code].n < v.n) oud[soort][code] = v;
          }
        }
      }
      bewaar();
      return nieuw.spelers.length;
    }
  };
})();

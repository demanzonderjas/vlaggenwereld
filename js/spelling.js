/* Vergevingsgezinde spellingscheck voor "Typ het land".
   Hoofdletters, puntjes (ë), spaties, streepjes, dubbele letters en klanken die
   kinderen vaak door elkaar halen (ij/ei/y, au/ou, v/f, z/s, c/k, ch/g, d/t) tellen niet.
   Daarna mogen er nog een paar letters fout zijn, zolang het antwoord niet
   dichter bij een ander land ligt. */
(function () {
  const { LANDEN } = window.VLAG_DATA;

  // Andere namen die een kind ook mag gebruiken (in de andere talen: "ook" in js/data/countries-<taal>.js)
  const OOK_NL = {
    nl: ["Holland"],
    gb: ["Engeland", "Groot-Brittannië", "Brittannië", "UK"],
    us: ["Amerika", "VS", "USA", "Verenigde Staten van Amerika"],
    ae: ["Emiraten", "VAE"],
    cz: ["Tsjechische Republiek"],
    by: ["Wit-Rusland"],
    mm: ["Birma", "Burma"],
    sz: ["Swaziland"],
    mk: ["Macedonië"],
    cd: ["Congo", "Democratische Republiek Congo", "DR Congo"],
    cg: ["Congo", "Republiek Congo"],
    ci: ["Côte d'Ivoire"],
    kr: ["Korea"],
    kp: ["Korea"],
    tl: ["Timor", "Timor-Leste"],
    va: ["Vaticaan"],
    cv: ["Kaapverdische Eilanden"],
    ba: ["Bosnië"],
    tt: ["Trinidad"],
    ag: ["Antigua"],
    kn: ["Sint Kitts"],
    vc: ["Sint Vincent"],
    lc: ["Sint Lucia"],
    pg: ["Papoea", "Papua-Nieuw-Guinea"],
    cf: ["Centraal-Afrika"],
    nr: ["Nauru"]
  };
  const ook = () => window.T?.ook || OOK_NL;

  // Maakt van een naam een "klankvorm"
  function klank(tekst) {
    let s = String(tekst).toLowerCase().replace(/ß/g, "ss").replace(/œ/g, "oe").replace(/æ/g, "ae").normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z]/g, "");
    s = s
      .replace(/ij|ei|y/g, "i")
      .replace(/ie/g, "i")
      .replace(/oe/g, "u")
      .replace(/au/g, "ou")
      .replace(/ph/g, "f")
      .replace(/ch|sj/g, "g")
      .replace(/[cq]/g, "k")
      .replace(/x/g, "ks")
      .replace(/z/g, "s")
      .replace(/v/g, "f")
      .replace(/dt$|d$/, "t")
      .replace(/(.)\1+/g, "$1");
    return s;
  }

  // Aantal tikfouten tussen twee woorden (omgedraaide letters tellen als één)
  function afstand(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const kost = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + kost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
    return d[a.length][b.length];
  }

  const ruimte = (lengte) => (lengte <= 4 ? 1 : lengte <= 8 ? 2 : 3);

  // Andere namen voor hoofdsteden. De naam in elke taal van het spel telt (en hun "hsOok"),
  // en "Mexico-Stad" / "Mexico City" / "Ciudad de México" mag ook gewoon "Mexico" zijn.
  const HS_OOK = {
    ua: ["Kiev", "Kiëv"], in: ["Delhi"], us: ["Washington"], lk: ["Kotte"], mm: ["Naypyitaw"],
    kz: ["Nur-Sultan"], va: ["Vaticaan", "Vatican"], kw: ["Koeweit", "Kuwait"]
  };
  const TALEN = Object.values(window.VLAG_TALEN || {});
  const hoofdstadNamen = (l) => {
    const namen = [l.hoofdstad, l.hoofdstadNl, ...TALEN.map((d) => d.landen[l.code]?.[1]),
      ...(HS_OOK[l.code] || []), ...TALEN.flatMap((d) => d.hsOok?.[l.code] || [])].filter(Boolean);
    for (const n of [...namen]) {
      const kort = n.replace(/[-\s](stad|city|stadt)$/i, "").replace(/^(ciudad|città|cidade) (de|del|di) /i, "");
      if (kort !== n) namen.push(kort);
    }
    return namen;
  };

  // Een vergelijker voor een rij namen per land: de landen zelf, of hun hoofdsteden
  function maak(namenVan, hoofdnaam) {
    // Per taal één keer opbouwen (de namen veranderen als je van taal wisselt)
    const lijsten = {};
    const vormenNu = () => (lijsten[window.T?.taal || "nl"] ||= new Map(LANDEN.map((l) => [l.code, namenVan(l).map(klank).filter(Boolean)])));

    // Uitkomst: { goed, precies, ander } — ander = het land dat ze bedoelde, als het een ander land is
    return function vergelijk(invoer, code) {
      const vormen = vormenNu();
      const typ = klank(invoer);
      const naam = hoofdnaam(LANDEN.find((l) => l.code === code));
      const precies = invoer.trim().toLowerCase() === naam.toLowerCase();
      if (!typ) return { goed: false, precies: false, ander: null };

      const eigen = vormen.get(code);
      const bijDoel = Math.min(...eigen.map((v) => afstand(typ, v)));
      let bijAnder = Infinity;
      let ander = null;
      for (const [c, lijst] of vormen) {
        if (c === code) continue;
        const d = Math.min(...lijst.map((v) => afstand(typ, v)));
        if (d < bijAnder) { bijAnder = d; ander = c; }
      }

      const passend = eigen.reduce((a, b) => (afstand(typ, a) <= afstand(typ, b) ? a : b));
      if (bijDoel <= ruimte(passend.length) && bijDoel <= bijAnder) return { goed: true, precies, ander: null };

      // Het begin van een lange naam is genoeg als niets anders zo begint ("Bosnië", "Papoea")
      const begin = (v) => typ.length >= 5 && v.startsWith(typ);
      const anderBegin = [...vormen].some(([c, lijst]) => c !== code && lijst.some(begin));
      if (eigen.some(begin) && !anderBegin) return { goed: true, precies, ander: null };

      return { goed: false, precies: false, ander: bijAnder === 0 ? ander : null };
    };
  }

  const vergelijk = maak((l) => [l.naam, ...(ook()[l.code] || [])], (l) => l.naam);
  const vergelijkHoofdstad = maak(hoofdstadNamen, (l) => l.hoofdstad);

  window.Spelling = { vergelijk, vergelijkHoofdstad, klank, afstand };
})();

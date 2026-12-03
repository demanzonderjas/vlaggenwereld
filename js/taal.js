/* Taal: Nederlands of Engels.
   Volgt de taal van het apparaat; wie al speelde houdt Nederlands. Ouders kunnen wisselen
   (de pagina laadt dan opnieuw, zodat alles in de nieuwe taal klaarstaat). */
(function () {
  const SLEUTEL = "vlaggenspel-taal";
  const lees = (k) => { try { return localStorage.getItem(k); } catch { return null; } };

  function kies() {
    const bewaard = lees(SLEUTEL);
    if (bewaard === "nl" || bewaard === "en") return bewaard;
    if (lees("vlaggenspel-v1")) return "nl"; // speelde al voor er Engels was
    const voorkeur = (navigator.languages && navigator.languages[0]) || navigator.language || "";
    return /^nl\b/i.test(voorkeur) ? "nl" : "en";
  }

  const EN = window.VLAG_EN;
  let taal = EN ? kies() : "nl";
  // De keuze meteen bewaren: anders zou een teruggezette speler (in de app) de taal laten omslaan
  if (EN && lees(SLEUTEL) === null) {
    try { localStorage.setItem(SLEUTEL, taal); } catch { /* niets aan te doen */ }
  }

  // De landen in de gekozen taal. De Nederlandse teksten blijven bewaard, zodat je kunt terugwisselen
  // zonder de pagina te herladen (na herladen vergeet de iOS-app de veilige rand bovenin).
  const { LANDEN, WERELDDELEN } = window.VLAG_DATA;
  for (const land of LANDEN) {
    land.nl = [land.naam, land.hoofdstad, land.dierWeetje, land.etenWeetje];
    land.hoofdstadNl = land.hoofdstad; // telt in het typspel ook
  }
  for (const deel of WERELDDELEN) deel.naamNl = deel.naam;
  function landenIn(t) {
    for (const land of LANDEN) {
      const rij = t === "en" && EN?.landen[land.code];
      [land.naam, land.hoofdstad, land.dierWeetje, land.etenWeetje] = rij || land.nl;
    }
    for (const deel of WERELDDELEN) deel.naam = (t === "en" && EN?.delen[deel.id]) || deel.naamNl;
  }

  const meer = (n, een, veel) => `${n} ${n === 1 ? een : veel}`;

  const TEKST = {
    nl: {
      titel: "Vlaggenwereld",
      rangen: ["Beginnende ontdekker", "Speurneus", "Reiziger", "Avonturier", "Wereldreiziger", "Kapitein", "Vlaggenmeester"],
      terug: "Terug",
      sluiten: "Sluiten",
      verder: "Verder",
      vanzelfVerder: "Vanzelf verder",
      vanDe: (a, b) => `${a} van de ${b}`,
      van: (a, b) => `${a} van ${b}`,
      // speler kiezen
      welkom: "Hoi! Ik ben Pip. Wie gaat er met mij op reis?",
      nieuweReiziger: "Of een nieuwe reiziger:",
      typNaam: "Typ hier je naam",
      jeNaam: "Je naam",
      kiesMaatje: "Kies jouw reismaatje:",
      opReisKnop: "Op reis!",
      draai: "Draai je telefoon rechtop, dan past alles!",
      // thuis
      hoi: (naam) => `Hoi <strong>${naam}</strong>! Waar vliegen we vandaag naartoe?`,
      stempelsTeller: (rang, n, van) => `<strong>${rang}</strong> · <strong>${n}</strong> van de ${van} stempels`,
      nogTot: (n, rang) => `Nog ${n} tot ${rang}!`,
      helewereld: "Je kent de hele wereld!",
      opReis: "Op reis", opReisUitleg: "Ontdek nieuwe landen",
      spelletjes: "Spelletjes", spelletjesUitleg: "Vlaggen en hoofdsteden",
      wereldkaart: "Wereldkaart", wereldkaartUitleg: "Waar ben je geweest?",
      paspoort: "Mijn paspoort", paspoortUitleg: "Al je stempels",
      geenOpslag: "Let op: op dit apparaat kan het spel nu niets bewaren.",
      // op reis
      klaarDeel: " · helemaal klaar!",
      waarHeen: "Waar vliegen we heen?",
      opReisIn: (deel) => `Op reis in ${deel}`,
      vorige: "Vorige",
      volgendLand: "Volgend land",
      nuQuiz: "Nu de quiz!",
      reisquiz: "Reisquiz",
      heelBezocht: (deel) => `Je hebt heel ${deel} bezocht!`,
      mooieReis: "Wat een mooie reis!",
      reisUitslag: (g, v, s) => `${g} van de ${v} vragen in één keer goed. Je kreeg ${meer(s, "ster", "sterren")}.`,
      nieuweStempels: "Nieuwe stempels in je paspoort",
      nogReis: "Nog een reis",
      naarHuis: "Naar huis",
      // landkaartje
      hoofdstad: "Hoofdstad:",
      goudenStempel: "Gouden stempel",
      stempel: "Stempel",
      dieren: "Dieren",
      eten: "Smikkelen",
      verdien: "Verdien de stempel",
      // paspoort en kaart
      goudUitleg: "Goud verdien je door een vlag drie keer goed te raden.",
      alles: "Alles",
      inzoomen: "Inzoomen",
      uitzoomen: "Uitzoomen",
      legenda: `Tik op een land! <span class="blok licht"></span> nog niet <span class="blok fel"></span> stempel <span class="blok goud"></span> goud`,
      taal: "Taal",
      // spelletjes
      spellen: {
        vlag: ["Zoek de vlag", "Welke vlag hoort bij het land?"],
        naam: ["Welk land?", "Van wie is deze vlag?"],
        kaart: ["Waar ligt het?", "Tik de goede plek op de kaart"],
        letters: ["Letterpuzzel", "Spel de naam van het land"],
        typen: ["Typ het land", "Ken je deze vlag? Schrijf het op!"],
        memory: ["Memory", "Zoek vlag en naam bij elkaar"]
      },
      juich: ["Goed zo!", "Super!", "Knap hoor!", "Wauw!", "Helemaal goed!", "Toppie!"],
      ditIs: (naam) => `Dit is ${naam}.`,
      welkeVlag: (naam) => `Welke vlag is van <em>${naam}</em>?`,
      vlag: "Vlag",
      vanWelkLand: "Van welk land is deze vlag?",
      vlagVan: (naam) => `Dat is de vlag van ${naam}. Probeer nog eens!`,
      bijna: "Bijna! Probeer nog eens.",
      waarLigt: (naam) => `Waar ligt <em>${naam}</em>?`,
      daarLigt: (naam) => `Daar ligt ${naam}. Probeer nog eens!`,
      hoeHeet: "Hoe heet dit land?",
      helpMij: "Help mij",
      welkLand: "Welk land is dit?",
      naamLand: "Naam van het land",
      typLand: "Typ hier het land",
      klaarKnop: "Klaar",
      weetNiet: "Ik weet het niet",
      beginMet: (s) => `Het begint met: ${s}…`,
      zoSchrijf: (naam) => `Zo schrijf je het: <strong>${naam}</strong>`,
      ookGoed: (twee, naam) => `Ook goed! ${twee} heeft bijna dezelfde vlag. Deze is van <strong>${naam}</strong>.`,
      anderLand: (naam) => `${naam} is een ander land. Probeer nog eens!`,
      nietGoed: "Nog niet goed. Probeer nog eens!",
      beurten: (n) => meer(n, "beurt", "beurten"),
      dichteKaart: "Dichte kaart",
      memoryUitleg: "Zoek steeds de vlag en de naam die bij elkaar horen.",
      alleParen: (n) => `Alle paren gevonden in ${meer(n, "beurt", "beurten")}!`,
      mijnStempels: "Mijn stempels",
      landen: (n) => meer(n, "land", "landen"),
      eerstStempels: "Verdien eerst een paar stempels",
      lastig: "Lastige vlaggen",
      omTeOefenen: (n) => `${n} om te oefenen`,
      geenLastig: "Nog geen lastige vlaggen",
      rondeUitslag: (g, v, s) => `${g} van de ${v} in één keer goed. ${meer(s, "ster", "sterren")} erbij!`,
      klaar: "Klaar!",
      nogKeer: "Nog een keer",
      anderSpel: "Ander spel",
      // de hele wereld en de hoofdsteden
      heleWereld: "Hele wereld",
      watOefenen: "Wat wil je oefenen?",
      modusVlag: "Vlaggen",
      modusHs: "Hoofdsteden",
      spellenHs: {
        vlag: ["Zoek de hoofdstad", "Wat is de hoofdstad van het land?"],
        naam: ["Welk land?", "Van welk land is deze hoofdstad?"],
        kaart: ["Waar ligt het?", "Tik het land van de hoofdstad aan"],
        letters: ["Letterpuzzel", "Spel de naam van de hoofdstad"],
        typen: ["Typ de hoofdstad", "Weet je de hoofdstad? Schrijf hem op!"],
        memory: ["Memory", "Zoek land en hoofdstad bij elkaar"]
      },
      hsVan: (land) => `Wat is de hoofdstad van <em>${land}</em>?`,
      hsWelkLand: (stad) => `Van welk land is <em>${stad}</em> de hoofdstad?`,
      hsWaar: (stad) => `Waar ligt <em>${stad}</em>?`,
      hsDitIs: (stad, land) => `${stad} is de hoofdstad van ${land}.`,
      hsMis: (stad, land) => `${stad} is de hoofdstad van ${land}. Probeer nog eens!`,
      hsLandMis: (land, stad) => `De hoofdstad van ${land} is ${stad}. Probeer nog eens!`,
      hsKaartMis: (land, stad) => `Daar ligt ${land}, met ${stad}. Probeer nog eens!`,
      hsTypVeld: "Typ hier de hoofdstad",
      hsNaamVeld: "Naam van de hoofdstad",
      hsMemoryUitleg: "Zoek steeds het land en de hoofdstad die bij elkaar horen.",
      lastigHs: "Lastige hoofdsteden",
      geenLastigHs: "Nog geen lastige hoofdsteden"
    },

    en: {
      titel: "Flag World",
      rangen: ["Young Explorer", "Super Sleuth", "Traveler", "Adventurer", "Globetrotter", "Captain", "Flag Master"],
      terug: "Back",
      sluiten: "Close",
      verder: "Next",
      vanzelfVerder: "Auto next",
      vanDe: (a, b) => `${a} of ${b}`,
      van: (a, b) => `${a} of ${b}`,
      welkom: "Hi! I'm Pip. Who's coming on a trip with me?",
      nieuweReiziger: "Or a new traveler:",
      typNaam: "Type your name here",
      jeNaam: "Your name",
      kiesMaatje: "Pick your travel buddy:",
      opReisKnop: "Let's go!",
      draai: "Turn your phone upright so everything fits!",
      hoi: (naam) => `Hi <strong>${naam}</strong>! Where shall we fly today?`,
      stempelsTeller: (rang, n, van) => `<strong>${rang}</strong> · <strong>${n}</strong> of ${van} stamps`,
      nogTot: (n, rang) => `${n} more to ${rang}!`,
      helewereld: "You know the whole world!",
      opReis: "Travel", opReisUitleg: "Discover new countries",
      spelletjes: "Games", spelletjesUitleg: "Flags and capitals",
      wereldkaart: "World map", wereldkaartUitleg: "Where have you been?",
      paspoort: "My passport", paspoortUitleg: "All your stamps",
      geenOpslag: "Heads up: the game can't save anything on this device right now.",
      klaarDeel: " · all done!",
      waarHeen: "Where are we flying?",
      opReisIn: (deel) => `Traveling in ${deel}`,
      vorige: "Back",
      volgendLand: "Next country",
      nuQuiz: "Quiz time!",
      reisquiz: "Trip quiz",
      heelBezocht: (deel) => `You've visited all of ${deel}!`,
      mooieReis: "What a great trip!",
      reisUitslag: (g, v, s) => `${g} of ${v} questions right the first time. You got ${meer(s, "star", "stars")}.`,
      nieuweStempels: "New stamps in your passport",
      nogReis: "Another trip",
      naarHuis: "Home",
      hoofdstad: "Capital:",
      goudenStempel: "Gold stamp",
      stempel: "Stamp",
      dieren: "Animals",
      eten: "Yummy food",
      verdien: "Earn the stamp",
      goudUitleg: "Guess a flag right three times to earn gold.",
      alles: "All",
      inzoomen: "Zoom in",
      uitzoomen: "Zoom out",
      legenda: `Tap a country! <span class="blok licht"></span> not yet <span class="blok fel"></span> stamp <span class="blok goud"></span> gold`,
      taal: "Language",
      spellen: {
        vlag: ["Find the flag", "Which flag goes with the country?"],
        naam: ["Which country?", "Whose flag is this?"],
        kaart: ["Where is it?", "Tap the right spot on the map"],
        letters: ["Letter puzzle", "Spell the country's name"],
        typen: ["Type the country", "Know this flag? Write it down!"],
        memory: ["Memory", "Match each flag with its name"]
      },
      juich: ["Great job!", "Super!", "Well done!", "Wow!", "Spot on!", "Awesome!"],
      ditIs: (naam) => `This is ${naam}.`,
      welkeVlag: (naam) => `Which flag belongs to <em>${naam}</em>?`,
      vlag: "Flag",
      vanWelkLand: "Which country has this flag?",
      vlagVan: (naam) => `That's the flag of ${naam}. Try again!`,
      bijna: "Almost! Try again.",
      waarLigt: (naam) => `Where is <em>${naam}</em>?`,
      daarLigt: (naam) => `That's ${naam}. Try again!`,
      hoeHeet: "What's this country called?",
      helpMij: "Help me",
      welkLand: "Which country is this?",
      naamLand: "Country name",
      typLand: "Type the country here",
      klaarKnop: "Done",
      weetNiet: "I don't know",
      beginMet: (s) => `It starts with: ${s}…`,
      zoSchrijf: (naam) => `This is how you spell it: <strong>${naam}</strong>`,
      ookGoed: (twee, naam) => `That counts too! ${twee} has almost the same flag. This one is <strong>${naam}</strong>.`,
      anderLand: (naam) => `${naam} is a different country. Try again!`,
      nietGoed: "Not quite. Try again!",
      beurten: (n) => meer(n, "turn", "turns"),
      dichteKaart: "Face-down card",
      memoryUitleg: "Find each flag and the name that goes with it.",
      alleParen: (n) => `All pairs found in ${meer(n, "turn", "turns")}!`,
      mijnStempels: "My stamps",
      landen: (n) => meer(n, "country", "countries"),
      eerstStempels: "Earn a few stamps first",
      lastig: "Tricky flags",
      omTeOefenen: (n) => `${n} to practice`,
      geenLastig: "No tricky flags yet",
      rondeUitslag: (g, v, s) => `${g} of ${v} right the first time. ${meer(s, "more star", "more stars")}!`,
      klaar: "All done!",
      nogKeer: "Play again",
      anderSpel: "Other game",
      heleWereld: "Whole world",
      watOefenen: "What do you want to practice?",
      modusVlag: "Flags",
      modusHs: "Capitals",
      spellenHs: {
        vlag: ["Find the capital", "What's the country's capital?"],
        naam: ["Which country?", "Whose capital is this?"],
        kaart: ["Where is it?", "Tap the capital's country"],
        letters: ["Letter puzzle", "Spell the capital's name"],
        typen: ["Type the capital", "Know the capital? Write it down!"],
        memory: ["Memory", "Match countries and capitals"]
      },
      hsVan: (land) => `What's the capital of <em>${land}</em>?`,
      hsWelkLand: (stad) => `<em>${stad}</em> is the capital of which country?`,
      hsWaar: (stad) => `Where is <em>${stad}</em>?`,
      hsDitIs: (stad, land) => `${stad} is the capital of ${land}.`,
      hsMis: (stad, land) => `${stad} is the capital of ${land}. Try again!`,
      hsLandMis: (land, stad) => `The capital of ${land} is ${stad}. Try again!`,
      hsKaartMis: (land, stad) => `That's ${land}, with ${stad}. Try again!`,
      hsTypVeld: "Type the capital here",
      hsNaamVeld: "Name of the capital",
      hsMemoryUitleg: "Find each country and the capital that goes with it.",
      lastigHs: "Tricky capitals",
      geenLastigHs: "No tricky capitals yet"
    }
  };

  let tekst = TEKST[taal];
  // T("sleutel", ...waarden): een tekst, of een functie die de waarden invult
  function T(sleutel, ...waarden) {
    const t = tekst[sleutel] ?? TEKST.nl[sleutel];
    return typeof t === "function" ? t(...waarden) : t;
  }
  T.taal = taal;
  T.wereld = 0; // telt op bij elke taalwissel, zodat anderen weten dat ze opnieuw moeten opbouwen
  // Een land midden in een zin, met lidwoord waar dat hoort: "het Verenigd Koninkrijk", "the Bahamas".
  // T.Land: aan het begin van een zin.
  const LIDWOORD = {
    nl: { gb: "het", ae: "de", ph: "de", mv: "de", cf: "de", sc: "de", km: "de", us: "de", bs: "de", do: "de", sb: "de", mh: "de" },
    en: Object.fromEntries("nl gb ae ph mv cd cg cf sc km us bs do sb mh gm".split(" ").map((c) => [c, "the"]))
  };
  T.land = (land) => (LIDWOORD[taal][land.code] ? `${LIDWOORD[taal][land.code]} ${land.naam}` : land.naam);
  T.Land = (land) => { const t = T.land(land); return t[0].toUpperCase() + t.slice(1); };
  T.zet = (nieuw) => {
    try { localStorage.setItem(SLEUTEL, nieuw); } catch { /* niets aan te doen */ }
    window.Bewaar?.schrijf(SLEUTEL, nieuw);
  };
  // Alles in een andere taal zetten (en onthouden); het scherm opnieuw tekenen doet de aanroeper
  function zetTaal(nieuw) {
    taal = EN ? nieuw : "nl";
    tekst = TEKST[taal];
    T.taal = taal;
    T.ook = taal === "en" ? EN.ook : null; // andere namen voor het typspel
    T.wereld++;
    landenIn(taal);
    document.documentElement.lang = taal;
    document.title = tekst.titel;
  }
  T.wissel = (nieuw) => {
    T.zet(nieuw);
    zetTaal(nieuw);
  };
  zetTaal(taal);
  window.T = T;
})();

/* Taal: Nederlands, Engels, Duits, Frans, Spaans of Italiaans.
   Volgt de taal van het apparaat (kent het spel die niet, dan Engels); wie al speelde voordat er andere
   talen waren houdt Nederlands. Onderaan het welkomst- en beginscherm kun je wisselen, meteen en zonder
   herladen (na herladen vergeet de iOS-app de veilige rand bovenin).
   De landen, hoofdsteden en weetjes in de andere talen staan in js/data/countries-<taal>.js. */
(function () {
  const SLEUTEL = "vlaggenspel-taal";
  // Gezet sinds er zes talen zijn; zie kies()
  const ZES = "vlaggenspel-talen";
  // In deze volgorde in de taalkeuze, elk in zijn eigen taal
  const NAMEN = { nl: "Nederlands", en: "English", de: "Deutsch", fr: "Français", es: "Español", it: "Italiano" };
  const DATA = window.VLAG_TALEN || {};
  const TALEN = Object.keys(NAMEN).filter((t) => t === "nl" || DATA[t]);
  const lees = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const schrijf = (k, v) => {
    try { localStorage.setItem(k, v); } catch { /* niets aan te doen */ }
  };

  // De eerste taal van het apparaat die het spel kent
  function vanApparaat() {
    const lijst = navigator.languages?.length ? navigator.languages : [navigator.language || ""];
    for (const v of lijst) {
      const t = String(v).slice(0, 2).toLowerCase();
      if (TALEN.includes(t)) return t;
    }
    return null;
  }

  function kies() {
    const bewaard = lees(SLEUTEL);
    const apparaat = vanApparaat();
    if (TALEN.includes(bewaard)) {
      // Toen er alleen Nederlands en Engels was, kreeg een Duits, Frans, Spaans of Italiaans apparaat Engels.
      // Die krijgen één keer hun eigen taal.
      if (bewaard === "en" && !lees(ZES) && apparaat && apparaat !== "nl") return apparaat;
      return bewaard;
    }
    if (lees("vlaggenspel-v1")) return "nl"; // speelde al voor er Engels was
    return apparaat || (TALEN.includes("en") ? "en" : "nl");
  }

  let taal = kies();
  // De keuze meteen bewaren: anders zou een teruggezette speler (in de app) de taal laten omslaan
  if (lees(SLEUTEL) !== taal) schrijf(SLEUTEL, taal);
  if (!lees(ZES)) schrijf(ZES, "1");

  // De landen in de gekozen taal. De Nederlandse teksten blijven bewaard, zodat je kunt terugwisselen.
  const { LANDEN, WERELDDELEN } = window.VLAG_DATA;
  for (const land of LANDEN) {
    land.nl = [land.naam, land.hoofdstad, land.dierWeetje, land.etenWeetje];
    land.hoofdstadNl = land.hoofdstad; // telt in het typspel ook
  }
  for (const deel of WERELDDELEN) deel.naamNl = deel.naam;
  // Frans: een vaste spatie voor ? ! : ; zodat die nooit alleen op een nieuwe regel komen
  const fijn = (t, s) => (t === "fr" && typeof s === "string" ? s.replace(/ ([?!:;])/g, " $1") : s);
  function landenIn(t) {
    const d = t !== "nl" && DATA[t];
    for (const land of LANDEN) {
      const rij = d && d.landen[land.code];
      [land.naam, land.hoofdstad, land.dierWeetje, land.etenWeetje] = rij ? rij.map((s) => fijn(t, s)) : land.nl;
    }
    for (const deel of WERELDDELEN) deel.naam = (d && d.delen[deel.id]) || deel.naamNl;
  }

  /* Een land in een zin. land(l): midden in een zin, met lidwoord waar dat hoort ("het Verenigd Koninkrijk",
     "the Bahamas", "la France"). Land(l): aan het begin van een zin. van(l): met "van" ervoor, zoals de taal dat
     schrijft ("du Japon", "vom Irak", "del Reino Unido", "della Francia"). Het taalbestand zegt het (zin),
     anders is het gewoon de naam. */
  const LIDWOORD_NL = { gb: "het", ae: "de", ph: "de", mv: "de", cf: "de", sc: "de", km: "de", us: "de", bs: "de", do: "de", sb: "de", mh: "de" };
  const VAN = { nl: "van", en: "of", de: "von", fr: "de", es: "de", it: "di" };
  function vormen(l) {
    if (taal === "nl") {
      const lw = LIDWOORD_NL[l.code];
      const naam = lw ? `${lw} ${l.naam}` : l.naam;
      return [naam, `van ${naam}`];
    }
    const z = DATA[taal]?.zin?.[l.code];
    if (z) return z.map((s) => fijn(taal, s));
    // Frans: "d'" voor een klinker ("d'Israël")
    if (taal === "fr" && /^[aeiouyhâàéèêîïôûü]/i.test(l.naam)) return [l.naam, `d'${l.naam}`];
    return [l.naam, `${VAN[taal]} ${l.naam}`];
  }
  const hoofdletter = (t) => t[0].toLocaleUpperCase(taal) + t.slice(1);
  const land = (l) => vormen(l)[0];
  const Land = (l) => hoofdletter(land(l));
  const van = (l) => vormen(l)[1];
  // Een meervoudige naam krijgt een meervoudig werkwoord: "Wo liegen die Niederlande?"
  const MEERVOUD = { de: /^die .* von den /, fr: /^les /, es: /^(los|las) /, it: /^(i|gli|le) / };
  const mv = (l, een, veel) => (MEERVOUD[taal]?.test(vormen(l).join(" ")) ? veel : een);

  // "1 ster", "2 sterren"; in het Frans is 0 ook enkelvoud
  const meer = (n, een, veel) => `${n} ${n === 1 || (n === 0 && taal === "fr") ? een : veel}`;

  /* De teksten. Een functie krijgt waarden mee; een land altijd als land (zie land, Land en van hierboven),
     zodat elke taal zelf kiest hoe het in de zin komt. */
  const TEKST = {
    nl: {
      titel: "Vlaggenwereld",
      rangen: ["Beginnende ontdekker", "Speurneus", "Reiziger", "Avonturier", "Wereldreiziger", "Kapitein", "Vlaggenmeester"],
      terug: "Terug",
      sluiten: "Sluiten",
      verder: "Verder",
      vanzelfVerder: "Vanzelf verder",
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
      ditIs: (l) => `Dit is ${land(l)}.`,
      welkeVlag: (l) => `Welke vlag is van <em>${land(l)}</em>?`,
      vlag: "Vlag",
      vanWelkLand: "Van welk land is deze vlag?",
      vlagVan: (l) => `Dat is de vlag ${van(l)}. Probeer nog eens!`,
      bijna: "Bijna! Probeer nog eens.",
      waarLigt: (l) => `Waar ligt <em>${land(l)}</em>?`,
      daarLigt: (l) => `Daar ligt ${land(l)}. Probeer nog eens!`,
      hoeHeet: "Hoe heet dit land?",
      helpMij: "Help mij",
      welkLand: "Welk land is dit?",
      naamLand: "Naam van het land",
      typLand: "Typ hier het land",
      klaarKnop: "Klaar",
      weetNiet: "Ik weet het niet",
      beginMet: (s) => `Het begint met: ${s}…`,
      zoSchrijf: (naam) => `Zo schrijf je het: <strong>${naam}</strong>`,
      ookGoed: (twee, l) => `Ook goed! ${Land(twee)} heeft bijna dezelfde vlag. Deze is van <strong>${land(l)}</strong>.`,
      anderLand: (l) => `${Land(l)} is een ander land. Probeer nog eens!`,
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
      hsVan: (l) => `Wat is de hoofdstad van <em>${land(l)}</em>?`,
      hsWelkLand: (stad) => `Van welk land is <em>${stad}</em> de hoofdstad?`,
      hsWaar: (stad) => `Waar ligt <em>${stad}</em>?`,
      hsDitIs: (stad, l) => `${stad} is de hoofdstad ${van(l)}.`,
      hsMis: (stad, l) => `${stad} is de hoofdstad ${van(l)}. Probeer nog eens!`,
      hsLandMis: (l, stad) => `De hoofdstad ${van(l)} is ${stad}. Probeer nog eens!`,
      hsKaartMis: (l, stad) => `Daar ligt ${land(l)}, met ${stad}. Probeer nog eens!`,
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
      ditIs: (l) => `This is ${land(l)}.`,
      welkeVlag: (l) => `Which flag belongs to <em>${land(l)}</em>?`,
      vlag: "Flag",
      vanWelkLand: "Which country has this flag?",
      vlagVan: (l) => `That's the flag ${van(l)}. Try again!`,
      bijna: "Almost! Try again.",
      waarLigt: (l) => `Where is <em>${land(l)}</em>?`,
      daarLigt: (l) => `That's ${land(l)}. Try again!`,
      hoeHeet: "What's this country called?",
      helpMij: "Help me",
      welkLand: "Which country is this?",
      naamLand: "Country name",
      typLand: "Type the country here",
      klaarKnop: "Done",
      weetNiet: "I don't know",
      beginMet: (s) => `It starts with: ${s}…`,
      zoSchrijf: (naam) => `This is how you spell it: <strong>${naam}</strong>`,
      ookGoed: (twee, l) => `That counts too! ${Land(twee)} has almost the same flag. This one is <strong>${land(l)}</strong>.`,
      anderLand: (l) => `${Land(l)} is a different country. Try again!`,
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
      hsVan: (l) => `What's the capital of <em>${land(l)}</em>?`,
      hsWelkLand: (stad) => `<em>${stad}</em> is the capital of which country?`,
      hsWaar: (stad) => `Where is <em>${stad}</em>?`,
      hsDitIs: (stad, l) => `${stad} is the capital ${van(l)}.`,
      hsMis: (stad, l) => `${stad} is the capital ${van(l)}. Try again!`,
      hsLandMis: (l, stad) => `The capital ${van(l)} is ${stad}. Try again!`,
      hsKaartMis: (l, stad) => `That's ${land(l)}, with ${stad}. Try again!`,
      hsTypVeld: "Type the capital here",
      hsNaamVeld: "Name of the capital",
      hsMemoryUitleg: "Find each country and the capital that goes with it.",
      lastigHs: "Tricky capitals",
      geenLastigHs: "No tricky capitals yet"
    },

    de: {
      titel: "Flaggenwelt",
      rangen: ["Entdecker", "Spürnase", "Reiseprofi", "Abenteurer", "Weltenbummler", "Kapitän", "Flaggenmeister"],
      terug: "Zurück",
      sluiten: "Schließen",
      verder: "Weiter",
      vanzelfVerder: "Automatisch weiter",
      van: (a, b) => `${a} von ${b}`,
      welkom: "Hallo! Ich bin Pip. Wer kommt mit mir auf Reisen?",
      nieuweReiziger: "Oder jemand Neues:",
      typNaam: "Schreib hier deinen Namen",
      jeNaam: "Dein Name",
      kiesMaatje: "Such dir einen Reisefreund aus:",
      opReisKnop: "Los geht's!",
      draai: "Dreh dein Handy hochkant, dann passt alles!",
      hoi: (naam) => `Hallo <strong>${naam}</strong>! Wohin fliegen wir heute?`,
      stempelsTeller: (rang, n, van) => `<strong>${rang}</strong> · <strong>${n}</strong> von ${van} Stempeln`,
      nogTot: (n, rang) => `Noch ${n}, dann bist du ${rang}!`,
      helewereld: "Du kennst die ganze Welt!",
      opReis: "Auf Reisen", opReisUitleg: "Entdecke neue Länder",
      spelletjes: "Spiele", spelletjesUitleg: "Flaggen und Hauptstädte",
      wereldkaart: "Weltkarte", wereldkaartUitleg: "Wo warst du schon?",
      paspoort: "Mein Reisepass", paspoortUitleg: "Alle deine Stempel",
      geenOpslag: "Achtung: Auf diesem Gerät kann das Spiel gerade nichts speichern.",
      klaarDeel: " · alles geschafft!",
      waarHeen: "Wohin fliegen wir?",
      opReisIn: (deel) => `Unterwegs in ${deel}`,
      vorige: "Zurück",
      volgendLand: "Nächstes Land",
      nuQuiz: "Jetzt kommt das Quiz!",
      reisquiz: "Reisequiz",
      heelBezocht: (deel) => `Du hast ganz ${deel} besucht!`,
      mooieReis: "Was für eine schöne Reise!",
      reisUitslag: (g, v, s) => `${g} von ${v} Fragen gleich beim ersten Mal richtig. Du hast ${meer(s, "Stern", "Sterne")} bekommen.`,
      nieuweStempels: "Neue Stempel in deinem Reisepass",
      nogReis: "Noch eine Reise",
      naarHuis: "Nach Hause",
      hoofdstad: "Hauptstadt:",
      goudenStempel: "Goldener Stempel",
      stempel: "Stempel",
      dieren: "Tiere",
      eten: "Lecker essen",
      verdien: "Hol dir den Stempel",
      goudUitleg: "Gold bekommst du, wenn du eine Flagge dreimal richtig errätst.",
      alles: "Alle",
      inzoomen: "Vergrößern",
      uitzoomen: "Verkleinern",
      legenda: `Tippe auf ein Land! <span class="blok licht"></span> noch nicht <span class="blok fel"></span> Stempel <span class="blok goud"></span> Gold`,
      taal: "Sprache",
      spellen: {
        vlag: ["Finde die Flagge", "Welche Flagge gehört zum Land?"],
        naam: ["Welches Land?", "Wem gehört diese Flagge?"],
        kaart: ["Wo liegt es?", "Tippe auf die richtige Stelle"],
        letters: ["Buchstabenrätsel", "Bau den Namen des Landes"],
        typen: ["Schreib das Land", "Kennst du die Flagge? Schreib das Land auf!"],
        memory: ["Memory", "Finde Flagge und Namen"]
      },
      juich: ["Gut gemacht!", "Super!", "Toll!", "Wow!", "Ganz richtig!", "Klasse!"],
      ditIs: (l) => `Das ${mv(l, "ist", "sind")} ${land(l)}.`,
      welkeVlag: (l) => `Welche Flagge ${mv(l, "hat", "haben")} <em>${land(l)}</em>?`,
      vlag: "Flagge",
      vanWelkLand: "Welches Land hat diese Flagge?",
      vlagVan: (l) => `Das ist die Flagge ${van(l)}. Versuch es noch mal!`,
      bijna: "Fast! Versuch es noch mal.",
      waarLigt: (l) => `Wo ${mv(l, "liegt", "liegen")} <em>${land(l)}</em>?`,
      daarLigt: (l) => `Da ${mv(l, "liegt", "liegen")} ${land(l)}. Versuch es noch mal!`,
      hoeHeet: "Wie heißt dieses Land?",
      helpMij: "Hilf mir",
      welkLand: "Welches Land ist das?",
      naamLand: "Name des Landes",
      typLand: "Schreib hier das Land",
      klaarKnop: "Fertig",
      weetNiet: "Ich weiß es nicht",
      beginMet: (s) => `Es fängt so an: ${s}…`,
      zoSchrijf: (naam) => `So schreibt man es: <strong>${naam}</strong>`,
      ookGoed: (twee, l) => `Auch richtig! ${Land(twee)} ${mv(twee, "hat", "haben")} fast die gleiche Flagge. Das hier ist die Flagge <strong>${van(l)}</strong>.`,
      anderLand: (l) => `${Land(l)} ${mv(l, "ist", "sind")} ein anderes Land. Versuch es noch mal!`,
      nietGoed: "Noch nicht richtig. Versuch es noch mal!",
      beurten: (n) => meer(n, "Versuch", "Versuche"),
      dichteKaart: "Verdeckte Karte",
      memoryUitleg: "Finde immer die Flagge und den Namen, die zusammengehören.",
      alleParen: (n) => `Alle Paare gefunden, in ${meer(n, "Versuch", "Versuchen")}!`,
      mijnStempels: "Meine Stempel",
      landen: (n) => meer(n, "Land", "Länder"),
      eerstStempels: "Sammle erst ein paar Stempel",
      lastig: "Schwierige Flaggen",
      omTeOefenen: (n) => `${n} zum Üben`,
      geenLastig: "Noch keine schwierigen Flaggen",
      rondeUitslag: (g, v, s) => `${g} von ${v} gleich beim ersten Mal richtig. ${meer(s, "Stern", "Sterne")} dazu!`,
      klaar: "Geschafft!",
      nogKeer: "Noch einmal",
      anderSpel: "Anderes Spiel",
      heleWereld: "Ganze Welt",
      watOefenen: "Was möchtest du üben?",
      modusVlag: "Flaggen",
      modusHs: "Hauptstädte",
      spellenHs: {
        vlag: ["Finde die Hauptstadt", "Wie heißt die Hauptstadt des Landes?"],
        naam: ["Welches Land?", "Zu welchem Land gehört die Hauptstadt?"],
        kaart: ["Wo liegt es?", "Tippe auf das Land der Hauptstadt"],
        letters: ["Buchstabenrätsel", "Bau den Namen der Hauptstadt"],
        typen: ["Schreib die Hauptstadt", "Kennst du die Hauptstadt? Schreib sie auf!"],
        memory: ["Memory", "Finde Land und Hauptstadt"]
      },
      hsVan: (l) => `Wie heißt die Hauptstadt <em>${van(l)}</em>?`,
      hsWelkLand: (stad) => `Von welchem Land ist <em>${stad}</em> die Hauptstadt?`,
      hsWaar: (stad) => `Wo liegt <em>${stad}</em>?`,
      hsDitIs: (stad, l) => `${stad} ist die Hauptstadt ${van(l)}.`,
      hsMis: (stad, l) => `${stad} ist die Hauptstadt ${van(l)}. Versuch es noch mal!`,
      hsLandMis: (l, stad) => `Die Hauptstadt ${van(l)} ist ${stad}. Versuch es noch mal!`,
      hsKaartMis: (l, stad) => `Da ${mv(l, "liegt", "liegen")} ${land(l)}, mit ${stad}. Versuch es noch mal!`,
      hsTypVeld: "Schreib hier die Hauptstadt",
      hsNaamVeld: "Name der Hauptstadt",
      hsMemoryUitleg: "Finde immer das Land und die Hauptstadt, die zusammengehören.",
      lastigHs: "Schwierige Hauptstädte",
      geenLastigHs: "Noch keine schwierigen Hauptstädte"
    },

    // Frans: schrijf gewoon een spatie voor ? ! : ; (T maakt er een vaste spatie van)
    fr: {
      titel: "Drapeaux du monde",
      rangen: ["Petit explorateur", "Fin limier", "Voyageur", "Aventurier", "Globe-trotteur", "Capitaine", "Maître des drapeaux"],
      terug: "Retour",
      sluiten: "Fermer",
      verder: "Suivant",
      vanzelfVerder: "Suite automatique",
      van: (a, b) => `${a} sur ${b}`,
      welkom: "Salut ! Je suis Pip. Qui part en voyage avec moi ?",
      nieuweReiziger: "Ou quelqu'un de nouveau :",
      typNaam: "Écris ton prénom ici",
      jeNaam: "Ton prénom",
      kiesMaatje: "Choisis ton compagnon de voyage :",
      opReisKnop: "C'est parti !",
      draai: "Tourne ton téléphone à la verticale, et tout rentrera !",
      hoi: (naam) => `Salut <strong>${naam}</strong> ! Où allons-nous aujourd'hui ?`,
      stempelsTeller: (rang, n, van) => `<strong>${rang}</strong> · <strong>${n}</strong> ${n > 1 ? "tampons" : "tampon"} sur ${van}`,
      nogTot: (n, rang) => `Encore ${n} pour devenir ${rang} !`,
      helewereld: "Tu connais le monde entier !",
      opReis: "En voyage", opReisUitleg: "Découvre de nouveaux pays",
      spelletjes: "Jeux", spelletjesUitleg: "Drapeaux et capitales",
      wereldkaart: "Carte du monde", wereldkaartUitleg: "Où as-tu voyagé ?",
      paspoort: "Mon passeport", paspoortUitleg: "Tous tes tampons",
      geenOpslag: "Attention : sur cet appareil, le jeu ne peut rien enregistrer pour le moment.",
      klaarDeel: " · terminé !",
      waarHeen: "Où allons-nous ?",
      opReisIn: (deel) => `En voyage en ${deel}`,
      vorige: "Précédent",
      volgendLand: "Pays suivant",
      nuQuiz: "Place au quiz !",
      reisquiz: "Quiz du voyage",
      // Alle werelddelen beginnen in het Frans met een klinker: toute l'Europe, toute l'Asie...
      heelBezocht: (deel) => `Tu as visité toute l'${deel} !`,
      mooieReis: "Quel beau voyage !",
      reisUitslag: (g, v, s) => `Réussi du premier coup : ${g} sur ${v}. Tu as gagné ${meer(s, "étoile", "étoiles")}.`,
      nieuweStempels: "Nouveaux tampons dans ton passeport",
      nogReis: "Un autre voyage",
      naarHuis: "Accueil",
      hoofdstad: "Capitale :",
      goudenStempel: "Tampon d'or",
      stempel: "Tampon",
      dieren: "Animaux",
      eten: "Miam miam",
      verdien: "Gagne le tampon",
      goudUitleg: "Trouve un drapeau trois fois pour gagner l'or.",
      alles: "Tout",
      inzoomen: "Zoomer",
      uitzoomen: "Dézoomer",
      legenda: `Touche un pays ! <span class="blok licht"></span> pas encore <span class="blok fel"></span> tampon <span class="blok goud"></span> or`,
      taal: "Langue",
      spellen: {
        vlag: ["Trouve le drapeau", "Quel drapeau va avec le pays ?"],
        naam: ["Quel pays ?", "À qui est ce drapeau ?"],
        kaart: ["Où est-ce ?", "Touche le bon endroit sur la carte"],
        letters: ["Puzzle de lettres", "Écris le nom du pays avec les lettres"],
        typen: ["Écris le pays", "Tu connais ce drapeau ? Écris le pays !"],
        memory: ["Memory", "Trouve le drapeau et son nom"]
      },
      juich: ["Bravo !", "Super !", "Génial !", "Waouh !", "C'est ça !", "Excellent !"],
      ditIs: (l) => `Voici ${land(l)}.`,
      welkeVlag: (l) => `Quel est le drapeau <em>${van(l)}</em> ?`,
      vlag: "Drapeau",
      vanWelkLand: "De quel pays est ce drapeau ?",
      vlagVan: (l) => `C'est le drapeau ${van(l)}. Essaie encore !`,
      bijna: "Presque ! Essaie encore.",
      waarLigt: (l) => `Où se ${mv(l, "trouve", "trouvent")} <em>${land(l)}</em> ?`,
      daarLigt: (l) => `Ici, c'est ${land(l)}. Essaie encore !`,
      hoeHeet: "Comment s'appelle ce pays ?",
      helpMij: "Aide-moi",
      welkLand: "Quel est ce pays ?",
      naamLand: "Nom du pays",
      typLand: "Écris le pays ici",
      klaarKnop: "Valider",
      weetNiet: "Je ne sais pas",
      beginMet: (s) => `Ça commence par : ${s}…`,
      zoSchrijf: (naam) => `Ça s'écrit comme ça : <strong>${naam}</strong>`,
      ookGoed: (twee, l) => `C'est bon aussi ! ${Land(twee)} ${mv(twee, "a", "ont")} presque le même drapeau. Celui-ci, c'est le drapeau <strong>${van(l)}</strong>.`,
      anderLand: (l) => `${Land(l)}, c'est un autre pays. Essaie encore !`,
      nietGoed: "Pas encore. Essaie encore !",
      beurten: (n) => meer(n, "coup", "coups"),
      dichteKaart: "Carte retournée",
      memoryUitleg: "Trouve chaque fois le drapeau et le nom qui vont ensemble.",
      alleParen: (n) => `Toutes les paires trouvées en ${meer(n, "coup", "coups")} !`,
      mijnStempels: "Mes tampons",
      landen: (n) => meer(n, "pays", "pays"),
      eerstStempels: "Gagne d'abord quelques tampons",
      lastig: "Drapeaux difficiles",
      omTeOefenen: (n) => `${n} à revoir`,
      geenLastig: "Pas encore de drapeaux difficiles",
      rondeUitslag: (g, v, s) => `Réussi du premier coup : ${g} sur ${v}. ${meer(s, "étoile", "étoiles")} en plus !`,
      klaar: "Terminé !",
      nogKeer: "Rejouer",
      anderSpel: "Autre jeu",
      heleWereld: "Monde entier",
      watOefenen: "Que veux-tu réviser ?",
      modusVlag: "Drapeaux",
      modusHs: "Capitales",
      spellenHs: {
        vlag: ["Trouve la capitale", "Quelle est la capitale du pays ?"],
        naam: ["Quel pays ?", "De quel pays est cette capitale ?"],
        kaart: ["Où est-ce ?", "Touche le pays de la capitale"],
        letters: ["Puzzle de lettres", "Écris la capitale avec les lettres"],
        typen: ["Écris la capitale", "Tu connais la capitale ? Écris-la !"],
        memory: ["Memory", "Trouve le pays et sa capitale"]
      },
      hsVan: (l) => `Quelle est la capitale <em>${van(l)}</em> ?`,
      hsWelkLand: (stad) => `<em>${stad}</em> est la capitale de quel pays ?`,
      hsWaar: (stad) => `Où se trouve <em>${stad}</em> ?`,
      hsDitIs: (stad, l) => `${stad} est la capitale ${van(l)}.`,
      hsMis: (stad, l) => `${stad} est la capitale ${van(l)}. Essaie encore !`,
      hsLandMis: (l, stad) => `La capitale ${van(l)}, c'est ${stad}. Essaie encore !`,
      hsKaartMis: (l, stad) => `Ici, c'est ${land(l)}, avec ${stad}. Essaie encore !`,
      hsTypVeld: "Écris la capitale ici",
      hsNaamVeld: "Nom de la capitale",
      hsMemoryUitleg: "Trouve chaque fois le pays et la capitale qui vont ensemble.",
      lastigHs: "Capitales difficiles",
      geenLastigHs: "Pas encore de capitales difficiles"
    },

    es: {
      titel: "Banderas del mundo",
      rangen: ["Explorador novato", "Detective", "Viajero", "Aventurero", "Trotamundos", "Capitán", "Maestro de banderas"],
      terug: "Atrás",
      sluiten: "Cerrar",
      verder: "Siguiente",
      vanzelfVerder: "Avance automático",
      van: (a, b) => `${a} de ${b}`,
      welkom: "¡Hola! Soy Pip. ¿Quién se viene de viaje conmigo?",
      nieuweReiziger: "O alguien nuevo:",
      typNaam: "Escribe aquí tu nombre",
      jeNaam: "Tu nombre",
      kiesMaatje: "Elige tu compañero de viaje:",
      opReisKnop: "¡Nos vamos!",
      draai: "¡Pon el teléfono en vertical y todo cabrá!",
      hoi: (naam) => `¡Hola, <strong>${naam}</strong>! ¿Adónde volamos hoy?`,
      stempelsTeller: (rang, n, van) => `<strong>${rang}</strong> · <strong>${n}</strong> de ${van} sellos`,
      nogTot: (n, rang) => `¡Te faltan ${n} para ser ${rang}!`,
      helewereld: "¡Conoces el mundo entero!",
      opReis: "De viaje", opReisUitleg: "Descubre países nuevos",
      spelletjes: "Juegos", spelletjesUitleg: "Banderas y capitales",
      wereldkaart: "Mapamundi", wereldkaartUitleg: "¿Dónde has estado?",
      paspoort: "Mi pasaporte", paspoortUitleg: "Todos tus sellos",
      geenOpslag: "Atención: en este dispositivo el juego no puede guardar nada ahora mismo.",
      klaarDeel: " · ¡completo!",
      waarHeen: "¿Adónde volamos?",
      opReisIn: (deel) => `De viaje por ${deel}`,
      vorige: "Anterior",
      volgendLand: "Siguiente país",
      nuQuiz: "¡Ahora, a responder!",
      reisquiz: "Preguntas del viaje",
      heelBezocht: (deel) => `¡Has visitado toda ${deel}!`,
      mooieReis: "¡Qué viaje tan bonito!",
      reisUitslag: (g, v, s) => `Acertaste ${g} de ${v} a la primera. Has ganado ${meer(s, "estrella", "estrellas")}.`,
      nieuweStempels: "Sellos nuevos en tu pasaporte",
      nogReis: "Otro viaje",
      naarHuis: "Inicio",
      hoofdstad: "Capital:",
      goudenStempel: "Sello de oro",
      stempel: "Sello",
      dieren: "Animales",
      eten: "¡Qué rico!",
      verdien: "Gana el sello",
      goudUitleg: "Si aciertas una bandera tres veces, ganas el oro.",
      alles: "Todo",
      inzoomen: "Acercar",
      uitzoomen: "Alejar",
      legenda: `¡Toca un país! <span class="blok licht"></span> aún no <span class="blok fel"></span> sello <span class="blok goud"></span> oro`,
      taal: "Idioma",
      spellen: {
        vlag: ["Busca la bandera", "¿Qué bandera es la del país?"],
        naam: ["¿Qué país?", "¿De quién es esta bandera?"],
        kaart: ["¿Dónde está?", "Toca el lugar correcto del mapa"],
        letters: ["Puzle de letras", "Forma el nombre del país"],
        typen: ["Escribe el país", "¿Conoces esta bandera? ¡Escribe el país!"],
        memory: ["Memoria", "Une cada bandera con su nombre"]
      },
      juich: ["¡Muy bien!", "¡Súper!", "¡Genial!", "¡Guau!", "¡Perfecto!", "¡Bravo!"],
      ditIs: (l) => `${mv(l, "Es", "Son")} ${land(l)}.`,
      welkeVlag: (l) => `¿Cuál es la bandera <em>${van(l)}</em>?`,
      vlag: "Bandera",
      vanWelkLand: "¿De qué país es esta bandera?",
      vlagVan: (l) => `Esa es la bandera ${van(l)}. ¡Inténtalo otra vez!`,
      bijna: "¡Casi! Inténtalo otra vez.",
      waarLigt: (l) => `¿Dónde ${mv(l, "está", "están")} <em>${land(l)}</em>?`,
      daarLigt: (l) => `Ahí ${mv(l, "está", "están")} ${land(l)}. ¡Inténtalo otra vez!`,
      hoeHeet: "¿Cómo se llama este país?",
      helpMij: "Ayúdame",
      welkLand: "¿Qué país es este?",
      naamLand: "Nombre del país",
      typLand: "Escribe aquí el país",
      klaarKnop: "Listo",
      weetNiet: "No lo sé",
      beginMet: (s) => `Empieza así: ${s}…`,
      zoSchrijf: (naam) => `Se escribe así: <strong>${naam}</strong>`,
      ookGoed: (twee, l) => `¡También vale! ${Land(twee)} ${mv(twee, "tiene", "tienen")} casi la misma bandera. Esta es la bandera <strong>${van(l)}</strong>.`,
      anderLand: (l) => `${Land(l)} ${mv(l, "es", "son")} otro país. ¡Inténtalo otra vez!`,
      nietGoed: "Todavía no. ¡Inténtalo otra vez!",
      beurten: (n) => meer(n, "intento", "intentos"),
      dichteKaart: "Carta boca abajo",
      memoryUitleg: "Busca cada vez la bandera y el nombre que van juntos.",
      alleParen: (n) => `¡Todas las parejas encontradas en ${meer(n, "intento", "intentos")}!`,
      mijnStempels: "Mis sellos",
      landen: (n) => meer(n, "país", "países"),
      eerstStempels: "Primero gana unos cuantos sellos",
      lastig: "Banderas difíciles",
      omTeOefenen: (n) => `${n} para practicar`,
      geenLastig: "Aún no hay banderas difíciles",
      rondeUitslag: (g, v, s) => `Acertaste ${g} de ${v} a la primera. ¡${meer(s, "estrella", "estrellas")} más!`,
      klaar: "¡Terminado!",
      nogKeer: "Otra vez",
      anderSpel: "Otro juego",
      heleWereld: "Todo el mundo",
      watOefenen: "¿Qué quieres practicar?",
      modusVlag: "Banderas",
      modusHs: "Capitales",
      spellenHs: {
        vlag: ["Busca la capital", "¿Cuál es la capital del país?"],
        naam: ["¿Qué país?", "¿De qué país es esta capital?"],
        kaart: ["¿Dónde está?", "Toca el país de la capital"],
        letters: ["Puzle de letras", "Forma el nombre de la capital"],
        typen: ["Escribe la capital", "¿Sabes la capital? ¡Escríbela!"],
        memory: ["Memoria", "Une cada país con su capital"]
      },
      hsVan: (l) => `¿Cuál es la capital <em>${van(l)}</em>?`,
      hsWelkLand: (stad) => `¿De qué país es capital <em>${stad}</em>?`,
      hsWaar: (stad) => `¿Dónde está <em>${stad}</em>?`,
      hsDitIs: (stad, l) => `${stad} es la capital ${van(l)}.`,
      hsMis: (stad, l) => `${stad} es la capital ${van(l)}. ¡Inténtalo otra vez!`,
      hsLandMis: (l, stad) => `La capital ${van(l)} es ${stad}. ¡Inténtalo otra vez!`,
      hsKaartMis: (l, stad) => `Ahí ${mv(l, "está", "están")} ${land(l)}, con ${stad}. ¡Inténtalo otra vez!`,
      hsTypVeld: "Escribe aquí la capital",
      hsNaamVeld: "Nombre de la capital",
      hsMemoryUitleg: "Busca cada vez el país y la capital que van juntos.",
      lastigHs: "Capitales difíciles",
      geenLastigHs: "Aún no hay capitales difíciles"
    },

    it: {
      titel: "Bandiere del mondo",
      rangen: ["Esploratore in erba", "Segugio", "Viaggiatore", "Avventuriero", "Giramondo", "Capitano", "Maestro delle bandiere"],
      terug: "Indietro",
      sluiten: "Chiudi",
      verder: "Avanti",
      vanzelfVerder: "Avanti da solo",
      van: (a, b) => `${a} di ${b}`,
      welkom: "Ciao! Sono Pip. Chi viene in viaggio con me?",
      nieuweReiziger: "Oppure qualcuno di nuovo:",
      typNaam: "Scrivi qui il tuo nome",
      jeNaam: "Il tuo nome",
      kiesMaatje: "Scegli il tuo compagno di viaggio:",
      opReisKnop: "Partiamo!",
      draai: "Gira il telefono in verticale, così ci sta tutto!",
      hoi: (naam) => `Ciao <strong>${naam}</strong>! Dove voliamo oggi?`,
      stempelsTeller: (rang, n, van) => `<strong>${rang}</strong> · <strong>${n}</strong> di ${van} timbri`,
      nogTot: (n, rang) => `Ancora ${n} per diventare ${rang}!`,
      helewereld: "Conosci il mondo intero!",
      opReis: "In viaggio", opReisUitleg: "Scopri nuovi paesi",
      spelletjes: "Giochi", spelletjesUitleg: "Bandiere e capitali",
      wereldkaart: "Mappa del mondo", wereldkaartUitleg: "Dove hai viaggiato?",
      paspoort: "Il mio passaporto", paspoortUitleg: "Tutti i tuoi timbri",
      geenOpslag: "Attenzione: su questo dispositivo il gioco ora non può salvare niente.",
      klaarDeel: " · finito!",
      waarHeen: "Dove voliamo?",
      opReisIn: (deel) => `In viaggio in ${deel}`,
      vorige: "Indietro",
      volgendLand: "Prossimo paese",
      nuQuiz: "Ora il quiz!",
      reisquiz: "Quiz del viaggio",
      // Alle werelddelen beginnen in het Italiaans met een klinker: tutta l'Europa, tutta l'Asia...
      heelBezocht: (deel) => `Hai visitato tutta l'${deel}!`,
      mooieReis: "Che bel viaggio!",
      reisUitslag: (g, v, s) => `Giuste al primo colpo: ${g} su ${v}. Hai vinto ${meer(s, "stella", "stelle")}.`,
      nieuweStempels: "Nuovi timbri nel tuo passaporto",
      nogReis: "Un altro viaggio",
      naarHuis: "A casa",
      hoofdstad: "Capitale:",
      goudenStempel: "Timbro d'oro",
      stempel: "Timbro",
      dieren: "Animali",
      eten: "Che buono!",
      verdien: "Vinci il timbro",
      goudUitleg: "Indovina una bandiera tre volte per vincere l'oro.",
      alles: "Tutto",
      inzoomen: "Ingrandisci",
      uitzoomen: "Rimpicciolisci",
      legenda: `Tocca un paese! <span class="blok licht"></span> non ancora <span class="blok fel"></span> timbro <span class="blok goud"></span> oro`,
      taal: "Lingua",
      spellen: {
        vlag: ["Trova la bandiera", "Quale bandiera va con il paese?"],
        naam: ["Quale paese?", "Di chi è questa bandiera?"],
        kaart: ["Dove si trova?", "Tocca il posto giusto sulla mappa"],
        letters: ["Puzzle di lettere", "Componi il nome del paese"],
        typen: ["Scrivi il paese", "Conosci questa bandiera? Scrivi il paese!"],
        memory: ["Memory", "Abbina ogni bandiera al suo nome"]
      },
      juich: ["Ben fatto!", "Super!", "Fantastico!", "Wow!", "Giusto!", "Ottimo!"],
      ditIs: (l) => `Ecco ${land(l)}.`,
      welkeVlag: (l) => `Qual è la bandiera <em>${van(l)}</em>?`,
      vlag: "Bandiera",
      vanWelkLand: "Di quale paese è questa bandiera?",
      vlagVan: (l) => `Questa è la bandiera ${van(l)}. Riprova!`,
      bijna: "Quasi! Riprova.",
      waarLigt: (l) => `Dove si ${mv(l, "trova", "trovano")} <em>${land(l)}</em>?`,
      daarLigt: (l) => `Lì ${mv(l, "c'è", "ci sono")} ${land(l)}. Riprova!`,
      hoeHeet: "Come si chiama questo paese?",
      helpMij: "Aiutami",
      welkLand: "Che paese è questo?",
      naamLand: "Nome del paese",
      typLand: "Scrivi qui il paese",
      klaarKnop: "Fatto",
      weetNiet: "Non lo so",
      beginMet: (s) => `Comincia così: ${s}…`,
      zoSchrijf: (naam) => `Si scrive così: <strong>${naam}</strong>`,
      ookGoed: (twee, l) => `Va bene anche così! ${Land(twee)} ${mv(twee, "ha", "hanno")} quasi la stessa bandiera. Questa è la bandiera <strong>${van(l)}</strong>.`,
      anderLand: (l) => `${Land(l)} ${mv(l, "è", "sono")} un altro paese. Riprova!`,
      nietGoed: "Non ancora. Riprova!",
      beurten: (n) => meer(n, "mossa", "mosse"),
      dichteKaart: "Carta coperta",
      memoryUitleg: "Trova ogni volta la bandiera e il nome che vanno insieme.",
      alleParen: (n) => `Tutte le coppie trovate in ${meer(n, "mossa", "mosse")}!`,
      mijnStempels: "I miei timbri",
      landen: (n) => meer(n, "paese", "paesi"),
      eerstStempels: "Prima vinci qualche timbro",
      lastig: "Bandiere difficili",
      omTeOefenen: (n) => `${n} da ripassare`,
      geenLastig: "Ancora nessuna bandiera difficile",
      rondeUitslag: (g, v, s) => `Giuste al primo colpo: ${g} su ${v}. ${meer(s, "stella", "stelle")} in più!`,
      klaar: "Finito!",
      nogKeer: "Ancora una volta",
      anderSpel: "Un altro gioco",
      heleWereld: "Tutto il mondo",
      watOefenen: "Cosa vuoi ripassare?",
      modusVlag: "Bandiere",
      modusHs: "Capitali",
      spellenHs: {
        vlag: ["Trova la capitale", "Qual è la capitale del paese?"],
        naam: ["Quale paese?", "Di quale paese è questa capitale?"],
        kaart: ["Dove si trova?", "Tocca il paese della capitale"],
        letters: ["Puzzle di lettere", "Componi il nome della capitale"],
        typen: ["Scrivi la capitale", "Sai la capitale? Scrivila!"],
        memory: ["Memory", "Abbina ogni paese alla sua capitale"]
      },
      hsVan: (l) => `Qual è la capitale <em>${van(l)}</em>?`,
      hsWelkLand: (stad) => `<em>${stad}</em> è la capitale di quale paese?`,
      hsWaar: (stad) => `Dove si trova <em>${stad}</em>?`,
      hsDitIs: (stad, l) => `${stad} è la capitale ${van(l)}.`,
      hsMis: (stad, l) => `${stad} è la capitale ${van(l)}. Riprova!`,
      hsLandMis: (l, stad) => `La capitale ${van(l)} è ${stad}. Riprova!`,
      hsKaartMis: (l, stad) => `Lì ${mv(l, "c'è", "ci sono")} ${land(l)}, con ${stad}. Riprova!`,
      hsTypVeld: "Scrivi qui la capitale",
      hsNaamVeld: "Nome della capitale",
      hsMemoryUitleg: "Trova ogni volta il paese e la capitale che vanno insieme.",
      lastigHs: "Capitali difficili",
      geenLastigHs: "Ancora nessuna capitale difficile"
    }
  };

  const alles = (x) => (typeof x === "string" ? fijn("fr", x) : Array.isArray(x) ? x.map(alles)
    : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, alles(v)])) : x);
  TEKST.fr = alles(TEKST.fr);

  let tekst = TEKST[taal];
  // T("sleutel", ...waarden): een tekst, of een functie die de waarden invult
  function T(sleutel, ...waarden) {
    const t = tekst[sleutel] ?? TEKST.en[sleutel] ?? TEKST.nl[sleutel];
    const uit = typeof t === "function" ? t(...waarden) : t;
    return typeof uit === "string" ? fijn(taal, uit) : uit;
  }
  T.talen = TALEN;
  T.naam = (t) => NAMEN[t];
  T.land = land;
  T.Land = Land;
  T.wereld = 0; // telt op bij elke taalwissel, zodat anderen weten dat ze opnieuw moeten opbouwen
  T.zet = (nieuw) => {
    schrijf(SLEUTEL, nieuw);
    window.Bewaar?.schrijf(SLEUTEL, nieuw);
  };
  // Alles in een andere taal zetten (en onthouden); het scherm opnieuw tekenen doet de aanroeper
  function zetTaal(nieuw) {
    taal = TALEN.includes(nieuw) ? nieuw : "nl";
    tekst = TEKST[taal];
    T.taal = taal;
    T.ook = taal === "nl" ? null : DATA[taal].ook || {}; // andere namen voor het typspel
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

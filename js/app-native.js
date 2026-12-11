/* Alleen in de app (tools/maak-www.js zet dit bestand en capacitor.js in www/index.html).
   - Bewaren: iOS kan de localStorage van een app opruimen als het toestel vol raakt. Daarom gaat elke
     wijziging ook naar Preferences (de eigen opslag van de app), en komt hij daarvandaan terug als
     localStorage leeg is.
   - De terugknop van Android doet hetzelfde als de terugknop in het spel. */
(function () {
  const cap = window.capacitorExports;
  if (!cap || !cap.Capacitor.isNativePlatform()) return;
  // iOS houdt de veilige randen zelf vrij (capacitor.config.json: contentInset automatic), zie css/stijl.css
  if (cap.Capacitor.getPlatform() === "ios") document.documentElement.classList.add("app-ios");
  // Let op: een plugin-object nooit uit een async functie teruggeven of awaiten (het heeft een "then")
  const Voorkeuren = cap.registerPlugin("Preferences");
  const AppPlugin = cap.registerPlugin("App");
  const SLEUTELS = ["vlaggenspel-v1", "vlaggenspel-taal", "vlaggenspel-talen"];
  const lees = (k) => { try { return localStorage.getItem(k); } catch { return null; } };

  window.Bewaar = {
    schrijf(sleutel, waarde) {
      Voorkeuren.set({ key: sleutel, value: waarde }).catch(() => {});
    },
    async herstel() {
      const bewaard = {};
      for (const k of SLEUTELS) bewaard[k] = (await Voorkeuren.get({ key: k })).value;
      // Spelers weg maar wel in de eigen opslag: iOS heeft opgeruimd. Alles terugzetten, ook de taal.
      if (lees(SLEUTELS[0]) === null && bewaard[SLEUTELS[0]] !== null) {
        for (const k of SLEUTELS) if (bewaard[k] !== null) localStorage.setItem(k, bewaard[k]);
        location.replace(location.pathname); // geen reload(): dan vergeet iOS de veilige rand bovenin
        return;
      }
      for (const k of SLEUTELS) {
        const lokaal = lees(k);
        if (lokaal !== null && lokaal !== bewaard[k]) Voorkeuren.set({ key: k, value: lokaal }).catch(() => {});
      }
    }
  };

  AppPlugin.addListener("backButton", () => {
    const knop = document.querySelector(".venster .sluit") || document.querySelector("#app .balk .terug");
    if (knop) knop.click();
    else AppPlugin.minimizeApp();
  });
})();

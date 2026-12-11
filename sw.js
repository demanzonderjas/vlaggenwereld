// Zorgt dat het spel ook zonder internet werkt (alleen via https of localhost).
self.window = self;
importScripts("js/data/countries.js");

const CACHE = "vlaggenwereld-19";
const BESTANDEN = [
  "./", "index.html", "css/stijl.css", "fonts/Fredoka.ttf", "puzzel/banner.js", "manifest.webmanifest",
  "js/data/countries.js", "js/data/countries-en.js", "js/data/countries-de.js", "js/data/countries-fr.js",
  "js/data/countries-es.js", "js/data/countries-it.js", "js/taal.js", "js/data/map.js", "js/projectie.js", "js/opslag.js",
  "js/geluid.js", "js/tekeningen.js", "js/plaatjes.js", "js/kaart.js", "js/app.js", "js/spelling.js", "js/spellen.js",
  "iconen/icoon-180.png", "iconen/icoon-192.png", "iconen/icoon-512.png",
  ...self.VLAG_DATA.LANDEN.map((l) => `vlaggen/${l.code}.svg`)
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BESTANDEN)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((namen) => Promise.all(namen.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// Eerst het internet (zodat updates aankomen), anders de bewaarde kopie.
// "no-cache" laat de browser altijd bij de server navragen of er iets nieuws is.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request.url, { cache: "no-cache" })
      .then((antwoord) => {
        if (antwoord.ok) {
          const kopie = antwoord.clone();
          caches.open(CACHE).then((c) => c.put(e.request, kopie));
        }
        return antwoord;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});

/* Eigen tekeningetjes van alle dieren en al het eten, met een zachte inktlijn.
   Alles staat in een vak van 100 bij 100. */
(function () {
  const INKT = "#3a2d63";
  const WIT = "#fff";

  /* ---------- bouwstenen ---------- */
  const e = (x, y, rx, ry, f, extra = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${extra}/>`;
  const c = (x, y, r, f, extra = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${extra}/>`;
  const p = (d, f, extra = "") => `<path d="${d}" fill="${f}" ${extra}/>`;
  const l = (d, k = INKT, b = 3.2) => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${b}"/>`;
  const z = 'stroke="none"';
  const draai = (hoek, x, y, inhoud) => `<g transform="rotate(${hoek} ${x} ${y})">${inhoud}</g>`;
  const spiegel = (inhoud) => inhoud + `<g transform="matrix(-1 0 0 1 100 0)">${inhoud}</g>`;

  const oog = (x, y, r = 4.2) => c(x, y, r, INKT, z) + c(x + r * 0.35, y - r * 0.35, r * 0.36, WIT, z);
  const ogen = (y = 50, afstand = 15, r = 4.2) => oog(50 - afstand, y, r) + oog(50 + afstand, y, r);
  const wangen = (y = 62, afstand = 25) => spiegel(e(50 - afstand, y, 6, 4, "#ff8fa3", `${z} opacity=".65"`));
  const lach = (y = 70, b = 7) => l(`M${50 - b} ${y}q${b} ${b} ${b * 2} 0`, INKT, 2.8);
  const neus = (y = 62) => p(`M44 ${y}q6-5 12 0q-2 7-6 7t-6-7z`, INKT);

  /* ---------- koppen ---------- */
  const rondeOren = (f, binnen, r = 13, x = 23, y = 27) => spiegel(c(x, y, r, f) + c(x, y, r * 0.5, binnen, z));
  const puntOren = (f, binnen) => spiegel(p("M17 46L18 10q16 6 24 20z", f) + p("M23 34l1-15q9 4 13 12z", binnen, z));
  const blaadOren = (f, binnen, y = 40) => spiegel(draai(-22, 17, y, e(17, y, 15, 8, f) + e(18, y, 8, 3.5, binnen, z)));
  const hoofd = (f, rx = 32, ry = 30, y = 55) => e(50, y, rx, ry, f);
  const snoet = (f, y = 68, rx = 18, ry = 13) => e(50, y, rx, ry, f);
  const neusgaten = (y, a = 7) => spiegel(e(50 - a, y, 2.4, 3.2, INKT, z));

  const beest = (kop, oren, extra = "", gezicht = "") => oren + kop + extra + gezicht;
  const gewoonGezicht = ogen(51, 14) + neus(61) + l("M50 68v4M50 72q-6 5-11 0M50 72q6 5 11 0", INKT, 2.6) + wangen(64, 23);

  const strepen = (k = INKT) => spiegel(l("M20 48l11 3M20 59l10 0M38 28l4 10", k, 4)) + l("M50 25v12", k, 4);
  const stippen = (k = INKT) => [[30, 36], [42, 30], [61, 31], [72, 40], [25, 55], [76, 57], [52, 37]].map(([x, y]) => c(x, y, 3.4, k, z)).join("");

  /* ---------- vogels (kijken naar rechts) ---------- */
  function vogel({ lijf, buik = lijf, vleugel = lijf, snavel = "#ffa62b", vorm = "kort", poot = "#ff8a00", kuif = "", hoofdkleur = lijf, extra = "" }) {
    const snavels = {
      kort: p("M76 32l17 6-17 8z", snavel),
      lang: p("M75 34L98 50l-2 3L72 44z", snavel),
      krom: p("M75 32q22 0 19 26q-4-14-20-14z", snavel),
      haak: p("M74 29q20-1 18 18q-3 4-6-2q-2-5-12-3z", snavel),
      groot: p("M73 26q28-4 26 18q-12 8-27-2z", snavel),
      zak: p("M74 33l24 3q-2 22-26 14z", snavel)
    };
    return l("M42 80v12m-6 1h12M58 80v12m-6 1h12", poot, 4) +
      p("M22 62L4 52q2 14 4 18l17 3z", vleugel) +
      e(45, 63, 28, 21, lijf) + e(52, 70, 17, 11, buik, z) +
      kuif + c(64, 38, 17, hoofdkleur) + snavels[vorm] +
      p("M28 58q16-12 34 0q-6 18-34 0z", vleugel) +
      oog(66, 35, 4) + e(60, 45, 4, 2.8, "#ff8fa3", `${z} opacity=".7"`) + extra;
  }

  const visje = (f, vin) =>
    p("M68 52l26-18q-6 18 0 36z", vin) + p("M36 32q14-16 28-2z", vin) +
    e(44, 52, 32, 23, f) + l("M48 40q8 12 0 25", INKT, 2.6) + oog(28, 47, 5) + l("M15 58q6 5 11 1", INKT, 2.6) +
    c(84, 20, 4, "#bfeaff") + c(91, 10, 2.5, "#bfeaff");

  /* ---------- dieren ---------- */
  const D = {
    panda: () => beest(hoofd(WIT), rondeOren("#332a55", "#332a55", 13, 23, 30),
      spiegel(draai(32, 35, 52, e(35, 52, 9, 12, "#332a55", z))), spiegel(c(37, 50, 4.6, WIT, z) + c(37.6, 50.6, 2.8, INKT, z)) + neus(62) + lach(72, 6) + wangen(66, 24)),
    beer: () => beest(hoofd("#b97a4a"), rondeOren("#b97a4a", "#f0c39a"), snoet("#f0c39a"), gewoonGezicht),
    koala: () => beest(hoofd("#a9b4c9", 29, 29), rondeOren("#a9b4c9", "#ffd6de", 18, 19, 38), "",
      ogen(50, 14) + e(50, 64, 8, 11, INKT) + lach(80, 5) + wangen(65, 21)),
    leeuw: () => Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      return c(+(50 + 31 * Math.cos(a)).toFixed(1), +(54 + 31 * Math.sin(a)).toFixed(1), 12, "#e8842a");
    }).join("") + c(50, 54, 32, "#e8842a", z) + rondeOren("#ffc857", "#ffe3a8", 10, 28, 30) + hoofd("#ffc857", 27, 27) + snoet("#ffe8bd", 68, 16, 11) + gewoonGezicht,
    tijger: () => beest(hoofd("#ff9d2e"), rondeOren("#ff9d2e", "#ffe0c2"), snoet(WIT) + strepen(), gewoonGezicht),
    luipaard: () => beest(hoofd("#ffd166"), rondeOren("#ffd166", "#ffe9b5"), snoet(WIT) + stippen("#8a5a2b"), gewoonGezicht),
    kat: () => beest(hoofd("#d9a066", 32, 28), puntOren("#d9a066", "#ffc2cc") + spiegel(l("M20 12l-3-9", INKT, 4)), snoet(WIT, 68, 15, 11),
      gewoonGezicht + spiegel(l("M24 66l-18-3M25 72l-17 4", INKT, 2.2))),
    hond: () => beest(hoofd("#f2d5a8", 30, 29), "", snoet(WIT) + e(63, 50, 11, 13, "#b5733c", z), gewoonGezicht) +
      spiegel(draai(18, 18, 45, e(18, 48, 10, 21, "#9c5f2e"))),
    dalmatier: () => beest(hoofd(WIT, 30, 29), "", stippen("#332a55"), gewoonGezicht) + spiegel(draai(18, 18, 45, e(18, 48, 10, 21, "#332a55"))),
    wolf: () => beest(hoofd("#9aa5bd"), puntOren("#9aa5bd", "#ffd6de"), p("M20 62q14-10 30 6q16-16 30-6q-6 22-30 22t-30-22z", WIT, z), gewoonGezicht),
    vos: () => beest(p("M15 46q35-30 70 0q-8 34-35 40q-27-6-35-40z", "#ff8c3a"), puntOren("#ff8c3a", "#ffe6d0"),
      p("M18 54q16 2 32 14q16-12 32-14q-10 26-32 31q-22-5-32-31z", WIT, z), ogen(50, 14) + neus(70) + lach(79, 4) + wangen(61, 24)),
    fennek: () => beest(hoofd("#f6d29a", 25, 24, 63), spiegel(p("M28 55Q2 30 12 6q24 8 32 34z", "#f6d29a") + p("M28 44Q14 28 17 15q13 7 18 22z", "#ffc2cc", z)), snoet(WIT, 73, 13, 9),
      ogen(60, 11) + neus(69) + lach(78, 4)),
    aap: () => beest(hoofd("#a9683a", 30, 31), spiegel(c(17, 52, 12, "#a9683a") + c(17, 52, 6, "#f4c59c", z)),
      p("M50 38c-6-10-26-8-24 8c1 5 3 7 4 9c-8 6-6 26 20 27c26-1 28-21 20-27c1-2 3-4 4-9c2-16-18-18-24-8z", "#f4c59c", z),
      ogen(52, 11) + spiegel(c(46, 64, 1.8, INKT, z)) + lach(72, 9) + wangen(65, 18)),
    orang: () => beest(e(50, 56, 37, 31, "#e0742c"), "", p("M30 38q20-12 40 0q10 22-2 34q-18 18-36 0q-12-12-2-34z", "#ffc89a"),
      ogen(50, 11) + spiegel(c(46, 61, 1.8, INKT, z)) + lach(70, 10) + l("M44 22l3-12M52 21l6-10", "#e0742c", 5)),
    gorilla: () => beest(p("M16 62q0-50 34-50t34 50q-6 28-34 28t-34-28z", "#4b4768"), spiegel(c(16, 50, 8, "#4b4768")),
      p("M30 42q12-8 20 2q8-10 20-2q6 14-2 22q4 20-18 20t-18-20q-8-8-2-22z", "#a8a2c0", z),
      ogen(51, 11) + spiegel(e(45, 65, 2.6, 2, INKT, z)) + lach(74, 8)),
    neusaap: () => D.aap() + e(50, 66, 8, 15, "#f0a882"),
    mandril: () => D.aap() + p("M45 46h10l5 26q-10 8-20 0z", "#ff5a5f") + spiegel(l("M38 58l-5 14M43 60l-4 15", "#4f8dff", 3.4)),
    lemur: () => l("M74 80q22-2 20-30", "#c8c4d8", 9) + l("M88 72l9 3M92 62h8M90 53l9-3", INKT, 6) +
      beest(hoofd("#b9b4cc", 27, 27), puntOren("#b9b4cc", WIT), e(50, 60, 20, 20, WIT, z) + spiegel(e(37, 52, 9, 10, "#332a55", z)),
        spiegel(c(38, 51, 5, "#ffb627", z) + c(38, 51, 2.4, INKT, z)) + neus(66) + lach(76, 4)),
    luiaard: () => beest(hoofd("#b99a7c", 33, 31), "", e(50, 57, 25, 21, "#f3e2cc", z) + spiegel(draai(22, 34, 54, e(34, 54, 13, 7, "#7a5a45", z))),
      ogen(53, 15, 3.4) + neus(60) + lach(70, 9) + l("M44 25q4-8 10-6", INKT, 2.6)),
    otter: () => beest(hoofd("#8d5a3b", 33, 28), rondeOren("#8d5a3b", "#d9a983", 8, 22, 33), e(50, 68, 24, 15, "#f0d4b4", z),
      ogen(50, 14) + neus(59) + lach(68, 7) + spiegel(l("M30 66l-18-2M31 72l-16 5", INKT, 2))),
    hamster: () => beest(hoofd("#f4b55f", 34, 29), rondeOren("#f4b55f", "#ffc2cc", 10, 24, 30), spiegel(e(32, 68, 17, 13, WIT, z)),
      ogen(51, 13) + neus(60) + `<rect x="45" y="70" width="10" height="9" rx="2" fill="#fff"/>` + l("M50 70v9", INKT, 2) + wangen(64, 26)),
    capibara: () => rondeOren("#b9854f", "#7a5230", 7, 28, 27) + `<rect x="19" y="27" width="62" height="58" rx="24" fill="#b9854f"/>` +
      ogen(46, 17, 3.6) + e(50, 70, 21, 13, "#8f623a", z) + neusgaten(66, 8) + lach(74, 6),
    bever: () => beest(hoofd("#a5673f", 32, 29), rondeOren("#a5673f", "#e8b48c", 9, 25, 30), snoet("#e8c4a0", 68, 20, 13),
      ogen(49, 14) + neus(58) + `<rect x="42" y="70" width="8" height="14" rx="2" fill="#fff"/><rect x="50" y="70" width="8" height="14" rx="2" fill="#fff"/>` + wangen(60, 25)),
    koe: () => beest(hoofd(WIT, 28, 31, 52), p("M32 24q-10-4-8-16q6 10 16 9zM68 24q10-4 8-16q-6 10-16 9z", "#f2d38a") + blaadOren(WIT, "#ffc2cc"),
      p("M60 24q20 4 17 28q-17 2-20-12z", "#4b4768", z), ogen(48, 13) + e(50, 74, 24, 15, "#ffb3c0") + neusgaten(72, 9) + lach(80, 5)),
    paard: () => puntOren("#b9713f", "#f0c39a") + e(50, 52, 24, 32, "#b9713f") + p("M38 22q8 14 12 4q6 12 14-2q-12-14-26-2z", "#5a3720") +
      e(50, 74, 21, 16, "#e9bd95") + ogen(46, 13) + neusgaten(72, 8) + lach(80, 5),
    eenhoorn: () => puntOren(WIT, "#ffc2cc") + p("M44 24L50 2l6 22z", "#ffd23f") + l("M46 18l8-3M45 22l10-4", "#e59a00", 2) + e(50, 52, 24, 30, WIT) +
      p("M30 30q14-16 34-4q-16 0-16 10q-8-6-18-6z", "#c58bff") + spiegel(p("M28 34q-16 14-6 34q2-14 10-18z", "#ff9ecb")) +
      e(50, 74, 20, 14, "#ffd9e6") + l("M33 50q5 5 10 0M57 50q5 5 10 0", INKT, 3) + neusgaten(72, 7) + lach(79, 4) + wangen(60, 18),
    zebra: () => puntOren(WIT, "#ffc2cc") + e(50, 52, 24, 32, WIT) + spiegel(l("M28 40l12 4M27 52l11 1M36 26l7 9", INKT, 4.5)) +
      p("M40 22q10-14 20 0q-10 6-20 0z", "#332a55") + e(50, 74, 20, 15, "#5d5480") + ogen(48, 12) + neusgaten(73, 7),
    geit: () => p("M34 30Q18 4 6 16q14 0 20 22zM66 30Q82 4 94 16q-14 0-20 22z", "#d8b377") + blaadOren("#e8e1d6", "#ffc2cc", 46) +
      e(50, 54, 23, 30, "#f6f1e8") + p("M42 82q8 20 16 0z", "#cfc4b2") + ogen(49, 11) + snoet("#ffd9c9", 70, 13, 9) + neusgaten(68, 5) + lach(73, 4),
    schaap: () => [[28, 32], [42, 24], [58, 24], [72, 32], [80, 47], [20, 47], [24, 62], [76, 62]].map(([x, y]) => c(x, y, 13, "#fbf7ee")).join("") +
      c(50, 48, 28, "#fbf7ee", z) + spiegel(p("M26 42q-22-6-18 16q6 12 14 0q4-10-6-8", "#d8a55c")) + e(50, 62, 20, 24, "#f3cfae") +
      ogen(56, 10) + neus(67) + lach(76, 5),
    hert: () => l("M34 30Q22 20 22 4M26 18l-12-6M23 11l9-7M66 30q12-10 12-26M74 18l12-6M77 11l-9-7", "#a57a3c", 5) +
      blaadOren("#c98a52", "#ffd6c2", 40) + e(50, 56, 23, 29, "#c98a52") + snoet("#f6dcc0", 70, 15, 12) + ogen(50, 11) + neus(66) + lach(76, 4) + wangen(62, 17),
    oryx: () => p("M38 30L24 2l7-1 15 27zM62 30L76 2l-7-1-15 27z", "#5a4a6e") + blaadOren(WIT, "#ffc2cc", 42) + e(50, 56, 23, 29, "#fbf6ee") +
      spiegel(p("M34 40q8 14 6 30l-9-8z", "#8a5a3a", z)) + ogen(51, 11) + snoet("#f0ded0", 72, 13, 10) + neus(68) + lach(77, 4),
    eland: () => spiegel(p("M36 32Q8 34 5 12q7 8 11 4q-4-10 2-12q3 10 9 9q0-8 7-9q-1 14 10 20z", "#e0b56a")) +
      blaadOren("#8b5a3c", "#d9a983", 46) + e(50, 54, 21, 27, "#8b5a3c") + e(50, 75, 22, 17, "#b98461") + ogen(48, 11) + neusgaten(73, 9) + lach(83, 5),
    bizon: () => spiegel(p("M28 36Q8 34 12 14q4 14 22 13z", "#f0e2c4")) + e(50, 52, 34, 32, "#6b4630") + c(50, 34, 18, "#4c3020", z) +
      p("M32 50q18-12 36 0q2 30-18 36q-20-6-18-36z", "#a5714c") + ogen(55, 11) + e(50, 74, 13, 8, "#5c3b28", z) + neusgaten(73, 6) + p("M44 84l6 12 6-12z", "#4c3020"),
    buffel: () => l("M34 34Q4 34 8 8M66 34q30 0 26-26", "#d9cbb0", 8) + blaadOren("#6d6a86", "#c9a7b8", 46) + e(50, 54, 25, 30, "#6d6a86") +
      e(50, 72, 21, 15, "#a8a2c0") + ogen(48, 12) + neusgaten(70, 8) + lach(78, 5),
    jak: () => spiegel(p("M30 32Q4 30 10 6q6 16 26 16z", "#efe3c8")) + e(50, 54, 32, 34, "#4a3550") +
      p("M28 34q8 18 14 4q8 16 14 0q8 14 16-4q-20-22-44 0z", "#2f2138", z) + snoet("#c9a48a", 70, 18, 13) + spiegel(c(37, 51, 5.5, WIT, z) + c(37.5, 51, 3.2, INKT, z)) + neusgaten(68, 7) + lach(75, 5),
    olifant: () => spiegel(e(19, 46, 19, 27, "#a9b9d6") + e(21, 47, 11, 18, "#ffc7d4", z)) + e(50, 46, 27, 28, "#b9c8e2") +
      p("M41 58q0 26-12 28q-6 6 2 9q22 2 22-20l6-17z", "#b9c8e2") + ogen(44, 13) + spiegel(p("M38 66q-4 10-12 9q8 6 15-2z", WIT)) + wangen(55, 20),
    neushoorn: () => blaadOren("#a3a8bd", "#d9b8c6", 30) + e(50, 54, 29, 32, "#b6bbce") + p("M40 66L50 30l10 36q-10 8-20 0z", "#f4ead2") +
      p("M44 40l6-14 6 14z", "#f4ead2") + ogen(50, 20, 3.6) + neusgaten(76, 13) + lach(82, 8),
    nijlpaard: () => rondeOren("#a98bc0", "#ffc2d4", 9, 28, 22) + e(50, 46, 28, 27, "#b99bd0") + e(50, 70, 37, 22, "#cdb2e2") +
      ogen(40, 13) + spiegel(e(34, 62, 4, 5, "#7b5a94", z)) + l("M28 77q22 12 44 0", INKT, 3) + `<rect x="35" y="79" width="7" height="8" rx="2" fill="#fff"/><rect x="58" y="79" width="7" height="8" rx="2" fill="#fff"/>`,
    giraf: () => spiegel(l("M40 26V9", "#c98a2e", 5) + c(40, 8, 5, "#8a5a2b")) + blaadOren("#ffd04a", "#ffe9a8", 34) + e(50, 54, 22, 31, "#ffd04a") +
      [[38, 34, 5], [62, 32, 4], [67, 52, 5], [33, 55, 4]].map(([x, y, r]) => c(x, y, r, "#c9781f", z)).join("") +
      snoet("#ffe6b3", 73, 17, 13) + ogen(49, 11) + neusgaten(71, 6) + lach(79, 5),
    okapi: () => spiegel(l("M40 26V11", "#5a3722", 5)) + blaadOren("#7a4a32", "#d9a983", 32) + e(50, 54, 23, 31, "#7a4a32") +
      e(50, 46, 14, 18, "#e9dccd", z) + snoet("#f2e8dc", 73, 16, 13) + ogen(49, 11) + neus(70) + lach(79, 4) + spiegel(l("M28 80l14 4M30 88l14 3", WIT, 4)),
    kameel: () => rondeOren("#d9a45c", "#f6d5a8", 8, 30, 26) + p("M38 30q12-18 24 0z", "#b9803e") + e(50, 50, 23, 26, "#e5b56f") +
      e(50, 72, 22, 18, "#f3d4a3") + l("M33 44q5-5 11 0M56 44q6-5 11 0", INKT, 2.6) + ogen(50, 12, 3.8) + neusgaten(68, 8) + l("M50 72v8M38 80q12 8 24 0", INKT, 2.8),
    lama: () => spiegel(p("M34 30Q28 4 40 4q6 12 6 24z", "#f6ecd8") + p("M37 24q-3-14 3-16q2 8 2 16z", "#ffc2cc", z)) + e(50, 56, 25, 31, "#fbf4e4") +
      c(42, 27, 8, "#fbf4e4", z) + c(52, 24, 9, "#fbf4e4", z) + c(60, 28, 8, "#fbf4e4", z) + snoet("#ecd5b5", 70, 15, 13) + ogen(52, 12) + neus(64) + l("M50 70v5M43 77q7 5 14 0", INKT, 2.6) + wangen(64, 20),
    varken: () => puntOren("#ffadc0", "#ff8aa5") + hoofd("#ffbccb") + e(50, 65, 16, 12, "#ff93ab") + neusgaten(65, 6) + ogen(48, 15) + lach(81, 6) + wangen(63, 25),
    kangoeroe: () => spiegel(draai(-22, 28, 24, e(28, 24, 9, 22, "#d68a4c") + e(28, 24, 4.5, 15, "#ffc9ad", z))) + e(50, 60, 24, 28, "#d68a4c") +
      e(50, 72, 16, 14, "#f6d3b0", z) + ogen(54, 12) + neus(66) + lach(76, 5) + wangen(66, 19),
    egel: () => p("M10 70l2-14-8-5 11-6-5-11 13-1-1-12 12 5 4-12 9 9 8-11 7 12 11-7 2 13 13-2-4 12 12 4-9 9 7 10-11 3z", "#8a5a3a") +
      e(50, 64, 26, 22, "#f3d3ac") + ogen(60, 11) + neus(69) + lach(79, 4) + wangen(70, 19),
    vleermuis: () => spiegel(p("M38 48Q20 22 2 34q8 4 6 14q10-4 12 8q10-6 18 6z", "#7a5aa8")) + puntOren("#5f467f", "#ffc2cc") + e(50, 58, 20, 22, "#6f5291") +
      ogen(54, 9) + neus(62) + p("M43 70q7 7 14 0l-3 6-2-4-2 4-2-4-2 4z", WIT, `stroke-width="1.6"`),
    dolfijn: () => p("M8 62Q16 24 56 26q26 2 34 24l10 2q-4 8-14 7q-10 16-34 15q-26 0-36 6l-8 14q-6-8-2-18q-10 2-14-4q8-8 16-4z", "#5bb6f0") +
      p("M50 27q2-18 18-20q-5 10-2 23z", "#3f9ddb") + p("M30 66q30 10 56-8q-8 18-36 16q-14 0-20-8z", "#d9f1ff", z) + oog(74, 47, 4.4) + l("M80 57q8 1 13-3", INKT, 2.4),
    haai: () => p("M4 30q14 8 20 22q-6 12-18 22q20 0 30-12q34 22 62-8q-20-32-62-14Q24 30 4 30z", "#8fa9c9") + p("M46 37q4-22 22-27q-6 14-1 29z", "#738fb3") +
      p("M38 62q30 14 54-6q-24 4-54 6z", WIT, z) + oog(76, 47, 4.2) + l("M66 64q12 2 20-6", INKT, 2.6) + l("M72 65l2 4 3-5 3 3 2-5", INKT, 1.8) + l("M56 46v14M61 45v14", INKT, 2.2),
    walvishaai: () => D.haai() + [[28, 50], [40, 44], [50, 52], [38, 56], [62, 44], [22, 44]].map(([x, y]) => c(x, y, 2.8, WIT, z)).join(""),
    walvis: () => p("M8 58q0-30 40-30q32 0 36 26l12-14q8 4 2 18q-6 26-48 26Q10 84 8 58z", "#4f8dd6") + p("M12 66q22 18 62 4q-12 16-34 14q-20-2-28-18z", "#cfe6ff", z) +
      oog(28, 54, 4.6) + l("M14 66q10 6 18 2", INKT, 2.6) + l("M42 26q0-12-12-12M42 26q2-14 14-12", "#7fd3ff", 4.5),
    vis: () => visje("#ffa94d", "#ff7a3d"),
    tropischevis: () => visje("#ffd43b", "#4f8dff") + l("M36 32q10 20 0 40M58 34q8 18 0 36", "#4f8dff", 6),
    krokodil: () => spiegel(c(33, 32, 12, "#5cbf5a")) + `<rect x="24" y="34" width="52" height="56" rx="24" fill="#5cbf5a"/>` +
      e(50, 74, 29, 18, "#74d36f") + ogen(31, 17, 4.6) + neusgaten(66, 8) + l("M24 76q26 12 52 0", INKT, 3) + p("M30 79l4 6 4-4 4 6 4-5 4 5 4-5 4 5 4-6 4 4 4-6", WIT, `stroke-width="2"`),
    hagedis: (k = "#7fc94f", d = "#5aa636") => l("M30 66Q4 72 10 46q6-12 14-2", k, 9) + spiegel(l("M38 50l-16-8m0 0l-2-7m2 7l-8-1M38 70l-16 10m0 0l-1 7m1-7l-8 0", d, 5)) +
      e(50, 60, 17, 26, k) + c(50, 30, 18, k) + spiegel(c(39, 24, 7, WIT) + c(39, 24, 3.6, INKT, z)) + lach(37, 7) + [[50, 52], [44, 64], [56, 70]].map(([x, y]) => c(x, y, 3.4, d, z)).join(""),
    leguaan: () => D.hagedis("#35cf7a", "#1f9a58") + l("M40 54h20M38 66h24", WIT, 4),
    axolotl: () => spiegel(l("M24 46Q8 40 6 26M23 55L4 54M25 63q-14 4-18 18", "#ff6f91", 7)) + e(50, 56, 31, 26, "#ffc1d0") + ogen(52, 17, 4) + l("M34 66q16 12 32 0", INKT, 3) + wangen(64, 21),
    olm: () => l("M68 66q28 6 22-26", "#ffd3c4", 11) + spiegel(l("M22 46q-12-6-12-18M22 54L8 54", "#ff7a7a", 6)) + e(48, 58, 30, 21, "#ffe0d2") + l("M36 54h6M56 54h6", INKT, 3) + lach(64, 8) + wangen(63, 19),
    schildpad: () => e(26, 76, 9, 8, "#8fd16a") + e(58, 78, 9, 8, "#8fd16a") + p("M8 68q2-42 34-42t34 42z", "#3f9f5c") + l("M28 40l14-6 15 7-3 16-20 2zM28 40L14 54M57 41l13 14M34 59l-6 9M54 57l7 11", "#9be08f", 3) +
      c(80, 52, 15, "#8fd16a") + oog(84, 48, 3.8) + l("M79 59q6 4 12-1", INKT, 2.4),
    kikker: () => spiegel(c(30, 32, 14, "#6fd04f") + c(30, 31, 8, WIT, z) + c(31, 32, 4.6, INKT, z)) + e(50, 62, 36, 26, "#6fd04f") + e(50, 74, 22, 11, "#c9f2a8", z) +
      l("M28 60q22 18 44 0", INKT, 3.4) + wangen(64, 27),
    goudkikker: () => D.kikker().replaceAll("#6fd04f", "#ffd21f").replaceAll("#c9f2a8", "#ffeb8a"),
    slang: () => l("M18 82q36 14 60-2q10-14-14-16q-36-2-30-18q6-12 28-8", "#8a6a3a", 15) + l("M20 82q36 12 56-2M64 63q-30-1-29-16", "#e9c46a", 5) +
      e(70, 36, 17, 13, "#a8834a") + oog(68, 33, 3.6) + oog(78, 34, 3.6) + l("M87 40l9 3m0 0l3-3m-3 3l2 4", "#ff4d6d", 2.6),
    schorpioen: () => l("M62 70q30-2 24-34q-4-16-18-14", "#d98a2b", 10) + p("M68 22l-12 2 8 10z", "#8a4b23") + spiegel(l("M36 62l-18 4-4 10M38 72l-14 10M36 52L18 48", "#b96f1f", 4.5)) +
      spiegel(c(24, 34, 10, "#e9a13b") + p("M18 26l7 9 6-10z", "#fff4dc", `stroke-width="2"`) + l("M32 40l8 10", "#d98a2b", 6)) + e(50, 64, 18, 22, "#e9a13b") + ogen(56, 7, 3.6) + lach(65, 5),
    krab: () => spiegel(l("M30 64L12 70l-4 12M32 72L18 84M30 54L16 50", "#e8553d", 5) + c(20, 30, 13, "#ff6b52") + p("M12 20l8 12 7-13z", "#fff3e0", `stroke-width="2"`) + l("M28 40l8 12", "#ff6b52", 7)) +
      e(50, 64, 28, 21, "#ff6b52") + spiegel(l("M42 46v-10", INKT, 3) + c(42, 34, 6, WIT) + c(42, 34, 3, INKT, z)) + lach(66, 9) + wangen(65, 19),
    kwal: () => l("M30 56q-8 14 2 24t-2 16M44 60q-6 14 2 22t-2 14M58 60q8 14-2 22t2 14M70 56q8 14-2 24t2 16", "#ffb02e", 5) +
      p("M16 56q0-42 34-42t34 42q-6 8-11 0q-6 9-12 0q-6 9-11 0q-6 9-12 0q-6 9-11 0q-5 8-11 0z", "#ffd257") + ogen(40, 12) + lach(47, 6) + wangen(48, 21),
    oester: () => p("M10 54q4-38 40-38t40 38q-40-14-80 0z", "#c9b8d8") + l("M50 18v26M32 23l8 23M68 23l-8 23", "#9a86b0", 2.6) +
      p("M10 64q40 14 80 0q-6 24-40 24T10 64z", "#a994c2") + c(50, 58, 14, "#fdfbff") + c(45, 53, 4, "#d9f1ff", z) + ogen(60, 6, 2.6) + lach(65, 3),
    octopus: () => l("M28 60q-14 10-16 24t10 8M38 66q-8 14-2 26M50 68q4 14-2 26M62 66q10 12 2 26M72 60q14 10 16 24t-10 8", "#ff7aa8", 9) +
      e(50, 44, 30, 30, "#ff8fb8") + ogen(44, 12, 5) + lach(56, 6) + wangen(54, 21),
    vlinder: () => spiegel(p("M48 48Q24 6 8 22t14 36q-18 6-8 24t34-14z", "#4fb3ff") + c(24, 30, 6, "#ffd23f", z) + c(24, 70, 4.5, WIT, z)) +
      e(50, 56, 7, 26, "#3a2d63") + c(50, 30, 11, "#ffcf9e") + oog(46, 29, 2.6) + oog(54, 29, 2.6) + lach(34, 3) + l("M46 20q-4-12-12-12M54 20q4-12 12-12", INKT, 2.6),
    uil: () => puntOren("#9a6b47", "#c99a72") + e(50, 57, 32, 33, "#a8754f") + e(50, 72, 20, 17, "#f2d9b8", z) + spiegel(c(36, 46, 14, WIT) + c(37, 47, 7, INKT, z) + c(39, 44, 2.6, WIT, z)) +
      p("M44 56h12l-6 11z", "#ffa62b") + l("M42 72q4 4 8 0t8 0M46 80q4 4 8 0", "#b9855c", 2.4),

    /* vogels */
    vogel: () => vogel({ lijf: "#5bb6f0", buik: "#fff4d6", vleugel: "#3f8fd6" }),
    nachtegaal: () => vogel({ lijf: "#b5794a", buik: "#f2dcc0", vleugel: "#8f5c35" }),
    zwaluw: () => vogel({ lijf: "#2f4a9c", buik: WIT, vleugel: "#24387a", snavel: "#3a2d63", hoofdkleur: "#2f4a9c", extra: c(70, 47, 6, "#e8553d", z) }),
    kwikstaart: () => l("M24 64L2 44", "#3a3a55", 6) + vogel({ lijf: "#c9d0dd", buik: WIT, vleugel: "#6d7488", snavel: "#3a2d63", hoofdkleur: WIT, extra: p("M50 30q14-14 30 0z", "#3a3a55") }),
    grutto: () => vogel({ lijf: "#e08a4a", buik: "#f8e1c4", vleugel: "#9a6b45", snavel: "#ffb057", vorm: "lang", poot: "#5a4a3a" }),
    ibis: () => vogel({ lijf: "#ff4d3d", vleugel: "#d9301f", snavel: "#8a2c22", vorm: "krom", poot: "#d9301f" }),
    hop: () => vogel({ lijf: "#f0a95c", buik: "#ffd9a8", vleugel: "#4a3f55", snavel: "#5a4a3a", vorm: "lang", kuif: p("M56 26l-8-18 12 10 0-17 8 16 8-13 0 18z", "#f0a95c"), extra: l("M34 58l22 2M36 66l18 2", WIT, 3.5) }),
    condor: () => vogel({ lijf: "#3d3654", buik: "#5a5175", vleugel: "#28223c", snavel: "#f2dcb0", vorm: "haak", hoofdkleur: "#e8968a", extra: e(54, 52, 13, 6, WIT) }),
    adelaar: () => vogel({ lijf: "#8a5530", buik: "#a86c40", vleugel: "#6b3f22", snavel: "#ffc02e", vorm: "haak", hoofdkleur: WIT }),
    haan: () => l("M24 60Q2 52 6 30M26 56Q8 38 18 20", "#2f8f6c", 8) + vogel({ lijf: "#e8622f", buik: "#ffa04d", vleugel: "#b23b2a", kuif: p("M52 26q-2-16 9-10q2-12 11-4q10-2 7 14z", "#e8323c"), extra: p("M72 48q10 6 4 14q-8-2-4-14z", "#e8323c") }),
    papegaai: () => l("M24 66L6 92", "#2f8bff", 8) + vogel({ lijf: "#2fbf71", buik: "#ffd23f", vleugel: "#1f9a8a", snavel: "#f4ead2", vorm: "haak", poot: "#6b6b80" }),
    ara: () => l("M24 66L6 92", "#2f8bff", 8) + vogel({ lijf: "#f0403a", buik: "#ffd23f", vleugel: "#2f8bff", snavel: "#f4ead2", vorm: "haak", poot: "#6b6b80" }),
    toekan: () => vogel({ lijf: "#302a48", buik: "#ffe14d", vleugel: "#221d36", snavel: "#7ed957", vorm: "groot", poot: "#4f8dff", extra: l("M84 30q10 3 13 12", "#ff7a2e", 6) }),
    papegaaiduiker: () => vogel({ lijf: "#343052", buik: WIT, vleugel: "#252140", snavel: "#ff7a2e", vorm: "groot", extra: c(65, 37, 10, WIT, z) + oog(67, 35, 4) + l("M83 29q-3 9 0 18", "#ffd23f", 4) }),
    pelikaan: () => vogel({ lijf: WIT, buik: "#f1eef8", vleugel: "#c9c4da", snavel: "#ffc94d", vorm: "zak", kuif: l("M56 26q-8-10-16-6M62 22q-4-10-12-12", "#c9c4da", 4) }),
    ooievaar: () => vogel({ lijf: WIT, buik: "#f1eef8", vleugel: "#3a3554", snavel: "#ff5a3d", vorm: "lang", poot: "#ff5a3d" }),
    duif: () => vogel({ lijf: "#b9bfd8", buik: "#e6e9f5", vleugel: "#8f96b8", snavel: "#f0a868", extra: e(56, 52, 9, 5, "#8fe0c0", z) }),
    dodo: () => vogel({ lijf: "#a9a6c4", buik: "#d6d3e8", vleugel: "#8a86aa", snavel: "#f2c766", vorm: "haak", poot: "#e5a83a", kuif: l("M60 22q-2-12-10-12M66 21q6-12 14-8", "#d6d3e8", 5) }),
    kiwi: () => l("M38 76v15m-6 1h12M56 76v15m-6 1h12", "#d9a45c", 5) + e(42, 58, 32, 25, "#9a6b45") + c(66, 46, 15, "#9a6b45") + l("M78 50q16 8 18 30", "#f0c79a", 5) + oog(68, 43, 3.8) +
      l("M22 52l10 6M30 66l11 4M38 46l9 5M48 64l9 3", "#6f4a2e", 2.6),
    zwaan: () => p("M6 62q6-6 18-8q20-26 44-8q12 34-24 34Q14 82 6 62z", WIT) + l("M62 58Q86 46 70 30q-8-14 8-18", INKT, 14) + l("M62 58Q86 46 70 30q-8-14 8-18", WIT, 8) +
      c(80, 15, 9, WIT) + p("M86 12l12 6-11 4z", "#ff8a2e") + oog(81, 13, 2.8) + p("M24 60q16-12 34 2q-10 14-34-2z", "#eef0fa") + l("M4 86q10-6 20 0t20 0t20 0t20 0", "#7fd3ff", 4),
    pinguin: () => spiegel(draai(26, 22, 58, e(22, 60, 8, 22, "#3a3554"))) + e(50, 54, 29, 38, "#3a3554") + p("M50 34c-7-9-22-5-20 9c1 6-4 10-4 22q2 24 24 24t24-24c0-12-5-16-4-22c2-14-13-18-20-9z", WIT, z) +
      ogen(42, 10) + p("M43 49h14l-7 10z", "#ffa62b") + e(39, 91, 10, 5, "#ffa62b") + e(61, 91, 10, 5, "#ffa62b") + wangen(52, 17),
    flamingo: () => l("M44 62v32M54 62l8 18-8 6", "#ff7f9f", 3.6) + e(42, 54, 25, 17, "#ff8fb0") + l("M56 50q24-6 12-24q-8-14 4-18", INKT, 13) + l("M56 50q24-6 12-24q-8-14 4-18", "#ff8fb0", 7.5) +
      c(73, 13, 9, "#ff8fb0") + p("M79 10q16 2 14 18q-6-8-14-6z", "#3a2d63") + oog(74, 11, 2.8) + p("M26 52q16-10 32 2q-10 13-32-2z", "#ff6f96"),
    pauw: () => [[12, 52], [17, 32], [31, 18], [50, 12], [69, 18], [83, 32], [88, 52]].map(([x, y]) => l(`M50 66L${x} ${y}`, "#1f9a6c", 7) + c(x, y, 10, "#2fbf8a") + c(x, y, 5, "#2f6fe0", z) + c(x, y, 2, "#ffd23f", z)).join("") +
      l("M44 86v10M56 86v10", "#d9a45c", 4) + e(50, 70, 15, 20, "#2f6fe0") + c(50, 46, 11, "#2f6fe0") + oog(46, 45, 2.8) + oog(55, 45, 2.8) + p("M46 50h8l-4 7z", "#ffc94d") + l("M50 35v-8M45 36l-3-7M55 36l3-7", "#2f6fe0", 2.6)
  };

  /* ---------- eten ---------- */
  const bord = (y = 76, k = WIT) => e(50, y, 44, 14, k) + e(50, y - 2, 31, 8, "#e8ecf8", z);
  function kom(inhoud, vulling = "", schaal = "#ff6b5e", rand = "#ffd23f") {
    return e(50, 46, 40, 14, inhoud) + vulling + p("M10 46q40 22 80 0q-2 36-26 42H36Q12 82 10 46z", schaal) + l("M17 64q33 14 66 0", rand, 4.5);
  }
  const stoom = l("M36 28q-7-8 0-15M52 26q-7-8 0-15M68 28q-7-8 0-15", "#a9b4d0", 3.4);
  const brokjes = (lijst) => lijst.map(([x, y, r, k]) => c(x, y, r, k, `stroke-width="2"`)).join("");
  const blad = (x, y, hoek, k = "#5cbf5a") => draai(hoek, x, y, p(`M${x - 14} ${y}q14-14 28 0q-14 14-28 0z`, k) + l(`M${x - 12} ${y}h22`, "#2f8a3e", 2));

  const E = {
    kaas: () => p("M10 46L64 20q26 8 26 34z", "#ffe27a") + p("M10 46l80 8v26l-80-8z", "#ffc93c") + c(34, 62, 6, "#e5a51f", z) + c(62, 69, 8, "#e5a51f", z) + c(78, 60, 3.5, "#e5a51f", z) + e(52, 38, 8, 4, "#e5b52f", z),
    friet: () => [[24, 20, -16], [36, 10, -7], [49, 14, 2], [61, 9, 9], [73, 21, 18]].map(([x, y, h]) => draai(h, x, y + 22, `<rect x="${x - 5}" y="${y}" width="11" height="48" rx="3" fill="#ffd54a"/>`)).join("") +
      p("M18 46q32 18 64 0l-10 44H28z", "#ff5a4f") + l("M26 66q24 10 48 0", WIT, 6),
    brezel: () => l("M50 78C14 78 8 32 30 24s32 26 34 40M50 78c36 0 42-46 20-54S38 50 36 64", INKT, 17) + l("M50 78C14 78 8 32 30 24s32 26 34 40M50 78c36 0 42-46 20-54S38 50 36 64", "#d1863c", 11) +
      brokjes([[28, 30, 2.4, WIT], [22, 52, 2.4, WIT], [50, 77, 2.4, WIT], [76, 54, 2.4, WIT], [72, 31, 2.4, WIT]]),
    croissant: () => p("M8 70q4-14 14-14l8 18q-10 8-22-4zM92 70q-4-14-14-14l-8 18q10 8 22-4z", "#d98a32") + p("M22 56q6-16 18-14l2 34q-8 4-12-2zM78 56q-6-16-18-14l-2 34q8 4 12-2z", "#eaa548") + p("M38 42q12-12 24 0l-4 34q-8 5-16 0z", "#f6bd5e"),
    pizza: () => p("M50 92L12 28q38-20 76 0z", "#ffd257") + p("M10 28q40-24 80 0l-5 9q-35-18-70 0z", "#d98a32") + brokjes([[38, 42, 8, "#e8453a"], [63, 45, 8, "#e8453a"], [50, 63, 7, "#e8453a"]]) + brokjes([[52, 36, 3, "#2fbf71"], [37, 58, 3, "#2fbf71"]]),
    paella: () => l("M10 56H2M90 56h8", "#6d6a86", 7) + e(50, 56, 42, 28, "#5d5878") + e(50, 54, 35, 22, "#ffc93c") + brokjes([[34, 46, 4, "#2fbf71"], [62, 62, 4, "#2fbf71"], [45, 66, 3.5, "#e8453a"], [70, 48, 3.5, "#e8453a"]]) + l("M38 58q4-12 14-6M56 46q10-4 12 6", "#ff7a5c", 6),
    gebakkenvis: () => bord(68) + `<g transform="translate(8 6) scale(.86)">${visje("#c9d8ee", "#93a9cf")}</g>` + c(78, 74, 10, "#ffe14d") + l("M78 66v16M70 74h16M72 68l12 12M84 68L72 80", WIT, 1.6),
    chocola: () => draai(-12, 50, 50, `<rect x="24" y="10" width="52" height="80" rx="7" fill="#7a4326"/>` + [0, 1, 2].map((r) => [0, 1].map((k) => `<rect x="${30 + k * 21}" y="${16 + r * 17}" width="18" height="14" rx="3" fill="#9c5c36" stroke-width="2"/>`).join("")).join("") + p("M20 60h60v32q-30 6-60 0z", "#ff5a7a") + l("M24 72h52", "#ffd23f", 5)),
    taart: () => p("M10 52L60 28l30 22-50 14z", "#7a4326") + p("M10 52l30 12v24L10 74z", "#c98a52") + p("M40 64l50-14v24L40 88z", "#b5733c") + l("M41 76l48-14M11 63l28 12", "#ff6b8a", 5) + c(54, 38, 8, "#e8323c") + l("M54 30q2-10 10-12", "#2f8a3e", 3),
    boterham: () => bord(78) + p("M18 40q-8-20 14-22h36q22 2 14 22v34H18z", "#d9a05c") + p("M24 42q-6-16 10-18h32q16 2 10 18v26H24z", "#f6dcae", z) + blad(36, 48, -20) + c(62, 46, 9, "#e8453a") + c(50, 58, 10, WIT) + c(50, 58, 4, "#ffc93c", z),
    wafel: () => [0, 72, 144, 216, 288].map((h) => draai(h, 50, 52, p("M50 52C24 40 24 8 40 10q8 1 10 10q2-9 10-10c16-2 16 30-10 42z", "#f2b552"))).join("") + c(50, 52, 9, "#d98a32") + l("M36 24l16 12M62 24L48 36", "#c47a24", 2.4),
    pannenkoek: () => bord(80) + [72, 62, 52].map((y) => e(50, y, 34, 11, "#e9a94b")).join("") + e(50, 44, 34, 11, "#f6c566") + p("M30 40q18-12 40 0q2 14-6 14t-6-8q-4 16-12 12t-4-10q-12 2-12-8z", "#c9561f") + `<rect x="43" y="32" width="14" height="10" rx="3" fill="#ffe680"/>`,
    gehaktballen: () => bord(74) + brokjes([[32, 62, 14, "#a5602f"], [58, 66, 14, "#a5602f"], [46, 44, 14, "#b86d38"]]) + brokjes([[72, 46, 5, "#e8323c"], [80, 56, 5, "#e8323c"], [68, 58, 4, "#e8323c"]]) + blad(24, 38, -30),
    bessen: () => blad(30, 24, -35) + blad(68, 22, 30) + [[36, 46], [62, 42], [50, 68], [26, 70], [74, 66]].map(([x, y]) => c(x, y, 15, "#5a67d8") + l(`M${x - 4} ${y - 4}l4 3 4-3M${x} ${y - 6}v6`, "#2f3270", 2.4) + c(x - 6, y + 5, 3, "#aab4ff", z)).join(""),
    frambozen: () => blad(38, 18, -30) + blad(64, 18, 30) + [[38, 36], [52, 34], [64, 40], [32, 49], [46, 48], [60, 52], [70, 52], [38, 61], [52, 62], [64, 65], [46, 74], [56, 76]].map(([x, y]) => c(x, y, 9, "#ef3f6b", `stroke-width="2.4"`) + c(x - 3, y - 3, 2, "#ffb0c4", z)).join(""),
    yoghurt: () => p("M22 34h56l-8 56H30z", WIT) + p("M18 28h64v10H18z", "#4f8dff") + p("M28 52h44l-3 24H31z", "#bfe3ff", z) + c(50, 64, 8, "#ff6b8a") + c(42, 24, 10, WIT) + c(56, 21, 12, WIT) + l("M68 22L86 4", "#c9d0dd", 7),
    melk: () => p("M28 30l10-18h24l10 18v60H28z", WIT) + p("M28 46h44v28H28z", "#7fd3ff") + p("M38 12h24v10H38z", "#4f8dff") + c(50, 60, 9, WIT) + l("M28 30h44", INKT, 3),
    aardappel: () => draai(-18, 40, 56, e(40, 56, 28, 22, "#d9a85c")) + draai(14, 66, 66, e(66, 66, 23, 19, "#e8bc72")) + brokjes([[28, 50, 2, "#9a6b30"], [46, 64, 2, "#9a6b30"], [40, 42, 2, "#9a6b30"], [72, 60, 2, "#9a6b30"], [62, 76, 2, "#9a6b30"]]),
    knoedels: () => bord(76) + ["translate(-18 6)", "translate(20 8)", "translate(1 -14)"].map((t) => `<g transform="${t}">${p("M24 68q0-30 26-30t26 30q-26 10-52 0z", "#f8e7c2")}${l("M34 47q4 8 10 2q4 9 12 0q6 7 10-1", "#c9a56a", 2.8)}</g>`).join("") + stoom,
    olijven: () => l("M14 18q36 4 72 50", "#8a6a3a", 4) + blad(30, 34, -40, "#8fae5a") + blad(52, 26, -10, "#8fae5a") + blad(72, 40, 60, "#8fae5a") + draai(-20, 36, 60, e(36, 62, 13, 17, "#7a9a2e")) + draai(14, 62, 74, e(62, 74, 13, 17, "#4d3a68")) + c(31, 55, 3.5, "#d6ec8a", z) + c(58, 68, 3.5, "#b9a0e0", z),
    peper: () => p("M68 28q18 20-6 44Q42 92 10 88q26-10 34-28q8-36 24-32z", "#ef3b32") + p("M58 28q8-14 22-6q4 10-4 14q-8-10-18-8z", "#3fae4f") + l("M72 22q0-12 12-15", "#3fae4f", 5) + l("M62 40q2 18-14 30", "#ff9a8a", 4),
    mais: () => draai(25, 50, 50, e(50, 46, 20, 40, "#ffd23f") + [26, 38, 50, 62].map((y) => l(`M34 ${y}q16 7 32 0`, "#e5a51f", 2.4)).join("") + l("M42 12v66M58 12v66", "#e5a51f", 2.4) + p("M50 94Q12 82 24 38q8 30 26 40q18-10 26-40q12 44-26 56z", "#6fc653")),
    soep: () => kom("#e8622f", brokjes([[34, 45, 5, "#ffd23f"], [54, 50, 5, "#2fbf71"], [68, 43, 5, "#fff3dc"]]), "#4f8dff", WIT) + stoom,
    rodesoep: () => kom("#c4275a", c(50, 46, 11, WIT, `stroke-width="2"`) + brokjes([[30, 46, 3, "#5cbf5a"], [70, 46, 3, "#5cbf5a"]]), "#ffc93c", "#ff6b5e") + stoom,
    stoofpot: () => spiegel(l("M14 52q-12 0-10 12", INKT, 5)) + p("M12 46h76q2 42-38 44Q10 88 12 46z", "#c9663a") + e(50, 46, 38, 11, "#8a4424") + brokjes([[36, 44, 6, "#ffb03a"], [54, 47, 6, "#a3d65c"], [68, 43, 5, "#e8453a"]]) + stoom,
    tajine: () => e(50, 76, 42, 13, "#c9561f") + p("M14 72q4-26 30-44q6-6 12 0q26 18 30 44q-36 14-72 0z", "#e8793a") + c(50, 20, 8, "#e8793a") + l("M24 62q26 10 52 0M32 50q18 7 36 0", "#ffd23f", 4),
    brood: () => p("M10 54q0-30 40-30t40 30v24q-40 12-80 0z", "#c9813c") + l("M30 32q10 10 6 22M50 28q10 12 4 24M70 33q8 10 2 22", "#f6d6a0", 5),
    roggebrood: () => p("M14 36q2-18 20-12q16-14 32 0q18-6 20 12v48H14z", "#6b3f26") + p("M22 40q2-12 16-6q12-10 24 0q14-6 16 6v36H22z", "#9a6440", z) + brokjes([[34, 50, 3, "#5a3420"], [58, 46, 3, "#5a3420"], [48, 64, 3, "#5a3420"], [68, 62, 3, "#5a3420"], [34, 70, 3, "#5a3420"]]),
    broodvrucht: () => blad(32, 22, -30) + blad(68, 22, 30) + c(50, 58, 33, "#a3cc4a") + [[38, 42], [56, 38], [68, 52], [30, 58], [48, 56], [62, 70], [40, 74], [54, 84]].map(([x, y]) => l(`M${x - 5} ${y}l5-5 5 5-5 5z`, "#6f9a2a", 2.2)).join(""),
    erwten: () => p("M8 34q40 64 84 34q-30 40-62 20Q8 70 8 34z", "#4fae45") + brokjes([[28, 54, 11, "#8fd65c"], [44, 66, 12, "#8fd65c"], [63, 71, 11, "#8fd65c"]]) + l("M8 34q-2-12 8-18", "#2f8a3e", 4),
    bonen: () => kom("#6b3a2a", [[30, 44, 20], [46, 50, -15], [60, 43, 30], [72, 48, -30]].map(([x, y, h]) => draai(h, x, y, e(x, y, 9, 6, "#c4553a", `stroke-width="2"`))).join(""), "#2fbf71", "#d9f7c9"),
    honing: () => p("M26 38h48q14 26 0 52H26Q12 64 26 38z", "#ffb52e") + p("M24 26h52v14H24z", "#c98a52") + p("M30 55h40v20H30z", "#fff3d6") + c(50, 65, 6, "#ffc93c") + l("M68 26L88 4", "#c98a52", 6) + l("M84 18q8 18 2 30", "#ffb52e", 6),
    druiven: () => l("M50 22q0-14 14-16", "#8a6a3a", 4.5) + blad(30, 18, -20) + [[32, 36], [50, 34], [68, 36], [41, 50], [59, 50], [33, 63], [50, 65], [67, 61], [42, 78], [58, 77], [50, 90]].map(([x, y]) => c(x, y, 10, "#8b5cf6", `stroke-width="2.6"`) + c(x - 3, y - 3, 2.6, "#d0b8ff", z)).join(""),
    pita: () => p("M10 46q40-24 80 0q-8 46-40 46T10 46z", "#f0c57e") + p("M10 46q40-16 80 0q-40 16-80 0z", "#c9893f") + blad(32, 40, -20) + blad(66, 40, 20) + brokjes([[46, 38, 8, "#e8453a"], [60, 45, 6, "#a5602f"], [38, 48, 6, "#a5602f"]]),
    pastei: () => p("M8 60q42-56 84 0v14q-42 16-84 0z", "#e8a44a") + l("M8 62q10 10 14 0q8 12 14 2q8 12 14 0q8 12 14 0q8 10 14-2q6 10 14 0", "#b56f22", 3.4) + l("M34 38l6 14M50 33v16M66 38l-6 14", "#b56f22", 3),
    platbrood: () => bord(78, "#e9c99a") + e(50, 56, 40, 27, "#f2d09a") + brokjes([[32, 50, 4, "#c9893f"], [52, 44, 3, "#c9893f"], [66, 58, 5, "#c9893f"], [44, 66, 3.5, "#c9893f"], [58, 70, 2.5, "#c9893f"], [72, 46, 2.5, "#c9893f"]]),
    pasta: () => bord(78) + l("M24 66q-6-30 22-28t8 22q-16 12-18-12t24-24t20 30q-6 20-20 6t4-26M30 70q20 12 44-2", "#ffcf3f", 6) + brokjes([[46, 42, 9, "#e8453a"], [62, 54, 5, "#a5602f"], [34, 56, 5, "#a5602f"]]) + blad(56, 32, -30),
    sushi: () => bord(80, "#a86c40") + [26, 54].map((x) => e(x + 10, 66, 17, 9, "#2f4a3c") + p(`M${x - 7} 50v16q17 12 34 0V50z`, "#2f4a3c") + e(x + 10, 50, 17, 10, WIT) + c(x + 6, 50, 6, "#ff8a5c", z) + c(x + 15, 50, 4.5, "#7ed957", z)).join("") + l("M14 16l60 18M14 30l58 8", "#c9813c", 4),
    curry: () => kom("#f0a81f", e(36, 45, 20, 10, WIT, `stroke-width="2"`) + brokjes([[60, 44, 6, "#c9561f"], [72, 50, 4, "#5cbf5a"], [56, 52, 4, "#e8453a"]]), "#8b5cf6", "#ffd23f") + stoom,
    rijst: () => p("M16 48q2-28 34-28t34 28z", WIT) + brokjes([[36, 36, 1.6, "#c9c4da"], [50, 30, 1.6, "#c9c4da"], [62, 38, 1.6, "#c9c4da"], [46, 42, 1.6, "#c9c4da"]]) + kom(WIT, "", "#4f8dff", WIT) + l("M68 8L52 38M82 14L62 40", "#c9813c", 4),
    noedels: () => kom("#ffe08a", l("M18 46q8-8 16 0t16 0t16 0t16 0M26 52q8-7 16 0t16 0t16 0", "#e5a51f", 3) + c(62, 42, 8, WIT, `stroke-width="2"`) + c(62, 42, 4, "#ffb02e", z) + blad(34, 42, -15), "#ef5a4c", WIT) + l("M68 6L44 40M82 12L54 42", "#a86c40", 4),
    couscous: () => p("M16 48q4-30 34-30t34 30z", "#f6d878") + brokjes([[34, 38, 2, "#c9a02e"], [44, 28, 2, "#c9a02e"], [56, 36, 2, "#c9a02e"], [66, 42, 2, "#c9a02e"], [50, 44, 2, "#c9a02e"]]) + brokjes([[40, 34, 6, "#ff8a3d"], [62, 30, 5, "#5cbf5a"]]) + kom("#f6d878", "", "#2f9bd6", "#ffd23f"),
    pap: () => p("M18 48q4-30 32-30t32 30z", "#fff0b8") + l("M34 36q14-14 28-2", "#f0d878", 3) + kom("#fff0b8", "", "#c9813c", "#ffe2b0") + stoom.replaceAll("28", "14").replaceAll("26", "12"),
    snoep: () => [[34, 36, -18, "#ff7aa8"], [64, 62, 14, "#8fd65c"]].map(([x, y, h, k]) => draai(h, x, y, p(`M${x - 18} ${y}l-14-11v22zM${x + 18} ${y}l14-11v22z`, k) + `<rect x="${x - 18}" y="${y - 14}" width="36" height="28" rx="9" fill="${k}"/>` + l(`M${x - 7} ${y - 14}v28M${x + 7} ${y - 14}v28`, WIT, 4))).join(""),
    mango: () => p("M56 22q34 6 30 36t-40 32Q12 90 12 62t28-28q8-2 16-12z", "#ffb02e") + p("M58 24q26 8 24 32q-14-26-30-26z", "#ff6b4a", z) + blad(42, 20, 25) + l("M56 22l2-12", "#8a6a3a", 4),
    kool: () => c(50, 56, 36, "#a3d65c") + p("M50 92Q18 80 20 38q20 8 30 30q10-22 30-30q2 42-30 54z", "#c9ec86") + l("M50 90V44M50 68l-16-16M50 76l18-18", "#7aae3a", 3) + l("M24 22l8 14M74 18l-8 16", "#ef3b32", 5),
    falafel: () => bord(76) + [[32, 60], [62, 64], [48, 42]].map(([x, y]) => c(x, y, 16, "#a8702a") + brokjes([[x - 6, y - 4, 2, "#5cbf5a"], [x + 5, y + 2, 2, "#d9a85c"], [x - 2, y + 7, 2, "#5cbf5a"], [x + 4, y - 7, 2, "#d9a85c"]])).join("") + blad(76, 40, 40),
    dadels: () => l("M50 6v22M50 26L30 40M50 26l20 14M50 26v18", "#d9a02e", 4) + [[30, 52, 18], [70, 52, -18], [50, 58, 0], [36, 74, 8], [64, 74, -8]].map(([x, y, h]) => draai(h, x, y, e(x, y, 10, 16, "#8a4a22") + c(x - 3, y - 6, 2.4, "#c98a52", z))).join("") + blad(30, 14, -20) + blad(70, 14, 20),
    deegballetjes: () => bord(76) + brokjes([[32, 62, 13, "#f2b552"], [54, 66, 13, "#f2b552"], [74, 60, 12, "#f2b552"], [43, 46, 13, "#f6c566"], [64, 44, 13, "#f6c566"], [53, 28, 12, "#ffd37a"]]) + l("M44 26q10-8 18 4t-2 18q-8-2-6 12", "#b85a1f", 4),
    schaafijs: () => p("M26 52h48L62 90H38z", "#7fd3ff") + c(34, 46, 15, "#ff7aa8") + c(66, 46, 15, "#ffd23f") + c(50, 34, 19, "#b98cff") + c(50, 15, 7, "#e8323c") + c(42, 30, 4, "#e6d5ff", z) + l("M36 66h28", WIT, 4),
    ijsje: () => p("M28 46h44L50 96z", "#e8a44a") + l("M36 56l22 22M50 52l16 14M64 56L42 80M50 52L36 66", "#b56f22", 2.4) + c(36, 40, 18, "#ffe9a8") + c(64, 40, 18, "#ff9ec0") + c(50, 23, 18, "#fff4cf") + brokjes([[44, 20, 1.8, "#7a4a2b"], [56, 26, 1.8, "#7a4a2b"], [36, 38, 1.8, "#7a4a2b"]]),
    kip: () => bord(80) + draai(-30, 50, 50, l("M50 62v28", INKT, 15) + l("M50 62v28", "#fff5e0", 9) + c(44, 92, 6.5, "#fff5e0") + c(56, 92, 6.5, "#fff5e0") + p("M50 8q30 4 24 34q-6 26-24 26T26 42Q20 12 50 8z", "#c9761f") + l("M38 24q10-8 20-2", "#f2b45c", 5)),
    thee: () => stoom + e(46, 84, 40, 10, "#ffd6e0") + l("M70 50q22-2 18 14t-22 10", INKT, 9) + l("M70 50q22-2 18 14t-22 10", "#7fd3ff", 4) + p("M18 42h56q0 40-28 42q-28-2-28-42z", "#7fd3ff") + e(46, 42, 28, 8, "#8fbf4a") + blad(46, 66, -20),
    koffie: () => stoom + e(46, 84, 40, 10, "#f2dcc0") + l("M70 50q22-2 18 14t-22 10", INKT, 9) + l("M70 50q22-2 18 14t-22 10", WIT, 4) + p("M18 42h56q0 40-28 42q-28-2-28-42z", WIT) + e(46, 42, 28, 8, "#6b3a1f") + draai(30, 46, 64, e(46, 64, 8, 11, "#8a4a26") + l("M46 54q-6 10 0 20", "#f2dcc0", 2)),
    meloen: () => p("M8 40h84Q86 88 50 88T8 40z", "#8fd65c") + p("M17 40h66q-6 38-33 38T17 40z", "#ffe7a0", z) + brokjes([[36, 52, 2.6, "#c9922e"], [50, 58, 2.6, "#c9922e"], [64, 52, 2.6, "#c9922e"], [44, 66, 2.6, "#c9922e"], [58, 68, 2.6, "#c9922e"]]),
    abrikoos: () => blad(66, 22, -25) + l("M50 30q0-12 6-18", "#8a6a3a", 4) + c(50, 60, 32, "#ffa53a") + l("M50 30q-14 28 0 61", "#e0781f", 3) + e(66, 50, 8, 12, "#ffc775", z),
    granaatappel: () => p("M38 24l-4-18 10 9 6-11 6 11 10-9-4 18z", "#d9304a") + c(50, 58, 35, "#e8364f") + p("M30 46q20-12 40 2q10 30-20 36q-30-6-20-38z", "#fff0d6") + [[40, 52], [52, 50], [62, 56], [36, 63], [48, 62], [59, 68], [44, 73], [53, 76]].map(([x, y]) => c(x, y, 5, "#ff2f5c", `stroke-width="1.8"`)).join(""),
    vlees: () => bord(80) + p("M14 46q6-28 40-24q36 6 34 30q-4 26-38 20Q12 70 14 46z", "#c4523a") + p("M24 46q6-16 28-14q26 4 26 20q-4 14-26 12Q24 60 24 46z", "#e8765a", z) + c(40, 46, 8, "#fff0e0") + l("M54 40l14 18M64 38l10 12", "#8a2c1f", 3),
    worst: () => p("M10 52q40 30 80 0q2 32-40 34Q8 84 10 52z", "#eeb362") + draai(-6, 50, 50, `<rect x="6" y="40" width="88" height="24" rx="12" fill="#c4513a"/>`) + l("M16 50q8-8 14 0t14 0t14 0t14 0t12 0", "#ffd23f", 5),
    tomaat: () => c(50, 57, 35, "#ef4136") + p("M50 30l-20-4 13-8-5-12 12 9 6-11 2 13 13-4-9 10 11 8-20-1z", "#4fae45") + e(36, 48, 7, 11, "#ff8a7a", z),
    banaan: () => p("M20 16q-4 52 64 56q8 4 4 10Q20 100 8 48q0-20 6-30z", "#ffe14d") + p("M20 16q-6 0-6 2l-1-12 8 0z", "#8a6a2e") + l("M17 34q6 42 66 46", "#e5b51f", 3.4),
    pinda: () => draai(30, 50, 50, p("M36 8q32-6 32 24q0 12-6 18q8 8 8 20q-2 24-24 22q-24 2-24-22q0-12 8-20q-6-8-6-18Q22 12 36 8z", "#dcae68") + l("M38 22l22 22M34 36l18 16M40 58l22 22M34 70l18 16M60 20L36 42M64 60L40 82", "#a8762e", 2)),
    garnaal: () => p("M78 24q16 34-12 56q-26 16-42-4l12-10q14 12 28-2q12-16-6-26q-20-2-26 10q-14-28 12-36q22-4 34 12z", "#ff8a6a") + l("M48 14l-2 22M66 18L56 40M80 36L62 50M76 60L58 54", "#d9553a", 3) + oog(39, 28, 4) + l("M34 22q-18-16-28-8M36 18q-8-16-22-14", "#ff8a6a", 2.6) + p("M26 76l-18 0 10-10-12-6 30 6z", "#ff6b4a"),
    bladgroente: () => blad(32, 52, -60, "#3fae4f") + draai(0, 50, 50, p("M50 92Q14 62 50 10q36 52 0 82z", "#6fd04f")) + l("M50 92V24M50 68L34 54M50 54l15-14M50 42l-9-10M50 78l16-14", "#2f8a3e", 3) + blad(72, 66, 50, "#3fae4f"),
    ananas: () => p("M50 38l-24-22 18 6-6-20 14 16 8-16 0 22 18-10-14 22z", "#3fae4f") + e(50, 64, 27, 31, "#ffc02e") + l("M30 46l40 40M26 62l28 30M46 36l30 30M70 46L30 86M74 62L46 92M54 36L24 66", "#d9861f", 2.6),
    rups: () => [[16, 66], [31, 58], [46, 66], [61, 58]].map(([x, y]) => l(`M${x - 4} ${y + 10}v8M${x + 5} ${y + 10}v8`, INKT, 3) + c(x, y, 13, "#8fd65c")).join("") + c(78, 48, 18, "#a3e66a") + oog(73, 45, 3.6) + oog(85, 45, 3.6) + l("M73 56q6 5 12 0", INKT, 2.6) + l("M70 32l-6-14M86 32l6-14", INKT, 3) + c(64, 17, 4, "#ff6b5e") + c(92, 17, 4, "#ff6b5e"),
    kokosnoot: () => c(36, 56, 30, "#8a5a32") + brokjes([[28, 44, 3.6, "#4a2c18"], [40, 42, 3.6, "#4a2c18"], [35, 53, 3.6, "#4a2c18"]]) + e(70, 70, 25, 20, "#8a5a32") + e(70, 62, 25, 12, "#fffaf0") + e(70, 62, 14, 6, "#bfeaff", z) + l("M20 72l-6 8M40 86l2 8M54 76l6 6", "#6b4222", 2.4),
    pompoen: () => p("M46 26q-2-18 14-20l4 8q-10 0-8 14z", "#4fae45") + e(28, 60, 20, 29, "#ff8a1f") + e(72, 60, 20, 29, "#ff8a1f") + e(50, 60, 24, 33, "#ffa02e") + l("M40 34q-8 26 0 52M60 34q8 26 0 52", "#e06a0f", 2.6),
    hamburger: () => p("M14 42q2-28 36-28t36 28z", "#e8a44a") + brokjes([[36, 26, 2.2, "#fff0c9"], [52, 21, 2.2, "#fff0c9"], [64, 30, 2.2, "#fff0c9"], [46, 33, 2.2, "#fff0c9"]]) + p("M10 44q8 12 16 2q8 12 16 2q8 12 16 0q8 12 16 0q8 10 16-4z", "#6fd04f") + `<rect x="13" y="52" width="74" height="15" rx="7" fill="#7a3f22"/>` + p("M18 52h64L70 66l-6-8-30 0-8 12z", "#ffd23f") + p("M14 68h72q-2 18-14 18H28q-12 0-14-18z", "#e8a44a"),
    taco: () => blad(28, 46, -40) + blad(50, 38, 0) + blad(72, 46, 40) + brokjes([[36, 50, 9, "#a5532a"], [56, 46, 9, "#a5532a"], [68, 56, 8, "#e8453a"], [46, 56, 7, "#e8453a"]]) + l("M30 44l8 10M58 36l4 14", "#ffd23f", 4) + p("M8 82q0-40 42-36q42-4 42 36z", "#f6c04a") + brokjes([[30, 68, 2, "#c98a1f"], [52, 62, 2, "#c98a1f"], [70, 72, 2, "#c98a1f"]]),
    ahornsiroop: () => p("M38 8h24v14q14 6 14 22v46H24V44q0-16 14-22z", "#d9761f") + `<rect x="38" y="4" width="24" height="10" rx="3" fill="#8a4a22"/>` + p("M30 48h40v34H30z", "#fff6e0") + p("M50 52l4 8 7-3-2 9 7 2-9 7 1 4-8-2-8 2 1-4-9-7 7-2-2-9 7 3z", "#e8323c") + l("M50 74v6", "#e8323c", 3),
    schelp: () => p("M50 90L12 54q-6-14 8-16q2-14 16-10q6-14 14-6q8-8 14 6q14-4 16 10q14 2 8 16z", "#ffb3a7") + l("M50 86L22 46M50 86L36 34M50 86V28M50 86l14-52M50 86l28-40", "#e8776a", 3) + p("M38 82h24v12H38z", "#f08a7a"),
    nootmuskaat: () => blad(66, 24, -30) + blad(30, 26, 30) + e(50, 60, 26, 30, "#a8692e") + l("M32 44q22 0 26 18t-10 26M30 66q16-2 22 10M44 32q22 6 30 28", "#ef3b32", 4.5),
    knol: () => blad(62, 20, -50) + blad(76, 28, -10) + p("M66 30q24 14-6 40Q34 96 12 88q-4-24 20-44t34-14z", "#c4627a") + l("M36 56l8 6M24 74l8 5M52 46l7 6M48 68l7 4", "#8a3a52", 2.6)
  };

  const teken = (soort, naam) =>
    `<svg class="teken ${soort}" viewBox="-3 -3 106 106" aria-hidden="true" focusable="false"><g stroke="${INKT}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${naam}</g></svg>`;

  window.Teken = {
    dier: (n) => teken("dier", (D[n] || D.vogel)()),
    eten: (n) => teken("eten", (E[n] || E.soep)()),
    los: teken,
    dieren: Object.keys(D),
    gerechten: Object.keys(E)
  };
})();

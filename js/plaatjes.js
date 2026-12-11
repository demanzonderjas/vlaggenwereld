/* Alle eigen tekeningen van het spel: Pip, de tegels, de werelddelen en het landschap. */
(function () {
  const svg = (vak, inhoud, klasse = "") =>
    `<svg class="plaatje ${klasse}" viewBox="${vak}" aria-hidden="true" focusable="false">${inhoud}</svg>`;
  const INKT = "#1d2357";

  /* ---------- Pip de papegaai ---------- */
  function pip(stemming = "blij") {
    const juicht = stemming === "juich";
    const vleugels = juicht
      ? `<path d="M52 112C22 100 8 68 18 44c6 12 14 16 22 16-3 8 0 14 8 18-4 8 2 14 14 16z" fill="#0f9f75"/>
         <path d="M148 112c30-12 44-44 34-68-6 12-14 16-22 16 3 8 0 14-8 18 4 8-2 14-14 16z" fill="#0f9f75"/>`
      : `<path d="M50 104c-24 10-30 46-18 64 4-10 9-12 16-11-1 9 3 14 10 16 10-20 12-48-8-69z" fill="#0f9f75"/>
         <path d="M150 104c24 10 30 46 18 64-4-10-9-12-16-11 1 9-3 14-10 16-10-20-12-48 8-69z" fill="#0f9f75"/>`;
    const ogen = juicht
      ? `<path d="M66 82q13-17 27 0M107 82q13-17 27 0" fill="none" stroke="${INKT}" stroke-width="7" stroke-linecap="round"/>`
      : `<circle cx="78" cy="80" r="19" fill="#fff"/><circle cx="122" cy="80" r="19" fill="#fff"/>
         <g class="knipper"><circle cx="81" cy="82" r="10" fill="${INKT}"/><circle cx="119" cy="82" r="10" fill="${INKT}"/>
         <circle cx="85" cy="78" r="3.6" fill="#fff"/><circle cx="123" cy="78" r="3.6" fill="#fff"/></g>`;
    return svg("0 0 200 210", `
      <path d="M86 166c-6 18-20 30-34 34 8-14 10-24 10-36z" fill="#ff6b5e"/>
      <path d="M114 166c6 18 20 30 34 34-8-14-10-24-10-36z" fill="#2f9bff"/>
      <path d="M90 170h20c0 16-4 30-10 38-6-8-10-22-10-38z" fill="#ffc83d"/>
      ${vleugels}
      <ellipse cx="100" cy="122" rx="56" ry="60" fill="#1fc28c"/>
      <circle cx="100" cy="84" r="53" fill="#1fc28c"/>
      <ellipse cx="100" cy="143" rx="35" ry="34" fill="#c9f7d9"/>
      <path d="M86 140q7 7 14 0 7 7 14 0M93 156q7 7 14 0" fill="none" stroke="#8fe0b4" stroke-width="4" stroke-linecap="round"/>
      ${ogen}
      <ellipse cx="58" cy="103" rx="10" ry="6" fill="#ff8fa3" opacity=".8"/>
      <ellipse cx="142" cy="103" rx="10" ry="6" fill="#ff8fa3" opacity=".8"/>
      ${juicht ? `<path d="M86 108q14 30 28 0z" fill="#7c2d3a"/>` : ""}
      <path d="M100 88c13 0 22 8 19 19-2 9-10 17-17 20 2-9-1-13-6-14-8-2-16-6-15-13 1-8 9-12 19-12z" fill="#ffa62b"/>
      <path d="M91 96q9-6 19-1" fill="none" stroke="#ffd07a" stroke-width="4" stroke-linecap="round"/>
      <path d="M124 30c6-16 18-24 32-24-8 6-10 12-10 18 8-2 14 0 18 4-12 0-22 6-28 16z" fill="#ff6b5e"/>
      <path d="M58 46c2-26 20-40 42-40s40 14 42 40z" fill="#e9b45a"/>
      <path d="M59 38c14 6 68 6 82 0l1 9c-16 8-68 8-84 0z" fill="#8a4b23"/>
      <ellipse cx="100" cy="47" rx="66" ry="10" fill="#f3c873"/>
      <path d="M78 181v8m-8 0h16m28-8v8m-8 0h16" stroke="#ff8a00" stroke-width="6" stroke-linecap="round" fill="none"/>
    `, "pip " + stemming);
  }

  /* ---------- tegels op het beginscherm ---------- */
  const vliegtuig = `
    <path d="M-34 -6h52c10 0 18 3 18 7s-8 7-18 7h-52c-7 0-12-3-12-7s5-7 12-7z" fill="#fff"/>
    <path d="M-6 -5L-22 -34h12L14 -5zM-6 7l-16 31h12L14 7z" fill="#ff6b5e"/>
    <path d="M-36 -5l-9-17h9l13 17z" fill="#ffc83d"/>
    <circle cx="8" cy="1" r="3.4" fill="#2f9bff"/><circle cx="19" cy="1" r="3.4" fill="#2f9bff"/>`;

  const reis = () => svg("0 0 220 170", `
    <circle cx="105" cy="92" r="66" fill="#bfeaff"/>
    <path d="M62 52c18-10 36-4 40 6s-12 12-10 24 18 8 22 22-10 34-22 36-8-18-20-24-24-4-26-22 2-34 16-42zM128 40c16 4 30 18 36 32-10 6-22 2-28-8s-14-18-8-24zM146 104c12-6 22 0 22 6-4 16-14 28-26 34-6-14-8-32 4-40z" fill="#4fd08a"/>
    <ellipse cx="105" cy="92" rx="100" ry="40" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round" transform="rotate(-18 105 92)"/>
    <g transform="translate(172 42) rotate(-24)">${vliegtuig}</g>`);

  const spellen = () => svg("0 0 220 170", `
    <g transform="rotate(-14 70 92)"><rect x="22" y="56" width="92" height="66" rx="10" fill="#fff"/>
      <rect x="30" y="64" width="76" height="17" fill="#ff6b5e"/><rect x="30" y="81" width="76" height="16" fill="#fff4d6"/><rect x="30" y="97" width="76" height="17" fill="#2f9bff"/></g>
    <g transform="rotate(13 152 88)"><rect x="106" y="50" width="92" height="66" rx="10" fill="#fff"/>
      <rect x="114" y="58" width="76" height="50" fill="#2fbf71"/><circle cx="152" cy="83" r="15" fill="#ffc83d"/></g>
    <g transform="rotate(-2 110 98)"><rect x="64" y="66" width="92" height="66" rx="10" fill="#fff"/>
      <rect x="72" y="74" width="76" height="50" fill="#8b5cf6"/>
      <path d="M110 81l5.6 12 13 1.6-9.6 9 2.6 13-11.6-6.6-11.6 6.6 2.6-13-9.6-9 13-1.6z" fill="#fff"/></g>
    <path d="M40 34l4 10 10 4-10 4-4 10-4-10-10-4 10-4zM182 128l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#ffe27a"/>`);

  const kaart = () => svg("0 0 220 170", `
    <path d="M24 42l56-18v108l-56 18z" fill="#fff4d6"/><path d="M80 24l60 18v108l-60-18z" fill="#f3dfae"/><path d="M140 42l56-18v108l-56 18z" fill="#fff4d6"/>
    <path d="M36 62c12-12 30-6 32 6s-14 14-12 26-14 20-22 10 6-16 2-24-6-12 0-18zM94 52c14-4 30 6 26 18s-18 6-20 18-10 4-12-8-4-24 6-28zM150 86c14-10 34-8 34 6s-16 12-18 24-18 8-20-4-4-20 4-26z" fill="#4fd08a"/>
    <path d="M52 120c20 14 44-30 70-16s34 2 44-26" fill="none" stroke="#ff6b5e" stroke-width="4" stroke-dasharray="3 10" stroke-linecap="round"/>
    <path d="M168 26c-15 0-26 11-26 25 0 18 26 42 26 42s26-24 26-42c0-14-11-25-26-25z" fill="#ff6b5e"/><circle cx="168" cy="51" r="10" fill="#fff"/>`);

  const paspoort = () => svg("0 0 220 170", `
    <g transform="rotate(12 150 60)"><rect x="122" y="26" width="66" height="78" rx="4" fill="#fff" stroke="#fff" stroke-width="8" stroke-dasharray="0.1 13" stroke-linecap="round"/><rect x="122" y="26" width="66" height="78" fill="#fff"/><rect x="130" y="34" width="50" height="62" fill="#7fd3ff"/><circle cx="155" cy="60" r="13" fill="#ffc83d"/><path d="M130 96l18-24 14 16 9-9 9 17z" fill="#2fbf71"/></g>
    <g transform="rotate(-8 90 92)"><rect x="42" y="28" width="100" height="128" rx="12" fill="#27306f"/><rect x="42" y="28" width="12" height="128" rx="6" fill="#1b2254"/>
      <g fill="none" stroke="#ffd15c" stroke-width="4"><circle cx="99" cy="86" r="27"/><ellipse cx="99" cy="86" rx="12" ry="27"/><path d="M72 86h54M77 72h44M77 100h44"/></g>
      <rect x="72" y="126" width="54" height="8" rx="4" fill="#ffd15c"/><rect x="83" y="43" width="32" height="6" rx="3" fill="#ffd15c"/></g>`);

  /* ---------- pictogrammen voor de spelletjes ---------- */
  const SPEL = {
    vlag: `<rect x="20" y="10" width="7" height="82" rx="3.5" fill="#7a4a2b"/><circle cx="23.5" cy="10" r="6" fill="#ffc83d"/>
      <path d="M27 18c20-10 30 10 58 0v40c-28 10-38-10-58 0z" fill="#ffc83d"/><path d="M27 31c20-10 30 10 58 0v14c-28 10-38-10-58 0z" fill="#fff"/>
      <path d="M27 45c20-10 30 10 58 0v13c-28 10-38-10-58 0z" fill="#2f9bf0"/>`,
    naam: `<path d="M14 16h72a8 8 0 018 8v40a8 8 0 01-8 8H54L34 90l3-18H14a8 8 0 01-8-8V24a8 8 0 018-8z" fill="#fff"/>
      <path d="M39 35c1-15 24-15 23 0 0 9-12 9-12 18" fill="none" stroke="#8b5cf6" stroke-width="8" stroke-linecap="round"/><circle cx="50" cy="63" r="5" fill="#8b5cf6"/>`,
    kaart: `<ellipse cx="50" cy="86" rx="30" ry="8" fill="#000" opacity=".15"/>
      <path d="M50 8C32 8 20 21 20 38c0 22 30 48 30 48s30-26 30-48C80 21 68 8 50 8z" fill="#ff6b5e"/><circle cx="50" cy="38" r="12" fill="#fff"/>`,
    letters: `<g font-family="ui-rounded,system-ui" font-weight="900" font-size="30" text-anchor="middle">
      <g transform="rotate(-9 27 66)"><rect x="6" y="45" width="42" height="42" rx="9" fill="#ffc83d"/><text x="27" y="77" fill="${INKT}">A</text></g>
      <g transform="rotate(8 73 68)"><rect x="52" y="47" width="42" height="42" rx="9" fill="#7fd3ff"/><text x="73" y="79" fill="${INKT}">C</text></g>
      <g transform="rotate(4 50 28)"><rect x="29" y="7" width="42" height="42" rx="9" fill="#fff"/><text x="50" y="39" fill="${INKT}">B</text></g></g>`,
    typen: `<rect x="6" y="34" width="72" height="50" rx="9" fill="#fff"/>
      <text x="38" y="68" text-anchor="middle" font-family="ui-rounded,system-ui" font-weight="900" font-size="22" fill="${INKT}">Abc</text>
      <path d="M62 48v24" stroke="#ff6b5e" stroke-width="4" stroke-linecap="round"/>
      <g transform="rotate(38 76 40)"><rect x="68" y="4" width="16" height="54" rx="3" fill="#ffc83d"/><rect x="68" y="4" width="16" height="10" rx="3" fill="#ff8fa3"/>
      <path d="M68 58h16l-8 16z" fill="#f6d5a8"/><path d="M73 68h6l-3 6z" fill="${INKT}"/></g>`,
    memory: `<g transform="rotate(-11 34 52)"><rect x="10" y="22" width="44" height="62" rx="9" fill="#fff"/><circle cx="32" cy="53" r="13" fill="#2f9bff"/><path d="M25 47c8-3 12 3 8 7s1 8-4 9-9-10-4-16z" fill="#4fd08a"/></g>
      <g transform="rotate(10 66 50)"><rect x="46" y="18" width="44" height="62" rx="9" fill="#ffc83d"/><path d="M68 34l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#fff"/></g>`
  };
  const spel = (id) => svg("0 0 100 100", SPEL[id]);

  /* ---------- de echte vorm van een werelddeel ---------- */
  function deel(d) {
    const [x, y, b, h] = window.Projectie.vak(d.vak);
    const paden = window.VLAG_DATA.LANDEN.filter((l) => l.deel === d.id).map((l) => window.KAART.landen[l.code] || "").join("");
    const eilanden = d.id === "oceanie"
      ? window.VLAG_DATA.LANDEN.filter((l) => l.deel === d.id).map((l) => {
        const [px, py] = window.Projectie.punt(l.lng, l.lat);
        return `<circle cx="${px}" cy="${py}" r="${b / 90}"/>`;
      }).join("")
      : "";
    return `<svg class="vorm" viewBox="${x} ${y} ${b} ${h}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <path d="${paden}" fill-rule="evenodd"/>${eilanden}</svg>`;
  }

  /* ---------- knopjes ---------- */
  const lijn = (d) => svg("0 0 24 24", `<path d="${d}" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`, "ico");
  const ico = {
    terug: lijn("M15 4l-8 8 8 8"),
    sluit: lijn("M6 6l12 12M18 6L6 18"),
    plus: lijn("M12 5v14M5 12h14"),
    min: lijn("M5 12h14"),
    verder: lijn("M5 12h14M13 5l7 7-7 7"),
    opnieuw: lijn("M20 12a8 8 0 11-2.5-5.8M19 3v5h-5"),
    huis: lijn("M4 11l8-7 8 7M6.5 10v10h11V10"),
    hulp: lijn("M9 18h6M10 21h4M8 14a6 6 0 118 0q-1 1-1 2H9q0-1-1-2z"),
    stempel: svg("0 0 24 24", `<rect x="4" y="3" width="16" height="18" rx="1" fill="#fff" stroke="#3a2d63" stroke-width="2"/><rect x="7" y="6" width="10" height="9" fill="#7fd3ff"/><circle cx="12" cy="10" r="2.6" fill="#ffc83d"/><path d="M7 18h10" stroke="#3a2d63" stroke-width="2"/>`, "ico"),
    beker: svg("0 0 24 24", `<path d="M7 3h10v6a5 5 0 01-10 0zM7 5H3q0 6 5 6M17 5h4q0 6-5 6" fill="#ffc83d" stroke="#3a2d63" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 14v4M8 21h8l-1-3H9z" fill="#ffc83d" stroke="#3a2d63" stroke-width="1.8" stroke-linejoin="round"/>`, "ico"),
    taal: svg("0 0 24 24", `<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-3.4 3.2-3.4 14.8 0 18M12 3c3.4 3.2 3.4 14.8 0 18"/></g>`, "ico"),
    ster: svg("0 0 24 24", `<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z" fill="#ffc83d" stroke="#e59a00" stroke-width="1.4" stroke-linejoin="round"/>`, "ico")
  };

  // Medaille bij een rang: de kleur gaat mee omhoog
  const medaille = (trap) => {
    const k = ["#b9c4dd", "#7fd3ff", "#6fce7b", "#ff9d5c", "#c58bff", "#ff6b8a", "#ffc83d"][trap];
    return svg("0 0 100 100", `<g stroke="#3a2d63" stroke-width="4" stroke-linejoin="round">
      <path d="M28 6h18l10 34-18 6zM72 6H54L44 40l18 6z" fill="#ff6b5e"/>
      <circle cx="50" cy="65" r="29" fill="${k}"/>
      <path d="M50 47l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#fff"/></g>`, "medaille");
  };

  /* ---------- lucht, wolken en heuvels achter elk scherm ---------- */
  function landschap() {
    const wolk = (n) => `<svg class="wolk wolk${n}" viewBox="0 0 160 80"><path d="M30 70a24 24 0 01-2-48 34 34 0 0162-8 28 28 0 0144 22 18 18 0 01-4 34z" fill="#fff"/></svg>`;
    const doos = document.createElement("div");
    doos.className = "landschap";
    doos.setAttribute("aria-hidden", "true");
    doos.innerHTML = `<div class="zon"></div>${wolk(1)}${wolk(2)}${wolk(3)}
      <svg class="heuvels" viewBox="0 0 1200 220" preserveAspectRatio="none">
        <path d="M0 110C150 40 300 50 450 105S760 160 900 80s240-40 300-10v150H0z" fill="#9be08f"/>
        <path d="M0 160c160-60 300-40 460 0s300 30 440-20 230-20 300 10v70H0z" fill="#6fce7b"/>
        <g fill="#3fae68"><circle cx="110" cy="142" r="22"/><circle cx="142" cy="152" r="16"/><circle cx="1040" cy="128" r="24"/><circle cx="1076" cy="140" r="17"/><circle cx="640" cy="178" r="18"/></g>
      </svg>`;
    document.body.prepend(doos);
  }

  // De hele wereld als één vorm, voor de tegel "Hele wereld"
  function wereld() {
    const [x, y, b, h] = window.Projectie.vak([-169, -57, 190, 83]);
    const paden = Object.values(window.KAART.landen).join("") + window.KAART.overig;
    return `<svg class="vorm" viewBox="${x} ${y} ${b} ${h}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <path d="${paden}" fill-rule="evenodd"/></svg>`;
  }

  window.Plaatjes = { pip, reis, spellen, kaart, paspoort, spel, deel, wereld, ico, landschap, medaille, vliegtuig: () => svg("-48 -40 88 80", vliegtuig, "ico") };
})();

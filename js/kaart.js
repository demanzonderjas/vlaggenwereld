/* Wereldkaart in SVG die je met je vingers kunt schuiven en knijpen. */
(function () {
  const P = window.Projectie;
  const NS = "http://www.w3.org/2000/svg";
  const KLEIN = 9; // landen kleiner dan dit (kaarteenheden) krijgen een stip

  function maak(houder, opties = {}) {
    const { landen, maten, overig } = window.KAART;
    const alle = window.VLAG_DATA.LANDEN;
    const klasse = opties.klasse || (() => "");
    const vast = opties.vast === true;

    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "wereld" + (vast ? " vast" : ""));
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", T("wereldkaart"));

    let inhoud = `<path class="land overig" d="${overig}"/>`;
    for (const l of alle) {
      if (landen[l.code]) inhoud += `<path class="land d-${l.deel} ${klasse(l.code)}" data-code="${l.code}" d="${landen[l.code]}"/>`;
    }
    if (opties.stippen !== false) {
      for (const l of alle) {
        if (landen[l.code] && maten[l.code] >= KLEIN) continue;
        const [x, y] = P.punt(l.lng, l.lat);
        inhoud += `<circle class="stip d-${l.deel} ${klasse(l.code)}" data-code="${l.code}" cx="${x}" cy="${y}" data-r="5"/>`;
      }
    }
    inhoud += `<g class="pins"></g>`;
    svg.innerHTML = inhoud;
    houder.appendChild(svg);

    const beeld = { x: P.BREEDTE / 2, y: P.HOOGTE / 2, b: P.BREEDTE };
    let doel = opties.vak ? P.vak(opties.vak) : [0, 0, P.BREEDTE, P.HOOGTE];
    let pins = [];

    const maatHouder = () => {
      const r = svg.getBoundingClientRect();
      return { b: r.width || 600, h: r.height || 400, links: r.left, boven: r.top };
    };

    function teken() {
      const m = maatHouder();
      const hoog = (beeld.b * m.h) / m.b;
      svg.setAttribute("viewBox", `${beeld.x - beeld.b / 2} ${beeld.y - hoog / 2} ${beeld.b} ${hoog}`);
      const perPixel = beeld.b / m.b;
      for (const c of svg.querySelectorAll("[data-r]")) c.setAttribute("r", c.dataset.r * perPixel);
      for (const t of svg.querySelectorAll(".pins text")) t.setAttribute("font-size", 20 * perPixel);
    }

    function begrens() {
      beeld.b = Math.min(P.BREEDTE * 1.4, Math.max(40, beeld.b));
      beeld.x = Math.min(P.BREEDTE, Math.max(0, beeld.x));
      beeld.y = Math.min(P.HOOGTE, Math.max(0, beeld.y));
    }

    function pas(vak) {
      doel = vak;
      const [x, y, b, h] = vak;
      const m = maatHouder();
      beeld.x = x + b / 2;
      beeld.y = y + h / 2;
      beeld.b = Math.max(b, (h * m.b) / m.h) * 1.04;
      teken();
    }

    // Kaartpunt onder een schermpositie
    function opKaart(cx, cy) {
      const m = maatHouder();
      const s = beeld.b / m.b;
      return [beeld.x + (cx - m.links - m.b / 2) * s, beeld.y + (cy - m.boven - m.h / 2) * s];
    }

    function zoom(factor, cx, cy) {
      const m = maatHouder();
      const px = cx ?? m.links + m.b / 2;
      const py = cy ?? m.boven + m.h / 2;
      const [ax, ay] = opKaart(px, py);
      const oud = beeld.b;
      beeld.b = Math.min(P.BREEDTE * 1.4, Math.max(40, beeld.b / factor));
      const f = beeld.b / oud;
      beeld.x = ax + (beeld.x - ax) * f;
      beeld.y = ay + (beeld.y - ay) * f;
      begrens();
      teken();
    }

    function tik(cx, cy, doelwit) {
      const m = maatHouder();
      const s = beeld.b / m.b;
      const [x, y] = opKaart(cx, cy);
      const dichtst = (lijst, straal) => {
        let beste = null, afstand = straal * s;
        for (const item of lijst) {
          const d = Math.hypot(item.x - x, item.y - y);
          if (d < afstand) { beste = item; afstand = d; }
        }
        return beste;
      };
      if (pins.length) {
        const pin = dichtst(pins, 40);
        if (pin) opties.opPin?.(pin.code);
        return;
      }
      const stippen = [...svg.querySelectorAll(".stip")].map((c) => ({
        code: c.dataset.code, x: +c.getAttribute("cx"), y: +c.getAttribute("cy")
      }));
      const code = dichtst(stippen, 16)?.code || doelwit?.dataset?.code;
      if (code) opties.opTik?.(code);
    }

    if (!vast) {
      const vingers = new Map();
      let begin = null;
      const midden = () => {
        const [a, b] = [...vingers.values()];
        return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) };
      };
      svg.addEventListener("pointerdown", (e) => {
        vingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (vingers.size === 1) begin = { x: e.clientX, y: e.clientY, doelwit: e.target, tik: true };
        else if (begin) begin.tik = false;
        try { svg.setPointerCapture(e.pointerId); } catch { /* niet erg */ }
      });
      svg.addEventListener("pointermove", (e) => {
        const v = vingers.get(e.pointerId);
        if (!v) return;
        if (begin && Math.hypot(e.clientX - begin.x, e.clientY - begin.y) > 10) begin.tik = false;
        const voor = vingers.size >= 2 ? midden() : { x: v.x, y: v.y };
        v.x = e.clientX;
        v.y = e.clientY;
        const na = vingers.size >= 2 ? midden() : { x: v.x, y: v.y };
        if (vingers.size >= 2 && voor.d > 0) zoom(na.d / voor.d, na.x, na.y);
        if (begin?.tik) return;
        const s = beeld.b / maatHouder().b;
        beeld.x -= (na.x - voor.x) * s;
        beeld.y -= (na.y - voor.y) * s;
        begrens();
        teken();
      });
      const los = (e) => {
        if (!vingers.delete(e.pointerId)) return;
        if (vingers.size === 0) {
          if (e.type === "pointerup" && begin?.tik) tik(begin.x, begin.y, begin.doelwit);
          begin = null;
        }
      };
      svg.addEventListener("pointerup", los);
      svg.addEventListener("pointercancel", los);
      svg.addEventListener("wheel", (e) => {
        e.preventDefault();
        zoom(Math.exp(-e.deltaY * 0.002), e.clientX, e.clientY);
      }, { passive: false });
    }

    // Opnieuw passend maken bij draaien van de iPad
    const kijker = new ResizeObserver(() => {
      if (!svg.isConnected) return kijker.disconnect();
      pas(doel);
    });
    kijker.observe(svg);
    pas(doel);

    return {
      zoom,
      naar: (vak) => pas(P.vak(vak)),
      // pins: [{code, lat, lng, letter}]
      zetPins(lijst) {
        pins = lijst.map((p) => {
          const [x, y] = P.punt(p.lng, p.lat);
          return { ...p, x, y };
        });
        svg.querySelector(".pins").innerHTML = pins
          .map((p) =>
            `<g class="pin" data-pin="${p.code}"><circle cx="${p.x}" cy="${p.y}" data-r="${p.letter ? 19 : 9}"/>` +
            (p.letter ? `<text x="${p.x}" y="${p.y}" dy=".35em">${p.letter}</text>` : "") + `</g>`)
          .join("");
        teken();
      },
      merk(code, naam) {
        for (const el of svg.querySelectorAll(`[data-code="${code}"], [data-pin="${code}"]`)) el.classList.add(naam);
      }
    };
  }

  window.WereldKaart = { maak };
})();

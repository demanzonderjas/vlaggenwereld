/* Natural Earth-projectie, met 11 graden oost in het midden zodat de
   eilanden in de Stille Oceaan bij elkaar blijven. */
(function () {
  const MIDDEN = 11;
  const BREEDTE = 2000;
  const K = BREEDTE / 2 / (Math.PI * 0.8707);

  function ruw(lambda, phi) {
    const p2 = phi * phi, p4 = p2 * p2;
    return [
      lambda * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4))),
      phi * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)))
    ];
  }

  const RAD = Math.PI / 180;
  const BOVEN = ruw(0, 84 * RAD)[1] * K;
  const ONDER = ruw(0, -58 * RAD)[1] * K;
  const HOOGTE = Math.ceil(BOVEN - ONDER);

  const verschuif = (lon) => ((((lon - MIDDEN + 180) % 360) + 360) % 360) - 180;

  // lon is hier al verschoven ten opzichte van de middelste meridiaan
  function uitVerschoven(lon, lat) {
    const [x, y] = ruw(lon * RAD, lat * RAD);
    return [BREEDTE / 2 + x * K, BOVEN - y * K];
  }

  const punt = (lon, lat) => uitVerschoven(verschuif(lon), lat);

  // Rechthoek op de kaart rond [west, zuid, oost, noord]
  function vak([w, z, o, n]) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i <= 8; i++) {
      for (let j = 0; j <= 8; j++) {
        const [x, y] = punt(w + ((o - w) * i) / 8, z + ((n - z) * j) / 8);
        x0 = Math.min(x0, x); x1 = Math.max(x1, x);
        y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
    }
    return [x0, y0, x1 - x0, y1 - y0];
  }

  window.Projectie = { BREEDTE, HOOGTE, verschuif, uitVerschoven, punt, vak };
})();

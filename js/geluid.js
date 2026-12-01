/* Piepjes met WebAudio. */
(function () {
  let ctx = null;
  let weggeweest = false;

  function wek() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    // Na de achtergrond zegt iOS soms "running" maar blijft het stil: dan een nieuwe beginnen
    if (ctx && weggeweest) {
      ctx.close().catch(() => {});
      ctx = null;
    }
    weggeweest = false;
    if (!ctx && Audio) ctx = new Audio();
    if (ctx && ctx.state !== "running") ctx.resume().catch(() => {});
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) weggeweest = true; });
  // iOS staat geluid pas toe na een aanraking
  document.addEventListener("pointerdown", wek, { passive: true });

  function tonen(noten, golf = "triangle") {
    if (!window.Opslag.instellingen().geluid || !ctx) return;
    for (const [freq, start, duur] of noten) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const t = ctx.currentTime + start;
      o.type = golf;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + duur);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + duur + 0.02);
    }
  }

  window.Geluid = {
    goed: () => tonen([[523, 0, 0.15], [659, 0.1, 0.15], [784, 0.2, 0.3]]),
    fout: () => tonen([[247, 0, 0.18], [196, 0.14, 0.28]], "sine"),
    tik: () => tonen([[440, 0, 0.08]]),
    feest: () => tonen([[523, 0, 0.15], [659, 0.12, 0.15], [784, 0.24, 0.15], [1047, 0.36, 0.5], [784, 0.36, 0.5]])
  };
})();

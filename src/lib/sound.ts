/**
 * Synthesise a short trading-bell tone with the Web Audio API.
 *
 * No audio file means no bundle bloat and no codec issues across
 * browsers / Electron. The bell layers a fundamental + 3 partials at
 * non-integer ratios (closer to a real bell's inharmonic spectrum)
 * and applies an exponential decay envelope.
 *
 * Browsers / Electron block audio until the user has interacted with
 * the page. In Electron we override that policy via the
 * `autoplay-policy` command-line switch (see electron/main.cjs); in a
 * regular browser the first bell may be silent until the user clicks
 * anywhere in the widget.
 */
export function playBell(volume = 0.35): void {
  if (typeof window === 'undefined') return;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return;

  let ctx: AudioContext;
  try {
    ctx = new Ctx();
  } catch {
    return;
  }

  const now = ctx.currentTime;
  const fundamental = 880; // A5

  // Inharmonic partials roughly matching a small handbell.
  const partials = [
    { ratio: 1.0, gain: 1.0, decay: 1.6 },
    { ratio: 2.06, gain: 0.45, decay: 1.1 },
    { ratio: 3.01, gain: 0.22, decay: 0.8 },
    { ratio: 4.55, gain: 0.12, decay: 0.55 },
  ];

  const totalDuration = Math.max(...partials.map((p) => p.decay)) + 0.1;

  for (const p of partials) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain).connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.value = fundamental * p.ratio;
    const peak = Math.max(0.0001, volume * p.gain);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);
    osc.start(now);
    osc.stop(now + p.decay + 0.05);
  }

  // Tear down the AudioContext after the sound finishes so we don't
  // leak one per bell (browsers cap concurrent contexts).
  setTimeout(() => {
    ctx.close().catch(() => {});
  }, totalDuration * 1000 + 200);
}

// Sparse, distant birds over a barely audible breeze. No trills or vibrato.
export const BIRDSONG_MASTER_VOLUME = 0.28;
export const BIRDSONG_MIN_DELAY_MS = 6500;
export const BIRDSONG_MAX_DELAY_MS = 14500;

export function startBirdsong(): () => void {
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return () => {};
  const ctx = new Ctx();
  void ctx.resume();
  const resume = () => { void ctx.resume(); };
  window.addEventListener("pointerdown", resume);
  window.addEventListener("keydown", resume);
  window.addEventListener("touchstart", resume);
  window.addEventListener("wheel", resume, { passive: true });
  window.addEventListener("touchmove", resume, { passive: true });
  const master = ctx.createGain();
  master.gain.setValueAtTime(0, ctx.currentTime);
  master.gain.linearRampToValueAtTime(BIRDSONG_MASTER_VOLUME, ctx.currentTime + 0.8);
  master.connect(ctx.destination);

  // A long, quiet echo places the calls far away instead of close to the ear.
  const echo = ctx.createDelay(); echo.delayTime.value = 0.46;
  const fb = ctx.createGain(); fb.gain.value = 0.18;
  const wet = ctx.createGain(); wet.gain.value = 0.24;
  echo.connect(fb).connect(echo); echo.connect(wet).connect(master);
  const birds = ctx.createGain(); birds.connect(master); birds.connect(echo);

  const buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3; }
  const noise = ctx.createBufferSource(); noise.buffer = buf; noise.loop = true;
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 400;
  const ng = ctx.createGain(); ng.gain.value = 0.016;
  noise.connect(lp).connect(ng).connect(master); noise.start();

  const note = (t: number, f0: number, f1: number, len: number, vol: number, pan: number) => {
    const o = ctx.createOscillator(); const g = ctx.createGain(); const p = ctx.createStereoPanner();
    p.pan.value = pan;
    o.type = "sine";
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.09);
    g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    o.connect(g).connect(p).connect(birds); o.start(t); o.stop(t + len + 0.04);
  };

  const r = (a: number, b: number) => a + Math.random() * (b - a);
  // Slow, isolated whistles only: nothing repeats fast enough to resemble a phone.
  const songs = [
    (t: number, pan: number) => {
      const f = r(1450, 2050);
      note(t, f, f * 0.96, 0.55, 0.18, pan);
      note(t + 0.78, f * 0.82, f * 0.78, 0.7, 0.16, pan);
    },
    (t: number, pan: number) => {
      const f = r(1750, 2400);
      note(t, f, f * 0.72, 0.9, 0.16, pan);
    },
  ];
  const timers: number[] = [];
  const voice = (pan: number) => {
    const sing = () => {
      const song = songs[Math.floor(Math.random() * songs.length)];
      song?.(ctx.currentTime + 0.08, pan);
      timers.push(window.setTimeout(sing, r(BIRDSONG_MIN_DELAY_MS, BIRDSONG_MAX_DELAY_MS)));
    };
    timers.push(window.setTimeout(sing, r(200, 900)));
  };
  voice(-0.55); voice(0.55);
  return () => {
    timers.forEach((t) => window.clearTimeout(t));
    window.removeEventListener("pointerdown", resume);
    window.removeEventListener("keydown", resume);
    window.removeEventListener("touchstart", resume);
    window.removeEventListener("wheel", resume);
    window.removeEventListener("touchmove", resume);
    void ctx.close();
  };
}

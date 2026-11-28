// Quiet, synthesised chords: no recordings and no repeated ringtone-like notes.
type AudioContextConstructor = typeof AudioContext;

function audioContext(): AudioContext | null {
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioContextConstructor }).webkitAudioContext;
  if (!Ctx) return null;
  const ctx = new Ctx();
  void ctx.resume();
  return ctx;
}

function closeOnGesture(ctx: AudioContext): () => void {
  const resume = () => { void ctx.resume(); };
  void ctx.resume().catch(() => {
    window.addEventListener("pointerdown", resume, { once: true });
    window.addEventListener("keydown", resume, { once: true });
  });
  return () => {
    window.removeEventListener("pointerdown", resume);
    window.removeEventListener("keydown", resume);
  };
}

/** A slow, warm major chord that blooms with the white light. */
export function playAngelicBlessing(): () => void {
  const ctx = audioContext();
  if (!ctx) return () => {};
  const removeGestureListeners = closeOnGesture(ctx);
  const now = ctx.currentTime;
  const master = ctx.createGain();
  const soften = ctx.createBiquadFilter();
  soften.type = "lowpass";
  soften.frequency.value = 1400;
  master.gain.setValueAtTime(0, now);
  master.gain.linearRampToValueAtTime(0.075, now + 1.25);
  master.gain.setValueAtTime(0.075, now + 2.35);
  master.gain.linearRampToValueAtTime(0, now + 3.5);
  master.connect(soften).connect(ctx.destination);

  for (const frequency of [130.81, 196, 261.63, 329.63, 392]) {
    const oscillator = ctx.createOscillator();
    const voice = ctx.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    voice.gain.value = 0.16;
    oscillator.connect(voice).connect(master);
    oscillator.start(now);
    oscillator.stop(now + 3.55);
  }

  let stopped = false;
  return () => {
    if (stopped) return;
    stopped = true;
    removeGestureListeners();
    void ctx.close();
  };
}

/** One soft harmonic bloom for the achievement notice, never a repeated ring. */
export function playIbanUnlockSound(): () => void {
  const ctx = audioContext();
  if (!ctx) return () => {};
  const removeGestureListeners = closeOnGesture(ctx);
  const now = ctx.currentTime;
  const master = ctx.createGain();
  const soften = ctx.createBiquadFilter();
  soften.type = "lowpass";
  soften.frequency.value = 1700;
  master.gain.value = 0.065;
  master.connect(soften).connect(ctx.destination);

  [261.63, 329.63, 392].forEach((frequency, index) => {
    const start = now + index * 0.09;
    const oscillator = ctx.createOscillator();
    const voice = ctx.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    voice.gain.setValueAtTime(0, start);
    voice.gain.linearRampToValueAtTime(0.18, start + 0.12);
    voice.gain.exponentialRampToValueAtTime(0.0008, start + 2.1);
    oscillator.connect(voice).connect(master);
    oscillator.start(start);
    oscillator.stop(start + 2.15);
  });

  let stopped = false;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    removeGestureListeners();
    void ctx.close();
  };
  window.setTimeout(stop, 2400);
  return stop;
}

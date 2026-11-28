// Mappatura della "discesa" nella pagina della storia: più si scende, più
// la musica rallenta e si riempie di riverbero, e lo sfondo diventa grigio.

/** Velocità di riproduzione: da normale a rallentata. */
export const RATE_CIMA = 1;
export const RATE_FONDO = 0.78;

/** Quantità di riverbero (segnale "bagnato") e di suono diretto. */
export const RIVERBERO_FONDO = 0.85;
export const DIRETTO_FONDO = 0.6;

/** Sfondo: dalla crema della home a un grigio neutro (niente viola). */
const L_CIMA = 0.96;
const L_FONDO = 0.82;
const C_CIMA = 0.03;
const HUE = 85;

const clamp01 = (t: number) => (Number.isFinite(t) ? Math.min(1, Math.max(0, t)) : 0);

/** 0 = in cima, 1 = in fondo. */
export function playbackRate(progress: number) {
  return RATE_CIMA + (RATE_FONDO - RATE_CIMA) * clamp01(progress);
}

export function reverbWet(progress: number) {
  return RIVERBERO_FONDO * clamp01(progress);
}

export function dryGain(progress: number) {
  return 1 - (1 - DIRETTO_FONDO) * clamp01(progress);
}

export function sfondoColor(progress: number) {
  const t = clamp01(progress);
  const l = L_CIMA + (L_FONDO - L_CIMA) * t;
  const c = C_CIMA * (1 - t);
  return `oklch(${l.toFixed(3)} ${c.toFixed(3)} ${HUE.toFixed(1)})`;
}

// Glitch dell'audio: quando il personaggio appare, la musica si inceppa per
// un istante (mezzo secondo o meno) e poi torna com'era.
export const GLITCH_MS = 450;
export const GLITCH_STEP_MS = 50;

export type GlitchStep = { at: number; rate: number; gain: number };

/** Passi del glitch: velocità e volume che ballano, poi il ritorno alla normalità. */
export function glitchSteps(base: number, rand: () => number = Math.random): GlitchStep[] {
  const steps: GlitchStep[] = [];
  for (let at = 0; at < GLITCH_MS; at += GLITCH_STEP_MS) {
    steps.push({
      at,
      rate: base * (0.35 + clamp01(rand()) * 1.5),
      gain: 0.2 + clamp01(rand()) * 0.8,
    });
  }
  steps.push({ at: GLITCH_MS, rate: base, gain: 1 });
  return steps;
}

/** La base in fondo alla pagina: si spegne verso il grigio scendendo. */
export function baseTint(progress: number) {
  const t = clamp01(progress);
  return `grayscale(${(t * 0.8).toFixed(2)}) brightness(${(1 - t * 0.18).toFixed(2)})`;
}

// Il personaggio che osserva: compare solo ai lati, piccolo, con la scritta
// "LUI TI OSSERVA" sopra, e lo fa di rado.

export const WATCHER_LABEL = "LUI TI OSSERVA";

/** Prima apparizione e durata dello sguardo. */
export const WATCHER_FIRST_MS = 6000;
export const WATCHER_HOLD_MS = 1200;
export const WATCHER_FIRST_PROGRESS = 0.35;

/** Appare di colpo, svanisce piano. */
export const WATCHER_FADE_IN_MS = 0;
export const WATCHER_FADE_OUT_MS = 450;

/** Intervalli rari, ma compatibili con una lettura della storia. */
export const WATCHER_GAP_MIN_MS = 30000;
export const WATCHER_GAP_MAX_MS = 55000;

/** Piccolo: al massimo poco più di 100 px di larghezza. */
export const WATCHER_SIZE_MIN = 72;
export const WATCHER_SIZE_MAX = 108;
export const WATCHER_TOP_MIN = 8;
export const WATCHER_TOP_MAX = 72;

/** Quanta figura resta fuori dallo schermo: così sta incollata al bordo. */
export const WATCHER_OVERHANG = 0.3;

export type WatcherSpot = { side: "left" | "right"; top: number; size: number };
export type WatcherStyle = { top?: string; width?: number; left?: number; right?: number };

const clamp01 = (t: number) => (Number.isFinite(t) ? Math.min(1, Math.max(0, t)) : 0);

/** La stessa soglia usata dalla musica: mai prima della discesa dopo la fanart. */
export function watcherEligible(progress: number) {
  return Number.isFinite(progress) && progress > 0;
}

/** Una lettura veloce non deve saltare la prima apparizione. */
export function watcherFirstDue(progress: number) {
  return watcherEligible(progress) && progress >= WATCHER_FIRST_PROGRESS;
}

/** Quanto aspetta prima di ricomparire. */
export function nextWatcherGap(rand: () => number = Math.random) {
  return WATCHER_GAP_MIN_MS + clamp01(rand()) * (WATCHER_GAP_MAX_MS - WATCHER_GAP_MIN_MS);
}

/** Un lato alla volta, in alto o in basso, sempre piccolo. */
/** Nuovo punto lontano dal precedente: cambia lato o si sposta di almeno un quarto di schermo. */
export function nextWatcherSpot(prev: WatcherSpot | null, rand: () => number = Math.random): WatcherSpot {
  for (let i = 0; i < 8; i++) {
    const s = watcherSpot(rand);
    if (!prev || s.side !== prev.side || Math.abs(s.top - prev.top) >= 25) return s;
  }
  const s = watcherSpot(rand);
  return { ...s, side: prev?.side === "left" ? "right" : "left" };
}

export function watcherSpot(rand: () => number = Math.random): WatcherSpot {
  // Estrazioni indipendenti: lato, altezza e misura non vanno mai di pari passo.
  const lato = clamp01(rand());
  const alto = clamp01(rand());
  const misura = clamp01(rand());
  return {
    side: lato < 0.5 ? "left" : "right",
    top: WATCHER_TOP_MIN + alto * (WATCHER_TOP_MAX - WATCHER_TOP_MIN),
    size: WATCHER_SIZE_MIN + misura * (WATCHER_SIZE_MAX - WATCHER_SIZE_MIN),
  };
}

/** Quanta figura resta tagliata fuori dallo schermo. */
export function watcherOverhang(spot: WatcherSpot) {
  return Math.round(spot.size * WATCHER_OVERHANG);
}

/** Il contenitore è incollato al bordo scelto: non appare mai in mezzo alla pagina. */
export function watcherStyle(spot: WatcherSpot): WatcherStyle {
  const overhang = watcherOverhang(spot);
  const base: WatcherStyle = { top: `${spot.top}%`, width: spot.size };
  return spot.side === "left" ? { ...base, left: -overhang } : { ...base, right: -overhang };
}

/** Ancoraggio della scritta: parte dal bordo interno della figura, così resta leggibile. */
const LABEL_INSET = 10;

export function watcherLabelAnchor(spot: WatcherSpot): WatcherStyle {
  const overhang = watcherOverhang(spot) + LABEL_INSET;
  return spot.side === "left" ? { left: overhang } : { right: overhang };
}

// Segnale: quando il personaggio appare, la musica si inceppa per un istante.
type Listener = () => void;
const listeners = new Set<Listener>();

export function onWatcherAppear(fn: Listener) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function notifyWatcherAppear() {
  for (const fn of [...listeners]) fn();
}

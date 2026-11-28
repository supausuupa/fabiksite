// Il vento nella pagina di "LUI TI OSSERVA": gira in loop finché resti lì.
// Se il browser blocca l'audio, parte al primo gesto.

import { renderWindSamples, WIND_SAMPLE_RATE } from "@/lib/wind";
import { wavUrl } from "@/lib/wav";

let url: string | null = null;
let audio: HTMLAudioElement | null = null;
let attivo = false;
const tutti = new Set<HTMLAudioElement>();
let annullaInAttesa: (() => void) | null = null;

function ensureUrl() {
  if (!url) url = wavUrl(renderWindSamples(), WIND_SAMPLE_RATE);
  return url;
}

function suona(): Promise<void> {
  if (!attivo) return Promise.resolve();
  const a = new Audio(ensureUrl());
  a.loop = true;
  a.volume = 0.55;
  audio = a;
  tutti.add(a);
  return a.play().then(() => {
    if (!attivo) a.pause();
  });
}

/** Fa partire il vento; se l'autoplay è bloccato, parte al primo gesto. */
export function startWind() {
  if (typeof window === "undefined") return;
  stopWind();
  attivo = true;
  suona().catch(() => {
    const gesto = () => {
      annullaInAttesa = null;
      void suona().catch(() => {});
    };
    window.addEventListener("pointerdown", gesto, { once: true });
    window.addEventListener("keydown", gesto, { once: true });
    annullaInAttesa = () => {
      window.removeEventListener("pointerdown", gesto);
      window.removeEventListener("keydown", gesto);
      annullaInAttesa = null;
    };
  });
}

/** Ferma il vento e libera l'attesa di un gesto. */
export function stopWind() {
  attivo = false;
  tutti.forEach((a) => {
    a.pause();
    a.currentTime = 0;
  });
  tutti.clear();
  annullaInAttesa?.();
  annullaInAttesa = null;
  audio?.pause();
  audio = null;
}

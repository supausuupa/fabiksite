// Il rumore forte che accompagna il ritorno alla home.

import { BOOM_SAMPLE_RATE, renderBoomSamples } from "@/lib/boom";
import { wavUrl } from "@/lib/wav";

// Il riferimento tiene in vita l'audio anche mentre la pagina cambia.
const inCorso = new Set<HTMLAudioElement>();

export function playBoom() {
  if (typeof window === "undefined") return;
  const audio = new Audio(wavUrl(renderBoomSamples(), BOOM_SAMPLE_RATE));
  audio.volume = 1;
  inCorso.add(audio);
  audio.addEventListener("ended", () => inCorso.delete(audio));
  void audio.play().catch(() => {});
}

import fartAsset from "@/assets/scorreggia.mp3.asset.json";

// Suono: "Flatulence d'Aimée.ogg" di PlatypussyPatrick, Wikimedia Commons, CC BY-SA 4.0.
const VOLUME = 0.8;
let annullaInAttesa: (() => void) | null = null;
let ultimaEmissione = 0;

function suona(): Promise<void> {
  const audio = new Audio(fartAsset.url);
  audio.volume = VOLUME;
  return audio.play();
}

/** Fa partire il rumore; se l'autoplay è bloccato, al primo gesto. */
export function playFart() {
  if (typeof window === "undefined") return;
  const ora = Date.now();
  if (ora - ultimaEmissione < 200) return; // doppio montaggio in sviluppo
  ultimaEmissione = ora;
  cancelPendingFart();
  suona().catch(() => {
    const gesto = () => {
      cancelPendingFart();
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

/** Riproduce subito (per i clic diretti). */
export function replayFart() {
  cancelPendingFart();
  ultimaEmissione = Date.now();
  void suona().catch(() => {});
}

export function cancelPendingFart() {
  annullaInAttesa?.();
}

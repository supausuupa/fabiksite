// Tuono: «Thunder 01» da Wikimedia Commons (CC BY-SA 4.0), tagliato a 6 s.
import tuono from "@/assets/tuono.mp3.asset.json";

const vivi = new Set<HTMLAudioElement>();

export function playThunder() {
  if (typeof window === "undefined") return;
  const a = new Audio(tuono.url);
  a.volume = 0.85;
  vivi.add(a);
  a.addEventListener("ended", () => vivi.delete(a));
  void a.play().catch(() => {});
}

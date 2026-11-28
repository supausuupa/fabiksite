import type { CSSProperties } from "react";
import fortezza from "@/assets/fortezza.png.asset.json";
import porto from "@/assets/porto.png.asset.json";
import { baseTint, sfondoColor } from "@/lib/story-descent";

/**
 * La base in fondo alla pagina: il porto con il faro dietro e la fortezza
 * davanti, senza cielo. I margini e il terreno si
 * fondono con il colore corrente della pagina, senza cornici o tagli netti.
 */
export function BaseSkyline({ intensity }: { intensity: number }) {
  const tint = baseTint(intensity);

  return (
    <div
      aria-hidden="true"
      className="story-foundation pointer-events-none relative w-full overflow-hidden"
      style={{ "--foundation-surface": sfondoColor(intensity) } as CSSProperties}
    >
      <img
        src={porto.url}
        alt=""
        width={515}
        height={308}
        loading="lazy"
        className="story-foundation-port absolute bottom-0 left-0 z-0 block transition-[filter] duration-500"
        style={{ filter: tint }}
      />
      <img
        src={fortezza.url}
        alt=""
        width={678}
        height={423}
        loading="lazy"
        className="story-foundation-fortress absolute bottom-0 right-0 z-10 block transition-[filter] duration-500"
        style={{ filter: tint }}
      />
      <div className="story-foundation-ground absolute inset-0 z-20" />
    </div>
  );
}

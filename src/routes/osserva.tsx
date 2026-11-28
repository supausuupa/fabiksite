import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import flashAsset from "@/assets/flash-messaggio.png.asset.json";
import primoPiano from "@/assets/osservatore-intero.jpg.asset.json";
import { useScrollProgress } from "@/hooks/use-scroll-progress";
import { playBoom } from "@/lib/play-boom";
import { startWind, stopWind } from "@/lib/play-wind";
import { PAROLE, parolaOpacita, tuttePremute, type Parola } from "@/lib/osserva";

export const Route = createFileRoute("/osserva")({
  head: () => ({
    meta: [
      { title: "Lui ti osserva — fabik" },
      { name: "description", content: "Una pagina nera, un primo piano e solo il suono del vento." },
      { property: "og:title", content: "Lui ti osserva" },
      { property: "og:description", content: "Una pagina nera, un primo piano e solo il suono del vento." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Osserva,
});

/**
 * Primo piano su sfondo nero, vento e nient'altro. Scendendo compaiono prima
 * "lui", poi "ti", poi "osserva": per uscirle bisogna premerle tutte e tre,
 * senza che nessuno lo dica.
 */
function Osserva() {
  const discesa = useScrollProgress();
  const navigate = useNavigate();
  const [flash, setFlash] = useState(false);
  const [premute, setPremute] = useState<Partial<Record<Parola, boolean>>>({});

  useEffect(() => {
    startWind();
    return () => stopWind();
  }, []);

  const premi = (parola: Parola) => {
    const prossime: Partial<Record<Parola, boolean>> = { ...premute, [parola]: true };
    setPremute(prossime);
    if (tuttePremute(prossime)) {
      stopWind();
      playBoom();
      setFlash(true);
      window.setTimeout(() => void navigate({ to: "/" }), 750);
    }
  };

  return (
    <div className="relative h-[420vh]" style={{ backgroundColor: "#000" }}>
      {flash && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: "#000" }}>
          <img src={flashAsset.url} alt="" width={1090} height={101} className="w-[min(90vw,760px)]" />
        </div>
      )}
      <div
        className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden"
        style={{ backgroundColor: "#000" }}
      >
        <img
          src={primoPiano.url}
          alt="Primo piano del personaggio che ti guarda nel buio"
          width={640}
          height={640}
          loading="eager"
          className="w-[min(92vw,780px)] max-h-[58vh] object-contain"
          style={{ transform: `scale(${(1 + discesa * 3.5).toFixed(3)})`, transformOrigin: "46% 42%" }}
        />

        <div className="relative z-10 mt-12 flex items-baseline gap-8 md:gap-12">
          {PAROLE.map((parola, i) => {
            const opacita = parolaOpacita(discesa, i);
            const premuta = premute[parola] === true;
            return (
              <button
                key={parola}
                type="button"
                onClick={() => premi(parola)}
                className="cursor-default select-none text-4xl uppercase tracking-[0.2em] transition-colors duration-300 md:text-6xl"
                style={{
                  color: premuta ? "#d01818" : "#5c5c5c",
                  opacity: opacita,
                  pointerEvents: opacita > 0.5 ? "auto" : "none",
                }}
              >
                <span key={premuta ? "si" : "no"} className={premuta ? "osserva-premuta inline-block" : "inline-block"}>{parola}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

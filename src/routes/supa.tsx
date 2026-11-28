import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";

import { cancelPendingFart, playFart, replayFart } from "@/lib/play-fart";

export const Route = createFileRoute("/supa")({
  head: () => ({
    meta: [
      { title: "supa — Capitano Elegante" },
      { name: "description", content: "supa. Una sola parola, una sola stella." },
      { property: "og:title", content: "supa" },
      { property: "og:description", content: "La pagina del Capitano Elegante dove c'è scritto solo supa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Supa,
});

const NUVOLE = Array.from({ length: 14 }, (_, i) => {
  const lato = i % 2 === 0 ? -1 : 1;
  return {
    x: lato * ((i * 41) % 300),
    dx: lato * (80 + ((i * 37) % 220)),
    dy: -(120 + ((i * 53) % 260)),
    size: 120 + ((i * 29) % 120),
    delay: (i * 45) % 300,
  };
});

function Gas({ id }: { id: number }) {
  return (
    <span key={id} aria-hidden className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
      {NUVOLE.map((n, i) => (
        <span
          key={i}
          className="supa-gas absolute rounded-full"
          style={{
            width: n.size,
            height: n.size,
            left: `calc(50% + ${n.x}px - ${n.size / 2}px)`,
            animationDelay: `${n.delay}ms`,
            ["--dx" as string]: `${n.dx}px`,
            ["--dy" as string]: `${n.dy}px`,
          }}
        />
      ))}
    </span>
  );
}

function Supa() {
  const [sbuffo, setSbuffo] = useState(0);
  // Quando compare la scritta, parte la scorreggia con la nube verde.
  useEffect(() => {
    playFart();
    setSbuffo(1);
    return () => cancelPendingFart();
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-primary text-primary-foreground">
      <h1 className="relative font-display text-[10rem] leading-none md:text-[16rem]">
        {sbuffo > 0 && <Gas key={sbuffo} id={sbuffo} />}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            replayFart();
            setSbuffo((n) => n + 1);
            const el = e.currentTarget;
            el.classList.remove("supa-pop");
            void el.offsetWidth;
            el.classList.add("supa-pop");
          }}
          aria-label="supa — premi per il suono"
          className="supa-pop relative z-10 inline-block cursor-pointer select-none leading-none"
        >
          supa
        </button>
      </h1>
      <Link to="/" className="relative z-20 mt-10 inline-block rounded-full border-2 border-current px-6 py-3 text-sm uppercase tracking-widest transition-opacity hover:opacity-80">← Torna alla base</Link>
    </div>
  );
}

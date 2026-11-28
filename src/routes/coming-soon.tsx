import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { gameStatus, readGame } from "@/lib/secret-wordle";

export const Route = createFileRoute("/coming-soon")({
  head: () => ({
    meta: [
      { title: "Coming soon — Capitano Elegante" },
      { name: "description", content: "Questa parte del sito è in costruzione. Torna a breve." },
      { property: "og:title", content: "Coming soon" },
      { property: "og:description", content: "Stiamo lavorando: a breve qui ci sarà qualcosa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ComingSoon,
});

function ComingSoon() {
  const navigate = useNavigate();
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    const game = readGame();
    if (game?.unlocked && gameStatus(game) === "won") setAllowed(true);
    else void navigate({ to: "/", replace: true });
  }, [navigate]);
  if (!allowed) return null;
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center text-foreground">
      <p className="mb-6 text-sm uppercase tracking-[0.3em] text-muted-foreground">{"\n"}</p>
      <h1 className="font-display text-6xl leading-none text-primary md:text-8xl">COMI-ng soon</h1>
      <p className="mt-6 max-w-md text-lg text-muted-foreground">
        {"\n"}
      </p>
      <Link to="/" className="mt-10 text-sm uppercase tracking-widest text-primary hover:underline">← Torna alla base</Link>
    </div>
  );
}

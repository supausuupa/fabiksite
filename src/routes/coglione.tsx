import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { replayFart } from "@/lib/play-fart";

export const Route = createFileRoute("/coglione")({
  head: () => ({ meta: [
    { title: "Tentativo fallito — Fabik" },
    { name: "description", content: "Un tentativo fallito nel piccolo segretino di Fabik." },
    { property: "og:title", content: "Tentativo fallito — Fabik" },
    { property: "og:description", content: "Un tentativo fallito nel piccolo segretino di Fabik." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <main className="flex min-h-dvh items-center justify-center bg-secret-blank px-4 text-secret-ink">
    <Button asChild variant="ghost" className="h-auto whitespace-normal p-0 font-display text-5xl hover:bg-transparent hover:text-secret-ink sm:text-8xl"><Link to="/" onClick={() => replayFart()}>coglioneeeee</Link></Button>
  </main>,
});
import { useRef, useState } from "react";
import { GoodSide } from "@/components/GoodSide";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Watcher } from "@/components/Watcher";
import { RainFog } from "@/components/RainFog";
import { BackgroundMusic } from "@/components/BackgroundMusic";
import { BaseSkyline } from "@/components/BaseSkyline";
import { StorySponsor } from "@/components/StorySponsor";
import { useScrollProgress } from "@/hooks/use-scroll-progress";
import { sfondoColor } from "@/lib/story-descent";
import fanartAsset from "@/assets/fanart-marcoletto.jpeg.asset.json";
import faboballAsset from "@/assets/faboballz.png.asset.json";
import vignettaAsset from "@/assets/vignetta-viola-bianco.png.asset.json";

export const Route = createFileRoute("/storia")({
  head: () => ({
    meta: [
      { title: "La mia storia — fabik" },
      { name: "description", content: "La storia di Fabik: da Sassari alle avventure nella penisola italica e alla battaglia di Manfredonia." },
      { property: "og:title", content: "La mia storia — fabik" },
      { property: "og:description", content: "La storia di Fabik: da Sassari alle avventure nella penisola italica e alla battaglia di Manfredonia." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Storia,
});

function Storia() {
  // Più si scende, più la musica si copre e lo sfondo si spegne verso il grigio.
  // La discesa parte solo dopo il riquadro della fanart.
  const fanartRef = useRef<HTMLDivElement>(null);
  const discesa = useScrollProgress(fanartRef);
  // Dopo lo sblocco della parte buona si spengono pioggia, osservatore e musica.
  const [buono, setBuono] = useState(false);

  return (
    <div
      className="min-h-screen text-foreground transition-colors duration-200"
      style={{ backgroundColor: sfondoColor(discesa) }}
    >
      {!buono && <Watcher progress={discesa} />}
      {!buono && <RainFog intensity={discesa} />}
      {!buono && <BackgroundMusic darkness={discesa} />}
      <header className="relative z-10 mx-auto flex max-w-4xl items-center justify-between px-6 py-6">
        <Link to="/" className="font-display text-2xl">fabik</Link>
        <Link to="/" className="text-sm uppercase tracking-widest text-primary hover:underline">← Torna alla base</Link>
      </header>

      <main className="relative z-10 mx-auto max-w-3xl px-6 py-12">
        <p className="mb-4 text-sm uppercase tracking-[0.3em] text-accent-foreground">FABIK</p>
        <h1 className="font-display text-5xl leading-none text-primary md:text-6xl">La mia storia</h1>

        <p className="mt-8 text-lg text-muted-foreground">
          Il mio nome è Fabik, diminutivo di Fabrizio Korona, vengo dalla città sarda di Sassari. La mia purtroppo, è una storia molto tragica: dopo l'assassinio dei miei genitori per mano di G. M., sono partito per un lungo viaggio per vendicarmi una volta per tutte.{"\u00a0"}{" "}Da Porto Torres all'isola sicula, ho provato a sconfiggere il malvivente, ma il destino aveva in serbo altro per me...{"\u00a0"}
        </p>

        <div ref={fanartRef} className="mx-auto mt-10 w-fit max-w-full rounded-3xl border bg-card p-6 shadow-[var(--shadow-elegant)]">
          <img
            src={fanartAsset.url}
            alt="Fanart di Fabik: disegno a matita di un busto con cuffia viola e completo elegante"
            width={1235}
            height={1712}
            loading="lazy"
            className="mx-auto block max-h-[480px] w-auto rounded-2xl"
          />
          <p className="mt-4 text-center text-sm tracking-wide text-muted-foreground">
            Fanart, grazie YellowFoxer
          </p>
        </div>

        <p className="mt-[26vh] text-lg text-muted-foreground">
          Nelle mie esplorazioni diventai maestro di un'arte ormai da molti considerata dimenticata: l'evasione fiscale. Il fisco non aveva segreti per me; scontrini: inesistenti; contratti: mai firmati; acquisti: non contabilizzati; e, ovviamente, tasse: evase.{"\n"}I miei segreti furono racchiusi in una pergamena ormai leggendaria, ancora ricercata dai più ambiziosi evasori. La chiamai: "Codice IBAN".
        </p>

        <div className="mx-auto mt-[24vh] w-fit max-w-full rounded-3xl border bg-card p-6 shadow-[var(--shadow-elegant)]">
          <img
            src={vignettaAsset.url}
            alt="Vignetta in due riquadri: il personaggio scorre maglioni viola e bianchi e poi esclama «Oh! bianco viola! Yeah!»"
            width={447}
            height={447}
            loading="lazy"
            className="mx-auto block max-h-[420px] w-auto rounded-2xl"
          />
          <p className="mt-4 text-center text-sm tracking-wide text-muted-foreground">
            meme su fabik
          </p>
        </div>

        <p className="mt-[26vh] text-lg text-muted-foreground">
          Dopo aver masterato queste abilità, riuscì finalmente a scovare G. M.{"\u00a0"}Ma lui, con le sue grandi abilità di manipolatore imparate nella sua vita a Napoli, ce la fece: mi entrò in testa... mi fece fare cose che non avrei mai, mai e poi mai potuto immaginare. Persi il controllo, iniziai a distruggere. Manfredonia era la prima di tante: scatenai il caos. Ma arrivò un grande eroe vestito d'arancio dal cuore puro. Non poteva trattarsi di nessun'altro: era Kogu.
        </p>

        <div className="mx-auto mt-[26vh] w-fit max-w-full rounded-3xl border bg-card p-6 shadow-[var(--shadow-elegant)]">
          <img
            src={faboballAsset.url}
            alt="Disegno FABOBALL Z: due combattenti si affrontano tra fulmini, con MANFREDONIA scritto in basso"
            width={1152}
            height={648}
            loading="lazy"
            className="mx-auto block max-h-[480px] w-auto rounded-2xl"
          />
          <p className="mt-4 text-center text-sm tracking-wide text-muted-foreground">
            Riproduzione dell'accaduto
          </p>
        </div>

        <p className="mt-[26vh] text-lg text-muted-foreground">
          La battaglia fu estremamente lunga e dura, ma alla fine finì in un pareggio: morimmo entrambi. Mi aveva fermato, sacrificando la sua stessa vita. Tutti adoravano Kogu, ma io passai per un mostro, erano tutti ignari della verità...
        </p>

        <StorySponsor />

        <p className="mt-[17vh] text-lg text-muted-foreground">
          E voi vi chiederete come sia possibile che sia qui a narrarvi la mia storia; beh, il merito è di 5 giovani ragazzi, ritrovati per scovare la verità. Loro furono in grado di riportarci in vita e di far conoscere la verità al popolo, ma G. M. è ancora libero. Si dice che stia vivendo una vita con figlio, lavoro precario e bullizzato da... da chi?
        </p>

        <p className="mt-6 text-lg text-muted-foreground">
          
        </p>
        <p className="mt-6 text-lg text-muted-foreground">
          
        </p>

        <Link to="/" className="mt-12 inline-block rounded-full bg-primary px-8 py-3 font-semibold text-primary-foreground shadow-[var(--shadow-elegant)] transition-transform hover:-translate-y-0.5">
          Torna alla base
        </Link>
      </main>

      <BaseSkyline intensity={discesa} />
      <GoodSide onUnlock={() => setBuono(true)} />
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import logo from "@/assets/logo-silhouette-flat.png.asset.json";
import logoFull from "@/assets/logo-manga.png.asset.json";
import figurine from "@/assets/statuina-funko-auto.png.asset.json";
import piatto from "@/assets/piatto-spaghetti-violi.jpg.asset.json";
import { useEffect, useRef, useState } from "react";
import { ThunderIban } from "@/components/ThunderIban";
import { playThunder } from "@/lib/play-thunder";
import { THUNDER_SECONDS } from "@/lib/thunder";
import { SecretGate } from "@/components/SecretGate";
import { GoodSide } from "@/components/GoodSide";
import { clearIbanCelebration, hasIban, hasPendingIbanCelebration, IBAN_NOTICE_MS, IBAN_UNLOCKED_EVENT } from "@/lib/good-side";
import { playIbanUnlockSound } from "@/lib/angelic-audio";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Capitano Elegante" },
      { name: "description", content: "Il sito di Fabik: scopri la sua storia, il suo mondo e Spicy Dungeon." },
      { property: "og:title", content: "Capitano Elegante" },
      { property: "og:description", content: "Il sito di Fabik: scopri la sua storia, il suo mondo e Spicy Dungeon." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [tuono, setTuono] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const [iban, setIban] = useState(false);
  const [ibanNotice, setIbanNotice] = useState(false);
  const [animateIban, setAnimateIban] = useState(false);
  useEffect(() => {
    let noticeTimer: number | undefined;
    let stopNoticeSound: (() => void) | undefined;
    let celebrating = false;
    const syncIban = () => setIban(hasIban(window.localStorage));
    const celebrate = () => {
      if (celebrating || !hasPendingIbanCelebration(window.localStorage)) return;
      celebrating = true;
      setIban(false);
      setAnimateIban(false);
      setIbanNotice(true);
      stopNoticeSound = playIbanUnlockSound();
      noticeTimer = window.setTimeout(() => {
        clearIbanCelebration(window.localStorage);
        setIbanNotice(false);
        setAnimateIban(true);
        syncIban();
        celebrating = false;
      }, IBAN_NOTICE_MS);
    };
    if (hasPendingIbanCelebration(window.localStorage)) celebrate();
    else syncIban();
    window.addEventListener(IBAN_UNLOCKED_EVENT, celebrate);
    return () => {
      window.clearTimeout(noticeTimer);
      stopNoticeSound?.();
      window.removeEventListener(IBAN_UNLOCKED_EVENT, celebrate);
    };
  }, []);
  const tuona = () => {
    playThunder();
    setTuono(Date.now());
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setTuono(null), THUNDER_SECONDS * 1000);
  };
  return (
    <div className="min-h-screen bg-background text-foreground">
      {tuono !== null && <ThunderIban key={tuono} id={tuono} />}
      {ibanNotice && (
        <div role="status" aria-live="polite" className="iban-unlock-notice fixed bottom-4 left-4 z-[75] max-w-[calc(100vw-2rem)] rounded-2xl border border-amber-300 bg-card/95 px-5 py-4 font-display text-lg text-amber-700 shadow-[0_0_35px_rgba(245,190,60,0.55)] sm:bottom-6 sm:left-6">
          hai sbloccato il codice iban
        </div>
      )}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link to="/supa" className="group flex items-center gap-3" aria-label="Vai a supa">
          <img src={logo.url} alt="Logo Capitano Elegante" width={487} height={531} className="h-14 w-auto object-contain transition-transform group-hover:rotate-6 group-hover:scale-110" />
          <span className="font-display text-2xl">fabik</span>
        </Link>
        <nav className="hidden gap-8 text-sm uppercase tracking-widest text-muted-foreground sm:flex">
          <a href="#stile"></a><a href="#missione"></a>
        </nav>
        {iban && (
          <span title="Obiettivo sbloccato: Codice IBAN" aria-label="Obiettivo sbloccato: Codice IBAN" className={`${animateIban ? "iban-badge iban-badge-celebrate" : ""} rounded-md bg-linear-to-br from-yellow-200 via-amber-400 to-yellow-600 px-2 py-1 font-display text-sm text-amber-950 shadow-[0_0_14px_rgba(245,190,60,0.8)]`}>IT</span>
        )}
      </header>

      <main className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-12 md:grid-cols-2">
        <div>
          <p className="mb-4 text-sm uppercase tracking-[0.3em] text-accent-foreground">EVASIONE</p>
          <h1 className="font-display text-5xl leading-none md:text-6xl">Io sono&nbsp;<span className="text-primary">Fabik</span></h1>
          <Link to="/storia" className="mt-6 inline-block rounded-full bg-primary px-8 py-3 font-semibold text-primary-foreground shadow-[var(--shadow-elegant)] transition-transform hover:-translate-y-0.5">Scopri la mia storia</Link>
        </div>
        <Link to="/supa" className="relative mx-auto block w-full max-w-md" aria-label="Logo, vai a supa">
          <div className="absolute inset-0 -z-10 rounded-full bg-primary/20 blur-3xl" />
          <div className="rotate-1 overflow-hidden rounded-[2rem] border border-primary/25 bg-card p-3 shadow-[var(--shadow-elegant)] transition-transform duration-500 hover:rotate-0">
            <img src={logoFull.url} alt="Gentiluomo in completo viola disegnato a manga" width={1024} height={1536} className="max-h-[420px] w-full rounded-[1.5rem] object-cover object-top" />
          </div>
        </Link>
      </main>

      <section id="stile" className="mx-auto grid max-w-6xl gap-6 px-6 pb-24 sm:grid-cols-3">
        {["Evasioni magistrali", "Sassari", "Ultra."].map((t) => (
          <div key={t} className="rounded-2xl border bg-card p-6">
            <h3 className="font-display text-2xl text-primary">{t}</h3>
          </div>
        ))}
      </section>

      <section id="missione" className="mx-auto max-w-6xl px-6 pb-24">
        <div className="rounded-3xl border bg-card p-10">
          <h2 className="font-display text-4xl text-primary">Missione</h2>
          <p className="mt-8 text-sm uppercase tracking-[0.3em] text-accent-foreground">Merchandise</p>
          <div className="mt-4 grid items-start gap-6 sm:grid-cols-[1.3553fr_1fr]">
            <figure onClick={tuona} className="cursor-pointer overflow-hidden rounded-2xl border border-primary/20 bg-background shadow-[var(--shadow-elegant)]">
              <img
                src={figurine.url}
                alt="Statuina di Fabik in completo viola davanti a un’auto viola"
                width={1280}
                height={720}
                loading="lazy"
                className="block h-auto w-full object-cover"
              />
              <figcaption className="px-5 py-4 text-sm uppercase tracking-widest text-muted-foreground">IL BIK</figcaption>
            </figure>
            <figure onClick={tuona} className="cursor-pointer overflow-hidden rounded-2xl border border-primary/20 bg-background shadow-[var(--shadow-elegant)]">
              <img
                src={piatto.url}
                alt="Piatto di spaghetti viola con basilico e scaglie di formaggio"
                width={1254}
                height={956}
                loading="lazy"
                className="block h-auto w-full object-cover"
              />
              <figcaption className="px-5 py-4 text-sm uppercase tracking-widest text-muted-foreground">SPAGHETTI ALLA FABIK</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section id="gioco" className="mx-auto max-w-6xl scroll-mt-6 px-6 pb-24">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 text-sm uppercase tracking-[0.3em] text-accent-foreground"></p>
            <h2 className="font-display text-4xl text-primary">Spicy Dungeon</h2>
            <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
              Mangia il peperoncino, poi trova pane e latte prima che sia troppo tardi.
            </p>
          </div>
          <a
            href="https://anxdev.itch.io/spicy-dungeon"
            target="_blank"
            rel="noreferrer"
            className="shrink-0 text-sm font-semibold text-primary underline underline-offset-4"
          >
            
          </a>
        </div>
        <a
          href="https://anxdev.itch.io/spicy-dungeon"
          target="_blank"
          rel="noreferrer"
          className="group relative flex min-h-72 flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-primary/30 bg-secondary p-8 text-center shadow-[var(--shadow-elegant)] transition-transform hover:-translate-y-1"
        >
          <div className="absolute inset-0 bg-primary/10 opacity-0 transition-opacity group-hover:opacity-100" />
          <img
            src="https://img.itch.zone/aW1nLzY5MTk0OTYucG5n/original/CfWGyf.png"
            alt="Peperoncino di Spicy Dungeon"
            width={64}
            height={64}
            className="relative mb-5 h-16 w-16 [image-rendering:pixelated] transition-transform group-hover:rotate-6 group-hover:scale-110"
          />
          <span className="relative font-display text-3xl text-primary sm:text-4xl">Entra in Spicy Dungeon</span>
          <span className="relative mt-3 max-w-lg text-muted-foreground">
            
          </span>
          <span className="relative mt-6 inline-block rounded-full bg-primary px-8 py-3 font-semibold text-primary-foreground">
            Gioca ora su itch.io ↗
          </span>
        </a>
        <div className="mt-4 flex flex-col gap-1 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p></p>
          <p>
            Gioco originale di{" "}
            <a href="https://anxdev.itch.io/" target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-4">
              AnxDev
            </a>
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24 text-center">
        <SecretGate />
      </section>

      <footer className="mx-auto max-w-3xl px-6 pb-10 text-center text-xs leading-relaxed text-muted-foreground">
        <p>
          Crediti audio (Wikimedia Commons, licenza{" "}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer" className="underline underline-offset-2">CC BY-SA 4.0</a>):{" "}
          «<a href="https://commons.wikimedia.org/wiki/File:Thunder_01.ogg" target="_blank" rel="noreferrer" className="underline underline-offset-2">Thunder 01</a>» di Amuzujoe, tagliato e normalizzato;{" "}
          «<a href="https://commons.wikimedia.org/wiki/File:Flatulence_d%27Aim%C3%A9e.ogg" target="_blank" rel="noreferrer" className="underline underline-offset-2">Flatulence d'Aimée</a>» di PlatypussyPatrick.
        </p>
      </footer>
      <GoodSide />
    </div>
  );
}

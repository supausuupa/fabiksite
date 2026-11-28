import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import song from "@/assets/da-ogni-caduta-si-nasce.mp3.asset.json";
import { GLITCH_MS, dryGain, glitchSteps, playbackRate, reverbWet } from "@/lib/story-descent";
import { onWatcherAppear, watcherEligible } from "@/lib/watcher";

// Volume di sottofondo: molto basso, appena percepibile, non deve entrare nelle orecchie.
const TARGET_VOLUME = 0.035;
const FADE_IN_MS = 1600;
const FADE_OUT_MS = 700;
const PREF_KEY = "fabik-musica-sottofondo";

type AudioGraph = {
  ctx: AudioContext;
  dry: GainNode;
  wet: GainNode;
};

/**
 * Musica di sottofondo con "discesa": più si scorre la pagina, più il suono
 * rallenta e si riempie di riverbero, diventando più oscuro.
 */
export function BackgroundMusic({ darkness = 0 }: { darkness?: number }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const fadeRef = useRef<number | null>(null);
  const graphRef = useRef<AudioGraph | null>(null);
  const darkRef = useRef(darkness);
  const glitchRef = useRef<number[]>([]);
  const glitchActive = useRef(false);
  const [playing, setPlaying] = useState(false);

  darkRef.current = darkness;

  const stopFade = () => {
    if (fadeRef.current !== null) {
      cancelAnimationFrame(fadeRef.current);
      fadeRef.current = null;
    }
  };

  const fadeTo = (audio: HTMLAudioElement, target: number, ms: number, done?: () => void) => {
    stopFade();
    const from = audio.volume;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      audio.volume = Math.max(0, Math.min(1, from + (target - from) * t));
      if (t < 1) {
        fadeRef.current = requestAnimationFrame(step);
      } else {
        fadeRef.current = null;
        done?.();
      }
    };
    fadeRef.current = requestAnimationFrame(step);
  };

  const applyDarkness = (t: number) => {
    const audio = audioRef.current;
    if (audio) {
      // Senza mantenere l'intonazione: rallentando la musica si fa più grave.
      (audio as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = false;
      audio.playbackRate = playbackRate(t);
    }
    const graph = graphRef.current;
    if (!graph) return;
    const now = graph.ctx.currentTime;
    graph.dry.gain.setTargetAtTime(dryGain(t), now, 0.15);
    graph.wet.gain.setTargetAtTime(reverbWet(t), now, 0.15);
  };

  // Il glitch: l'audio si inceppa per un istante quando il personaggio appare.
  const runGlitch = () => {
    const audio = audioRef.current;
    if (!audio || audio.paused || !watcherEligible(darkRef.current)) return;
    glitchActive.current = true;
    glitchRef.current.forEach(clearTimeout);
    glitchRef.current = [];
    const graph = graphRef.current;
    const base = dryGain(darkRef.current);
    for (const step of glitchSteps(playbackRate(darkRef.current))) {
      glitchRef.current.push(
        window.setTimeout(() => {
          audio.playbackRate = step.rate;
          if (graph) graph.dry.gain.setTargetAtTime(base * step.gain, graph.ctx.currentTime, 0.01);
        }, step.at),
      );
    }
    glitchRef.current.push(
      window.setTimeout(() => {
        glitchActive.current = false;
        applyDarkness(darkRef.current);
      }, GLITCH_MS),
    );
  };

  // Il filtro Web Audio richiede un contesto "running": se il browser lo
  // blocca, la canzone parte comunque senza filtro e ci riprova al gesto.
  const ensureGraph = async () => {
    const audio = audioRef.current;
    if (!audio || graphRef.current) return;
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    try {
      if (ctx.state !== "running") await ctx.resume();
    } catch {
      /* il browser pretende un gesto: si riprova dopo */
    }
    if (ctx.state !== "running") {
      void ctx.close();
      return;
    }
    const source = ctx.createMediaElementSource(audio);
    // Riverbero: risposta all'impulso sintetica, rumore che decade in ~3.5 s.
    const seconds = 3.5;
    const len = Math.floor(ctx.sampleRate * seconds);
    const impulse = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.5;
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    const dry = ctx.createGain();
    const wet = ctx.createGain();
    dry.gain.value = dryGain(darkRef.current);
    wet.gain.value = reverbWet(darkRef.current);
    source.connect(dry);
    dry.connect(ctx.destination);
    source.connect(convolver);
    convolver.connect(wet);
    wet.connect(ctx.destination);
    graphRef.current = { ctx, dry, wet };
  };

  const start = async () => {
    const audio = audioRef.current;
    if (!audio) return false;
    try {
      audio.playbackRate = playbackRate(darkRef.current);
      await audio.play();
      setPlaying(true);
      fadeTo(audio, TARGET_VOLUME, FADE_IN_MS);
      void ensureGraph();
      try {
        localStorage.setItem(PREF_KEY, "on");
      } catch {
        /* storage non disponibile */
      }
      return true;
    } catch {
      // Il browser blocca l'avvio automatico: l'utente avvia con un clic.
      setPlaying(false);
      return false;
    }
  };

  const stop = () => {
    const audio = audioRef.current;
    if (!audio) return;
    fadeTo(audio, 0, FADE_OUT_MS, () => audio.pause());
    setPlaying(false);
    try {
      localStorage.setItem(PREF_KEY, "off");
    } catch {
      /* storage non disponibile */
    }
  };

  useEffect(() => {
    if (glitchActive.current) {
      if (watcherEligible(darkness)) return;
      glitchRef.current.forEach(clearTimeout);
      glitchRef.current = [];
      glitchActive.current = false;
    }
    applyDarkness(darkness);
  }, [darkness]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0;
    let skipped = false;
    try {
      skipped = localStorage.getItem(PREF_KEY) === "off";
    } catch {
      /* storage non disponibile */
    }
    let cancelled = false;
    const retry = () => {
      if (!cancelled) void start();
    };
    const unlock = () => {
      if (!cancelled) void ensureGraph();
    };
    if (!skipped) {
      void start().then((ok) => {
        if (ok || cancelled) return;
        // Il browser pretende un gesto dell'utente: riprova al primo tocco.
        window.addEventListener("pointerdown", retry, { once: true });
        window.addEventListener("keydown", retry, { once: true });
      });
    }
    // Al primo gesto si sblocca anche il filtro, se il contesto era in pausa.
    window.addEventListener("pointerdown", unlock, { once: true });
    // Quando il personaggio appare, la musica inceppa per un attimo.
    const offWatcher = onWatcherAppear(runGlitch);
    return () => {
      cancelled = true;
      offWatcher();
      glitchRef.current.forEach(clearTimeout);
      glitchRef.current = [];
      stopFade();
      audio.pause();
      window.removeEventListener("pointerdown", retry);
      window.removeEventListener("keydown", retry);
      window.removeEventListener("pointerdown", unlock);
      const graph = graphRef.current;
      graphRef.current = null;
      if (graph) void graph.ctx.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <audio ref={audioRef} src={song.url} loop preload="auto" />
      <button
        type="button"
        onClick={playing ? stop : start}
        aria-pressed={playing}
        aria-label={playing ? "Spegni la musica di sottofondo" : "Accendi la musica di sottofondo"}
        title={playing ? "Da ogni caduta si nasce — in riproduzione" : "Da ogni caduta si nasce — musica di sottofondo"}
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full border bg-card/90 px-4 py-2.5 text-sm font-semibold text-primary shadow-[var(--shadow-elegant)] backdrop-blur transition-transform hover:-translate-y-0.5"
      >
        {playing ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        <span>Musica</span>
      </button>
    </>
  );
}

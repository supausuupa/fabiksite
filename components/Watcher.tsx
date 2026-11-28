import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import watcher from "@/assets/osservatore.png.asset.json";
import {
  WATCHER_FADE_IN_MS,
  WATCHER_FADE_OUT_MS,
  WATCHER_FIRST_MS,
  WATCHER_HOLD_MS,
  WATCHER_LABEL,
  notifyWatcherAppear,
  nextWatcherGap,
  watcherLabelAnchor,
  watcherEligible,
  watcherFirstDue,
  nextWatcherSpot,
  watcherStyle,
  type WatcherSpot,
} from "@/lib/watcher";

/**
 * Ogni tanto il personaggio compare, piccolo, incollato a un lato dello
 * schermo con la scritta "LUI TI OSSERVA" sopra: ti guarda per un istante e
 * svanisce. Quando appare, la musica si inceppa per un attimo.
 */
export function Watcher({ progress }: { progress: number }) {
  const [spot, setSpot] = useState<WatcherSpot | null>(null);
  const [shown, setShown] = useState(false);
  const hasAppeared = useRef(false);
  const firstAppearance = useRef<(() => void) | null>(null);
  const eligible = watcherEligible(progress);

  useEffect(() => {
    if (!eligible) {
      setShown(false);
      return;
    }
    const timers = new Set<number>();
    const later = (fn: () => void, ms: number) => {
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        fn();
      }, ms);
      timers.add(timer);
      return timer;
    };
    let initialTimer: number | undefined;
    const appear = () => {
      if (initialTimer !== undefined) {
        clearTimeout(initialTimer);
        timers.delete(initialTimer);
        initialTimer = undefined;
      }
      hasAppeared.current = true;
      setSpot((prev) => nextWatcherSpot(prev));
      setShown(false);
      later(() => {
        setShown(true);
        notifyWatcherAppear();
      }, 60);
      later(() => setShown(false), 60 + WATCHER_HOLD_MS);
      later(appear, 60 + WATCHER_HOLD_MS + nextWatcherGap());
    };
    firstAppearance.current = appear;
    initialTimer = later(appear, hasAppeared.current ? nextWatcherGap() : WATCHER_FIRST_MS);
    return () => {
      timers.forEach(clearTimeout);
      firstAppearance.current = null;
    };
  }, [eligible]);

  useEffect(() => {
    if (!hasAppeared.current && watcherFirstDue(progress)) firstAppearance.current?.();
  }, [progress]);

  if (!spot) return null;

  return (
    <div
      className="pointer-events-none fixed z-40"
      style={watcherStyle(spot)}
    >
      <span
        className="absolute bottom-full mb-2 whitespace-nowrap font-display text-xs uppercase tracking-[0.28em] text-destructive transition-opacity ease-in-out"
        style={{
          ...watcherLabelAnchor(spot),
          opacity: shown ? 1 : 0,
          transitionDuration: `${shown ? WATCHER_FADE_IN_MS : WATCHER_FADE_OUT_MS}ms`,
        }}
      >
        <span className="watcher-label">{WATCHER_LABEL}</span>
      </span>
      <Link
        to="/osserva"
        aria-label="Lui ti osserva"
        className="block transition-opacity ease-in-out"
        style={{
          opacity: shown ? 0.6 : 0,
          transitionDuration: `${shown ? WATCHER_FADE_IN_MS : WATCHER_FADE_OUT_MS}ms`,
          pointerEvents: shown ? "auto" : "none",
        }}
      >
        <img
          src={watcher.url}
          alt=""
          width={224}
          height={406}
          className="block h-auto w-full"
          style={{
            filter: "contrast(1.1) drop-shadow(0 2px 12px oklch(0.35 0.02 300 / 0.45))",
          }}
        />
      </Link>
    </div>
  );
}

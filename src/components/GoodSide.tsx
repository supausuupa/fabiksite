import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import angel from "@/assets/angelo-buono.png.asset.json";
import { addRefusal, announceIbanUnlock, readRefusals, atPageBottom, goodSideStage, grantIban, hasIban, ROLL_INTERVAL_MS, rollUnlock } from "@/lib/good-side";
import { startBirdsong } from "@/lib/birdsong";
import { playAngelicBlessing } from "@/lib/angelic-audio";

/** Hidden passage below the page bottom. Calls onUnlock when it opens. */
export function GoodSide({ onUnlock }: { onUnlock?: () => void }) {
  const [open, setOpen] = useState(false);
  const [p, setP] = useState(0);
  const [gift, setGift] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const unlockRef = useRef(onUnlock);
  const stopBlessingRef = useRef<(() => void) | null>(null);
  unlockRef.current = onUnlock;
  useEffect(() => () => stopBlessingRef.current?.(), []);

  // Silent rolls while pushing past the bottom.
  useEffect(() => {
    if (open || hasIban(window.localStorage)) return;
    let lastRoll = 0;
    let touchY = 0;
    const attempt = () => {
      if (!atPageBottom(window.scrollY, window.innerHeight, document.documentElement.scrollHeight)) return;
      const now = Date.now();
      if (now - lastRoll < ROLL_INTERVAL_MS) return;
      lastRoll = now;
      if (rollUnlock(Math.random(), hasIban(window.localStorage), readRefusals(window.localStorage))) {
        unlockRef.current?.();
        setOpen(true);
      }
    };
    const wheel = (e: WheelEvent) => { if (e.deltaY > 0) attempt(); };
    const tstart = (e: TouchEvent) => { touchY = e.touches[0]?.clientY ?? 0; };
    const tmove = (e: TouchEvent) => { if ((e.touches[0]?.clientY ?? 0) < touchY - 10) attempt(); };
    const key = (e: KeyboardEvent) => { if (["ArrowDown", "PageDown", " ", "End"].includes(e.key)) attempt(); };
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("touchstart", tstart, { passive: true });
    window.addEventListener("touchmove", tmove, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", tstart);
      window.removeEventListener("touchmove", tmove);
      window.removeEventListener("keydown", key);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      setP(total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, [open]);

  const s = goodSideStage(p);
  useEffect(() => {
    if (!open || !s.birds || gift) return;
    return startBirdsong();
  }, [open, s.birds, gift]);

  if (!open) return null;

  const fidati = () => {
    grantIban(window.localStorage);
    stopBlessingRef.current?.();
    stopBlessingRef.current = playAngelicBlessing();
    setGift(true);
    window.setTimeout(() => {
      stopBlessingRef.current?.();
      stopBlessingRef.current = null;
      window.scrollTo(0, 0);
      setOpen(false);
      setGift(false);
      announceIbanUnlock();
      void navigate({ to: "/" });
    }, 3500);
  };
  const noGrazie = () => { addRefusal(window.localStorage); window.scrollTo(0, 0); void navigate({ to: "/" }); };

  return (
    <div ref={ref} data-testid="good-side" className="relative z-40 h-[600vh]">
      {gift && <div data-testid="good-side-blessing" className="good-side-blessing" aria-hidden="true" />}
      <div className="pointer-events-none fixed inset-0 z-40" style={{ backgroundColor: `rgba(255,253,245,${s.white})` }} />
      <div
        className="pointer-events-none fixed inset-0 z-40"
        style={{
          opacity: s.light,
          background: "radial-gradient(ellipse at 50% 20%, rgba(255,255,255,1) 0%, rgba(255,240,190,0.85) 25%, rgba(255,248,220,0.35) 55%, transparent 80%)",
        }}
      />
      <div className="pointer-events-none fixed inset-0 z-40 flex flex-col items-center justify-center gap-6 px-6">
        <img
          src={angel.url}
          alt="Una figura angelica sorridente con ali dorate e aureola"
          width={415}
          height={739}
          className="good-side-mirage h-[60vh] w-auto rounded-[40%] object-cover"
          style={{
            opacity: s.angel * 0.95,
            filter: `blur(${(1 - s.angel) * 14}px) brightness(1.1)`,
            maskImage: "radial-gradient(ellipse at center, black 45%, transparent 72%)",
          }}
        />
        <p
          className="font-display text-center text-3xl text-amber-700 md:text-5xl"
          style={{ opacity: s.message, textShadow: "0 0 24px rgba(255,220,140,0.9)" }}
        >
          sei finito nella parte buona del sito
        </p>
      </div>
      <div className="absolute inset-x-0 bottom-0 z-50 flex h-screen flex-col items-center justify-end gap-6 pb-[12vh]">
        {gift ? (
          <p className="good-side-gift rounded-3xl bg-white/80 px-8 py-5 text-center font-display text-3xl text-amber-600 shadow-[0_0_60px_rgba(255,210,120,0.9)]">
            Ti dono il «Codice IBAN»
          </p>
        ) : (
          <>
            <p className="font-display text-4xl text-amber-700">ti fidi?</p>
            <div className="flex gap-6">
              <button type="button" onClick={fidati} className="rounded-full bg-amber-400 px-10 py-3 font-semibold text-white shadow-[0_0_30px_rgba(255,200,90,0.9)] transition-transform hover:scale-105">sì</button>
              <button type="button" onClick={noGrazie} className="rounded-full border border-amber-400 bg-white/70 px-10 py-3 font-semibold text-amber-700 transition-transform hover:scale-105">no</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

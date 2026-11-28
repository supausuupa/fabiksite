import { useMemo } from "react";
import { THUNDER_SECONDS, generaFulmine } from "@/lib/thunder";

/** Tempesta: cielo scuro, pioggia, lampi ripetuti, fulmine ramificato e scritta che svanisce. */
export function ThunderIban({ id }: { id: number }) {
  const rami = useMemo(() => generaFulmine(id % 2147483646), [id]);
  const gocce = useMemo(
    () => Array.from({ length: 90 }, (_, i) => ({ left: (i * 37.7) % 100, delay: ((i * 0.137) % 0.65), dur: 0.35 + ((i * 0.07) % 0.3) })),
    [],
  );
  const d = `${THUNDER_SECONDS}s`;
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" style={{ animation: `storm-in ${d} ease-in forwards` }}>
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 0%, #2a2540 0%, #0a0a12 70%)" }} />
      {gocce.map((g, i) => (
        <span key={i} className="absolute top-0 h-24 w-px bg-linear-to-b from-transparent to-white/50"
          style={{ left: `${g.left}%`, animation: `storm-rain ${g.dur}s linear -${g.delay}s infinite`, transform: "rotate(12deg)" }} />
      ))}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" style={{ animation: "storm-bolt 1.1s linear forwards" }} aria-hidden="true">
        {rami.map((pts, i) => {
          const p = pts.map(([x, y]) => `${x},${y}`).join(" ");
          const w = i === 0 ? 0.6 : 0.25;
          return (
            <g key={i}>
              <polyline points={p} fill="none" stroke="#a8b8ff" strokeWidth={w * 4} strokeOpacity={0.35} vectorEffect="non-scaling-stroke" style={{ filter: "blur(6px)" }} />
              <polyline points={p} fill="none" stroke="#fff" strokeWidth={i === 0 ? 3 : 1.2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            </g>
          );
        })}
      </svg>
      <div className="absolute inset-0 bg-white" style={{ animation: "storm-flash 2.4s linear forwards" }} />
      <div className="absolute inset-0 flex items-center justify-center">
        <p className="px-6 text-center font-display text-4xl text-white md:text-7xl" style={{ animation: `iban-text ${d} ease-in forwards`, textShadow: "0 0 24px #000, 0 0 10px #6b21a8" }}>
          DAMMI IL TUO CODICE IBAN
        </p>
      </div>
    </div>
  );
}

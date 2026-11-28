import { useEffect, useState, type RefObject } from "react";

/**
 * Progresso di scorrimento della pagina: 0 in cima, 1 in fondo.
 * Con startRef, resta 0 finché il fondo di quell'elemento non supera metà schermo.
 * Le letture sono raggruppate in un singolo frame per non rallentare lo scroll.
 */
export function useScrollProgress(startRef?: RefObject<HTMLElement | null>) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;

    const read = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const el = startRef?.current;
      const start = el
        ? Math.max(0, Math.min(max - 8, el.getBoundingClientRect().bottom + window.scrollY - window.innerHeight * 0.5))
        : 0;
      const span = max - start;
      const next = span > 8 ? Math.min(1, Math.max(0, (window.scrollY - start) / span)) : 0;
      setProgress((prev) => (Math.abs(prev - next) < 0.002 ? prev : next));
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };

    read();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return progress;
}

import { useEffect, useRef } from "react";

/**
 * Pioggia e nebbia sullo sfondo: `intensity` (0 → 1) aumenta gocce e foschia.
 * Disegnata su canvas fisso dietro al contenuto, non blocca i clic.
 */
export function RainFog({ intensity }: { intensity: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const intRef = useRef(intensity);
  intRef.current = intensity;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const MAX = 260;
    type Drop = { x: number; y: number; len: number; speed: number; alpha: number };
    let drops: Drop[] = [];
    let w = 0;
    let h = 0;
    const spawn = (anyY: boolean): Drop => ({
      x: Math.random() * w,
      y: anyY ? Math.random() * h : -30,
      len: 10 + Math.random() * 18,
      speed: 7 + Math.random() * 8,
      alpha: 0.25 + Math.random() * 0.45,
    });
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drops = Array.from({ length: MAX }, () => spawn(true));
    };
    resize();
    window.addEventListener("resize", resize);
    let frame = 0;
    const draw = () => {
      const t = intRef.current;
      ctx.clearRect(0, 0, w, h);
      const count = Math.floor(MAX * t * t);
      ctx.strokeStyle = "rgb(90, 95, 110)";
      ctx.lineWidth = 1;
      for (let i = 0; i < count; i++) {
        const d = drops[i]!;
        ctx.globalAlpha = d.alpha * (0.4 + 0.6 * t);
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * 0.15, d.y + d.len);
        ctx.stroke();
        if (!reduce) {
          d.y += d.speed;
          d.x -= d.speed * 0.15;
          if (d.y > h) Object.assign(d, spawn(false));
        }
      }
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: intensity * 0.85,
          background:
            "radial-gradient(ellipse 80% 40% at 20% 100%, oklch(0.9 0 0 / 0.9), transparent 70%), radial-gradient(ellipse 70% 35% at 85% 95%, oklch(0.88 0 0 / 0.8), transparent 70%), linear-gradient(to top, oklch(0.86 0 0 / 0.7), transparent 60%)",
        }}
      />
    </div>
  );
}

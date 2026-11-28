import { useEffect, useRef, useState, type CSSProperties } from "react";
import locandina from "@/assets/fartpornchat-locandina.png.asset.json";
import { isSponsorFramed } from "@/lib/story-sponsor";

const stars = Array.from({ length: 28 }, (_, index) => {
  const angle = (index / 28) * Math.PI * 2;
  return {
    left: `${50 + Math.cos(angle) * 47}%`,
    top: `${50 + Math.sin(angle) * 45}%`,
    "--star-x": `${Math.cos(angle) * 30}px`,
    "--star-y": `${Math.sin(angle) * 30}px`,
    "--star-delay": `${(index % 7) * 45}ms`,
    "--star-size": `${14 + (index % 4) * 6}px`,
  } as CSSProperties;
});

export function StorySponsor() {
  const ref = useRef<HTMLDivElement>(null);
  const [appeared, setAppeared] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const image = element.querySelector("img");
    let done = false;
    let poll = 0;

    const show = () => {
      if (done) return;
      done = true;
      observer.disconnect();
      window.clearInterval(poll);
      // Wait for the picture itself before popping, so the animation never
      // plays on an empty frame.
      if (image && !image.complete) {
        image.addEventListener("load", () => setAppeared(true), { once: true });
        image.addEventListener("error", () => setAppeared(true), { once: true });
        return;
      }
      setAppeared(true);
    };

    const isFramed = (rect: { top: number; height: number }) =>
      isSponsorFramed(rect.top, rect.height, window.innerHeight);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && isFramed(entry.boundingClientRect)) show();
        }
      },
      {
        threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
        rootMargin: "0px 0px -10% 0px",
      },
    );
    observer.observe(element);

    // Safety net: keeps the poster from being skipped if it is already in
    // frame when the page loads, or if the observer misses a fast scroll.
    poll = window.setInterval(() => {
      const rect = element.getBoundingClientRect();
      if (isFramed(rect)) show();
    }, 250);

    return () => {
      observer.disconnect();
      window.clearInterval(poll);
    };
  }, []);

  return (
    <div ref={ref} className={`story-sponsor relative mx-auto my-[17vh] w-full${appeared ? " story-sponsor-visible" : ""}`}>
      <img
        src={locandina.url}
        alt="QUESTA STORIA È STATA OFFERTA DA FARTPORNCHAT.NET!"
        width={1672}
        height={941}
        loading="lazy"
        className="story-sponsor-photo block h-auto w-full rounded-lg"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {stars.map((style, index) => (
          <svg key={index} viewBox="0 0 24 24" className="story-sponsor-star" style={style}>
            <path d="m12 0 3.2 8.8L24 12l-8.8 3.2L12 24l-3.2-8.8L0 12l8.8-3.2Z" fill="currentColor" />
          </svg>
        ))}
      </div>
    </div>
  );
}
import { describe, expect, it } from "vitest";

import { GLITCH_MS, RATE_FONDO, baseTint, dryGain, glitchSteps, playbackRate, reverbWet, sfondoColor } from "@/lib/story-descent";

// Regola della pagina della storia: più si scende, più la musica rallenta e riverbera, lo sfondo diventa grigio.
describe("Discesa nella storia", () => {
  it("in cima la musica è normale e senza riverbero", () => {
    expect(playbackRate(0)).toBe(1);
    expect(reverbWet(0)).toBe(0);
    expect(dryGain(0)).toBe(1);
  });

  it("in fondo la musica è rallentata e piena di riverbero", () => {
    expect(playbackRate(1)).toBeCloseTo(RATE_FONDO, 5);
    expect(playbackRate(1)).toBeLessThan(1);
    expect(reverbWet(1)).toBeGreaterThan(0.5);
  });

  it("rallenta gradualmente scendendo", () => {
    expect(playbackRate(0.5)).toBeLessThan(playbackRate(0.2));
    expect(reverbWet(0.5)).toBeGreaterThan(reverbWet(0.2));
  });

  it("lo sfondo parte crema e finisce grigio neutro, senza viola", () => {
    expect(sfondoColor(0)).toBe("oklch(0.960 0.030 85.0)");
    expect(sfondoColor(1)).toBe("oklch(0.820 0.000 85.0)");
  });

  it("valori assurdi restano dentro la gamma", () => {
    expect(playbackRate(-3)).toBe(1);
    expect(playbackRate(NaN)).toBe(1);
    expect(sfondoColor(5)).toBe(sfondoColor(1));
  });

  it("il glitch dura 450 millisecondi, poco più di prima", () => {
    const steps = glitchSteps(1);
    expect(GLITCH_MS).toBe(450);
    expect(steps.at(-1)?.at).toBe(450);
    expect(steps.length).toBeGreaterThan(2);
  });

  it("il glitch inceppa la musica e poi la riporta com'era", () => {
    const steps = glitchSteps(0.8, () => 0.5);
    expect(steps.some((s) => s.rate !== 0.8)).toBe(true);
    expect(steps.at(-1)).toEqual({ at: GLITCH_MS, rate: 0.8, gain: 1 });
  });

  it("i passi del glitch restano in gamma", () => {
    for (let i = 0; i < 100; i++) {
      for (const s of glitchSteps(0.78)) {
        expect(s.rate).toBeGreaterThan(0);
        expect(s.rate).toBeLessThan(4);
        expect(s.gain).toBeGreaterThanOrEqual(0);
        expect(s.gain).toBeLessThanOrEqual(1);
      }
    }
  });

  it("la base in fondo è a colori in cima e grigia in fondo", () => {
    expect(baseTint(0)).toBe("grayscale(0.00) brightness(1.00)");
    expect(baseTint(1)).toBe("grayscale(0.80) brightness(0.82)");
    expect(baseTint(-2)).toBe(baseTint(0));
    expect(baseTint(7)).toBe(baseTint(1));
  });
});

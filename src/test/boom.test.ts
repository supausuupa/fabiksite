import { describe, expect, it } from "vitest";

import {
  BOOM_GAIN,
  BOOM_SAMPLE_RATE,
  BOOM_SECONDS,
  boomEnvelope,
  boomFrequency,
  renderBoomSamples,
} from "@/lib/boom";
import { renderWindSamples } from "@/lib/wind";

function rms(samples: Float32Array, da: number, a: number) {
  const inizio = Math.max(0, da);
  const fine = Math.min(samples.length, a);
  let sum = 0;
  for (let i = inizio; i < fine; i++) sum += (samples[i] ?? 0) ** 2;
  return Math.sqrt(sum / Math.max(1, fine - inizio));
}

function picco(samples: Float32Array) {
  let p = 0;
  for (const s of samples) p = Math.max(p, Math.abs(s));
  return p;
}

describe("colpo dell'uscita", () => {
  const suono = renderBoomSamples();

  it("ha la durata giusta", () => {
    expect(suono.length).toBe(Math.round(BOOM_SAMPLE_RATE * BOOM_SECONDS));
  });

  it("è forte: quasi a fondo scala", () => {
    expect(picco(suono)).toBeGreaterThanOrEqual(BOOM_GAIN - 0.02);
    expect(picco(suono)).toBeLessThanOrEqual(1);
  });

  it("batte il vento per volume", () => {
    const vento = renderWindSamples();
    expect(rms(suono, 0, suono.length)).toBeGreaterThan(rms(vento, 0, vento.length));
  });

  it("esplode e poi si spegne", () => {
    const terzo = Math.floor(suono.length / 3);
    expect(rms(suono, 0, terzo)).toBeGreaterThan(rms(suono, suono.length - terzo, suono.length));
  });

  it("non ha campioni fuori dal range", () => {
    let guasti = 0;
    for (const s of suono) {
      if (!Number.isFinite(s) || Math.abs(s) > 1) guasti++;
    }
    expect(guasti).toBe(0);
  });

  it("la nota grave scende davvero", () => {
    expect(boomFrequency(0)).toBeGreaterThan(boomFrequency(BOOM_SECONDS * 0.9));
  });

  it("l'inviluppo parte da zero e tiene il colpo", () => {
    expect(boomEnvelope(0)).toBe(0);
    expect(boomEnvelope(0.01)).toBeGreaterThan(0.8);
    expect(boomEnvelope(BOOM_SECONDS * 0.9)).toBeLessThan(0.1);
  });
});

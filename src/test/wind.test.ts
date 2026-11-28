import { describe, expect, it } from "vitest";

import {
  renderWindSamples,
  WIND_FADE_SECONDS,
  WIND_GAIN,
  WIND_SAMPLE_RATE,
  WIND_SECONDS,
  windCutoff,
  windEnvelope,
} from "@/lib/wind";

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

describe("vento", () => {
  const suono = renderWindSamples();

  it("è lungo un ciclo meno la ricucitura", () => {
    expect(suono.length).toBe(Math.round(WIND_SAMPLE_RATE * (WIND_SECONDS - WIND_FADE_SECONDS)));
  });

  it("non ha campioni fuori dal range", () => {
    let guasti = 0;
    for (const s of suono) {
      if (!Number.isFinite(s) || Math.abs(s) > 1) guasti++;
    }
    expect(guasti).toBe(0);
  });

  it("resta un sottofondo: picco e energia bassi", () => {
    expect(picco(suono)).toBeCloseTo(WIND_GAIN, 2);
    const energia = rms(suono, 0, suono.length);
    expect(energia).toBeGreaterThan(0.01);
    expect(energia).toBeLessThan(0.2);
  });

  it("il loop non si sente: inizio e fine hanno la stessa energia", () => {
    const bordo = 1500;
    const inizio = rms(suono, 0, bordo);
    const fine = rms(suono, suono.length - bordo, suono.length);
    expect(inizio).toBeGreaterThan(fine / 3);
    expect(fine).toBeGreaterThan(inizio / 3);
  });

  it("è sempre lo stesso", () => {
    const altro = renderWindSamples();
    expect(altro.length).toBe(suono.length);
    expect(altro[0]).toBe(suono[0]);
    expect(altro[suono.length - 1]).toBe(suono[suono.length - 1]);
  });

  it("le raffiche restano tra 0 e 1", () => {
    for (const fase of [0, 0.25, 0.5, 0.75, 1]) {
      const env = windEnvelope(fase);
      expect(env).toBeGreaterThanOrEqual(0);
      expect(env).toBeLessThanOrEqual(1);
    }
  });

  it("il filtro sta su frequenze udibili", () => {
    for (const fase of [0, 0.3, 0.6, 0.9]) {
      const hz = windCutoff(fase, WIND_SAMPLE_RATE);
      expect(hz).toBeGreaterThan(40);
      expect(hz).toBeLessThan(WIND_SAMPLE_RATE / 2);
    }
  });
});

import { describe, expect, it } from "vitest";

import { PAROLE, PAROLA_FADE, parolaOpacita, SOGLIE, tuttePremute } from "@/lib/osserva";

describe("parole della pagina buia", () => {
  it("sono tre, nell'ordine giusto", () => {
    expect([...PAROLE]).toEqual(["lui", "ti", "osserva"]);
    expect(SOGLIE.length).toBe(3);
  });

  it("si accendono una alla volta, scendendo", () => {
    expect(parolaOpacita(0, 0)).toBe(0);
    expect(parolaOpacita(0.3, 0)).toBe(1);
    expect(parolaOpacita(0.3, 1)).toBe(0);
    expect(parolaOpacita(0.6, 1)).toBe(1);
    expect(parolaOpacita(0.6, 2)).toBe(0);
    expect(parolaOpacita(0.9, 2)).toBe(1);
  });

  it("a metà discesa la terza è ancora spenta", () => {
    expect(parolaOpacita(0.5, 0)).toBe(1);
    expect(parolaOpacita(0.5, 1)).toBeGreaterThan(0);
    expect(parolaOpacita(0.5, 2)).toBe(0);
  });

  it("ognuna ci mette il suo tempo a comparire", () => {
    const soglia = SOGLIE[0] ?? 0;
    expect(parolaOpacita(soglia, 0)).toBe(0);
    expect(parolaOpacita(soglia + PAROLA_FADE, 0)).toBe(1);
  });

  it("nessuna parola ha una soglia oltre la fine della pagina", () => {
    for (const soglia of SOGLIE) expect(soglia + PAROLA_FADE).toBeLessThan(1);
  });

  it("per uscire servono tutte e tre", () => {
    expect(tuttePremute({})).toBe(false);
    expect(tuttePremute({ lui: true })).toBe(false);
    expect(tuttePremute({ lui: true, ti: true })).toBe(false);
    expect(tuttePremute({ lui: true, ti: true, osserva: true })).toBe(true);
    expect(tuttePremute({ lui: true, ti: false, osserva: true })).toBe(false);
  });
});

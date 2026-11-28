// La pagina di "LUI TI OSSERVA": le parole compaiono scendendo, e per uscire
// bisogna premarle tutte e tre. Qui stanno le regole, senza interfaccia.

export const PAROLE = ["lui", "ti", "osserva"] as const;
export type Parola = (typeof PAROLE)[number];

/** A che punto della discesa ogni parola si accende. */
export const SOGLIE: readonly number[] = [0.12, 0.42, 0.72];
/** Quanto serve per farla comparire del tutto. */
export const PAROLA_FADE = 0.1;

const clamp01 = (t: number) => (Number.isFinite(t) ? Math.min(1, Math.max(0, t)) : 0);

/** Opacità della parola `index` alla discesa `progress`: 0 finché non tocca a lei. */
export function parolaOpacita(progress: number, index: number): number {
  const soglia = SOGLIE[index];
  if (soglia === undefined) return 0;
  return clamp01((progress - soglia) / PAROLA_FADE);
}

/** true solo quando tutte e tre sono state premute. */
export function tuttePremute(premute: Partial<Record<Parola, boolean>>): boolean {
  return PAROLE.every((p) => premute[p] === true);
}

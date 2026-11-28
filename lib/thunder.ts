// Durata dell'effetto tempesta: quanto il tuono registrato (6 s, con dissolvenza finale).
export const THUNDER_SECONDS = 6;

export type Punto = [number, number];

/** Fulmine frastagliato: tronco principale con rami, in coordinate 0..100 x 0..100. */
export function generaFulmine(seed: number): Punto[][] {
  let s = seed || 1;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const ramo = (x: number, y: number, fine: number, passi: number, spread: number): Punto[] => {
    const pts: Punto[] = [[x, y]];
    const dy = (fine - y) / passi;
    for (let i = 0; i < passi; i++) {
      x += (r() - 0.5) * spread;
      y += dy * (0.6 + r() * 0.8);
      pts.push([x, Math.min(y, fine)]);
    }
    return pts;
  };
  const tronco = ramo(40 + r() * 20, 0, 100, 22, 9);
  const rami = [tronco];
  for (let i = 3; i < tronco.length - 4; i += 3 + Math.floor(r() * 3)) {
    const [x, y] = tronco[i]!;
    rami.push(ramo(x, y, y + 15 + r() * 25, 6, 12));
  }
  return rami;
}

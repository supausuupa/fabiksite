// Il rumore forte quando esci dalla pagina di "LUI TI OSSERVA": una scarica di
// rumore grave e secco, sintetizzato al volo (nessuna registrazione, niente copyright).

export const BOOM_SAMPLE_RATE = 44100;
export const BOOM_SECONDS = 1.4;
/** Picco quasi a fondo scala: deve dare un colpo. */
export const BOOM_GAIN = 0.95;
/** Attacco rapidissimo: il colpo arriva subito. */
export const BOOM_ATTACK_MS = 8;

const clamp01 = (t: number) => (Number.isFinite(t) ? Math.min(1, Math.max(0, t)) : 0);

function pseudoCasuale(i: number) {
  const x = Math.sin(i * 78.233 + 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

/** Inviluppo del colpo: attacco in pochi millisecondi, poi un crollo lento. */
export function boomEnvelope(t: number, seconds: number = BOOM_SECONDS) {
  const tt = Number.isFinite(t) ? Math.max(0, t) : 0;
  const attacco = Math.min(1, tt / (BOOM_ATTACK_MS / 1000));
  const coda = Math.exp(-tt * 3.6);
  return clamp01(attacco * coda);
}

/** Nota grave che cala: da 130 Hz a 26 Hz nel tempo del colpo. */
export function boomFrequency(t: number, seconds: number = BOOM_SECONDS) {
  const tt = Number.isFinite(t) ? Math.max(0, t) : 0;
  const k = clamp01(tt / (seconds || 1));
  return 130 * Math.pow(26 / 130, k);
}

/** Campioni del colpo, già portati al volume giusto. */
export function renderBoomSamples(
  sampleRate: number = BOOM_SAMPLE_RATE,
  seconds: number = BOOM_SECONDS,
): Float32Array {
  const totale = Math.max(2, Math.round(sampleRate * seconds));
  const out = new Float32Array(totale);

  let fase = 0;
  let passaBasso = 0;
  let scuro = 0;

  for (let i = 0; i < totale; i++) {
    const t = i / sampleRate;
    const n = pseudoCasuale(i) * 2 - 1;

    // rumore reso cupo da un passa-basso che si chiude col tempo
    const k = 1 - Math.exp((-2 * Math.PI * (900 - 700 * clamp01(t / seconds))) / sampleRate);
    passaBasso += k * (n - passaBasso);
    scuro += 0.02 * (n - scuro);

    fase += (2 * Math.PI * boomFrequency(t, seconds)) / sampleRate;
    const tono = Math.sin(fase) + 0.35 * Math.sin(2 * fase);
    const corpo = passaBasso * 0.9 + scuro * 2.2;

    const s = (tono * 0.75 + corpo * 0.6) * boomEnvelope(t, seconds);
    out[i] = Math.tanh(s * 1.6); // saturazione morbida: più corpo, meno picchi
  }

  let picco = 0;
  for (const s of out) picco = Math.max(picco, Math.abs(s));
  const scala = picco > 0 ? BOOM_GAIN / picco : 0;
  for (let i = 0; i < out.length; i++) out[i] = (out[i] ?? 0) * scala;
  return out;
}

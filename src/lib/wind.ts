// Il suono del vento: rumore filtrato con raffiche lente, sintetizzato al volo.
// Nessuna registrazione, quindi niente copyright, e il ciclo è senza cuciture.

export const WIND_SAMPLE_RATE = 44100;
/** Durata del ciclo prima del ricucito. */
export const WIND_SECONDS = 8;
/** Volume di picco: deve restare un sottofondo. */
export const WIND_GAIN = 0.3;
/** Tratto di sovrapposizione che rende il ciclo continuo. */
export const WIND_FADE_SECONDS = 0.35;

const clamp01 = (t: number) => (Number.isFinite(t) ? Math.min(1, Math.max(0, t)) : 0);

/** Rumore deterministico: stesso risultato a ogni esecuzione. */
function pseudoCasuale(i: number) {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** Inviluppo delle raffiche: 0..1, con un numero intero di cicli per ciclo. */
export function windEnvelope(fase: number) {
  const f = Number.isFinite(fase) ? fase : 0;
  const due = Math.PI * 2;
  const raffica = 0.62 + 0.3 * Math.sin(due * f) + 0.12 * Math.sin(due * 3 * f + 1.1);
  return clamp01(raffica);
}

/** Taglio del filtro in Hz: sale e scende lentamente, come il vento vero. */
export function windCutoff(fase: number, sampleRate: number) {
  const f = Number.isFinite(fase) ? fase : 0;
  const hz = 330 + 190 * Math.sin(Math.PI * 2 * 2 * f) + 70 * Math.sin(Math.PI * 2 * 5 * f + 0.7);
  return Math.max(40, Math.min(sampleRate * 0.45, hz));
}

/**
 * Campioni del vento, già ricuciti per girare in loop senza click.
 * La lunghezza restituita è `round(sampleRate * (WIND_SECONDS - WIND_FADE_SECONDS))`.
 */
export function renderWindSamples(
  sampleRate: number = WIND_SAMPLE_RATE,
  seconds: number = WIND_SECONDS,
): Float32Array {
  const totale = Math.max(2, Math.round(sampleRate * seconds));
  const cucitura = Math.max(1, Math.min(totale - 1, Math.round(sampleRate * WIND_FADE_SECONDS)));
  const ciclo = totale - cucitura;
  const out = new Float32Array(totale);

  let scuro = 0; // passa-basso profondo (ronzio)
  let medio = 0; // passa-basso medio (fruscio)
  let acuto = 0; // passa-banda (il fischio in lontananza)

  for (let i = 0; i < totale; i++) {
    const fase = i / ciclo;
    const n = pseudoCasuale(i) * 2 - 1;
    const k = 1 - Math.exp((-2 * Math.PI * windCutoff(fase, sampleRate)) / sampleRate);
    scuro += k * (n - scuro);
    medio += 0.32 * (n - medio);
    acuto = 0.94 * acuto + 0.06 * (n - acuto);

    const env = windEnvelope(fase);
    const corpo = scuro * 1.7 + medio * 0.5;
    const fischio = acuto * 0.22 * (0.35 + 0.65 * env);
    out[i] = (corpo + fischio) * (0.25 + 0.75 * env);
  }

  // Ricucito: la coda si scioglie nell'inizio, così il loop non si sente.
  for (let i = 0; i < cucitura; i++) {
    const x = i / cucitura;
    out[i] = out[i]! * x + out[ciclo + i]! * (1 - x);
  }

  const loop = out.slice(0, ciclo);
  let picco = 0;
  for (const s of loop) picco = Math.max(picco, Math.abs(s));
  const scala = picco > 0 ? WIND_GAIN / picco : 0;
  for (let i = 0; i < loop.length; i++) loop[i] = (loop[i] ?? 0) * scala;
  return loop;
}

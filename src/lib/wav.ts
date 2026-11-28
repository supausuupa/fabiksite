// Codifica PCM 16 bit in un file WAV: serve per suonare i rumori sintetizzati
// senza doverne caricare uno da internet (niente copyright, niente file).

/** Trasforma campioni -1..1 in un Blob audio/wav. */
export function encodeWav(samples: Float32Array, sampleRate: number): Blob {
  const bytes = samples.length * 2;
  const buffer = new ArrayBuffer(44 + bytes);
  const view = new DataView(buffer);

  const scrivi = (offset: number, testo: string) => {
    for (let i = 0; i < testo.length; i++) view.setUint8(offset + i, testo.charCodeAt(i));
  };

  scrivi(0, "RIFF");
  view.setUint32(4, 36 + bytes, true);
  scrivi(8, "WAVE");
  scrivi(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  scrivi(36, "data");
  view.setUint32(40, bytes, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i] ?? 0));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: "audio/wav" });
}

/** URL temporaneo (blob:) pronto per un <audio>. */
export function wavUrl(samples: Float32Array, sampleRate: number): string {
  return URL.createObjectURL(encodeWav(samples, sampleRate));
}

import raw from "./word-allowlist-data.txt?raw";
import { isSolution } from "./secret-wordle";

// Vocabolario delle parole ammesse nel Wordle: parole reali di 5 lettere,
// italiane e inglesi (napolux/paroleitaliane, xajkep/wordlists, snowball-data,
// dwyl/english-words), più le sei soluzioni segrete del gioco.
const WORDS = new Set(raw.split("\n").filter(word => /^[a-z]{5}$/.test(word)));

export const KNOWN_WORD_COUNT = WORDS.size;

export function isKnownWord(word: string) {
  return WORDS.has(word);
}

/** Una parola è un tentativo valido se esiste nel vocabolario o se è una delle soluzioni. */
export function isAllowedGuess(word: string) {
  return isSolution(word) || WORDS.has(word);
}

import assess from "compare-words";

export const SOLUTIONS = ["fabik", "fisco", "ciban", "hiron", "cyccc", "supah"] as const;
export type Solution = (typeof SOLUTIONS)[number];
export const MAX_GUESSES = 6;
export type Game = { solution: Solution | null; guesses: string[]; failed: Solution[]; unlocked: boolean };
export const STORAGE_KEY = "fabik-secret-wordle";
export const isSolution = (value: unknown): value is Solution => SOLUTIONS.some(word => word === value);
export function newGame(failed: Solution[], random: number): Game {
  const remaining = SOLUTIONS.filter(word => !failed.includes(word));
  const index = Math.min(remaining.length - 1, Math.max(0, Math.floor(random * remaining.length)));
  return { solution: remaining[index] ?? null, guesses: [], failed: [...failed], unlocked: false };
}
export function gameStatus(game: Game) {
  if (!game.solution) return "exhausted";
  if (game.guesses.includes(game.solution)) return "won";
  return game.guesses.length >= MAX_GUESSES ? "lost" : "playing";
}
export function submitGuess(game: Game, guess: string, isAllowed?: (word: string) => boolean): Game {
  const normalized = guess.trim().toLowerCase();
  if (gameStatus(game) !== "playing" || !/^[a-z]{5}$/.test(normalized)) return game;
  if (isAllowed && !isAllowed(normalized)) return game;
  const next = { ...game, guesses: [...game.guesses, normalized] };
  if (gameStatus(next) === "lost" && next.solution && !next.failed.includes(next.solution)) {
    next.failed = [...next.failed, next.solution];
  }
  return next;
}
export function acceptsPassword(game: Game, password: string) {
  return gameStatus(game) === "won" && password.trim().toLowerCase() === game.solution;
}
export function scoreGuess(solution: Solution, guess: string) {
  return assess(solution, guess);
}

// A tab-scoped game, not an account credential or a security boundary.
let fallback: Game | null = null;
export function readGame(): Game | null {
  try {
    const raw: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null");
    if (!raw || typeof raw !== "object") return null;
    const value = raw as Record<string, unknown>;
    if (!(value['solution'] === null || isSolution(value['solution'])) ||
        !Array.isArray(value['failed']) || !value['failed'].every(isSolution) ||
        !Array.isArray(value['guesses']) || !value['guesses'].every(g => typeof g === "string" && /^[a-z]{5}$/.test(g))) return null;
    return { solution: value['solution'], failed: value['failed'], guesses: value['guesses'], unlocked: value['unlocked'] === true };
  } catch { return fallback; }
}
export function saveGame(game: Game) {
  fallback = game;
  try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(game)); } catch { /* Keep this tab's in-memory game. */ }
}
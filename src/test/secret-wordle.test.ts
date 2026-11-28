import { describe, expect, it } from "vitest";
import { acceptsPassword, gameStatus, MAX_GUESSES, newGame, scoreGuess, SOLUTIONS, submitGuess } from "@/lib/secret-wordle";
import { isAllowedGuess, isKnownWord, KNOWN_WORD_COUNT } from "@/lib/word-allowlist";

describe("piccolo segretino", () => {
  it("sceglie esclusivamente tra le sei soluzioni richieste", () => {
    expect([...SOLUTIONS]).toEqual(["fabik", "fisco", "ciban", "hiron", "cyccc", "supah"]);
    SOLUTIONS.forEach((word, i) => expect(newGame([], (i + 0.1) / 6).solution).toBe(word));
  });
  it("non accetta password prima di vincere", () => {
    expect(acceptsPassword(newGame([], 0), "fabik")).toBe(false);
  });
  it("solo la propria soluzione sblocca dopo la vittoria", () => {
    for (let i = 0; i < SOLUTIONS.length; i++) {
      const game = newGame([], (i + 0.1) / 6);
      const won = submitGuess(game, game.solution ?? "");
      expect(gameStatus(won)).toBe("won");
      for (const password of SOLUTIONS) expect(acceptsPassword(won, password)).toBe(password === game.solution);
    }
  });
  it("sei errori perdono la partita e registrano la parola fallita", () => {
    expect(MAX_GUESSES).toBe(6);
    let game = newGame([], 0);
    for (let i = 0; i < 5; i++) game = submitGuess(game, "fisco");
    expect(gameStatus(game)).toBe("playing");
    game = submitGuess(game, "fisco");
    expect(gameStatus(game)).toBe("lost");
    expect(game.failed).toEqual(["fabik"]);
    expect(submitGuess(game, "fabik")).toEqual(game);
  });
  it("non ripropone nessuna parola già fallita", () => {
    for (let i = 0; i < 100; i++) expect(newGame(["fabik", "cyccc"], i / 100).solution).not.toMatch(/^(fabik|cyccc)$/);
  });
  it("dopo sei soluzioni fallite non resta alcuna partita", () => {
    expect(gameStatus(newGame([...SOLUTIONS], 0.5))).toBe("exhausted");
    expect(newGame([...SOLUTIONS], 0).solution).toBeNull();
  });
  it("gestisce correttamente le lettere ripetute di cyccc", () => {
    expect(scoreGuess("cyccc", "ccccc").map(pair => pair[1])).toEqual(["correct", "absent", "correct", "correct", "correct"]);
  });
  it("rifiuta tentativi che non hanno cinque lettere", () => {
    const game = newGame([], 0);
    expect(submitGuess(game, "a")).toBe(game);
    expect(submitGuess(game, "12345")).toBe(game);
  });
  it("ammette solo parole vere del vocabolario, oltre alle soluzioni", () => {
    expect(KNOWN_WORD_COUNT).toBeGreaterThan(15000);
    for (const word of ["latte", "vetro", "suono", "mouse", "house", "fisco"]) expect(isKnownWord(word)).toBe(true);
    for (const word of ["xyzqq", "aaaaa", "qwert", "zzzzz", "fabik".slice(0, 5)]) expect(isKnownWord(word)).toBe(false);
    SOLUTIONS.forEach(word => expect(isAllowedGuess(word)).toBe(true));
  });
  it("un tentativo fuori vocabolario non consuma una riga", () => {
    const game = newGame([], 0);
    expect(submitGuess(game, "qwert", isAllowedGuess)).toBe(game);
    expect(gameStatus(submitGuess(game, "latte", isAllowedGuess))).toBe("playing");
    expect(submitGuess(game, "latte", isAllowedGuess).guesses).toEqual(["latte"]);
  });
});
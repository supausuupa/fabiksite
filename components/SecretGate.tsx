import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { LockKeyhole, ArrowRight, Delete, CornerDownLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { acceptsPassword, gameStatus, MAX_GUESSES, newGame, readGame, saveGame, scoreGuess, submitGuess, type Game } from "@/lib/secret-wordle";

export function SecretGate() {
  const navigate = useNavigate();
  const [game, setGame] = useState<Game | null>(null);
  const [open, setOpen] = useState(false);
  const [guess, setGuess] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    const begin = (failed: Game["failed"]) => {
      const next = newGame(failed, Math.random());
      saveGame(next);
      setGame(next);
      setGuess("");
      setPassword("");
      setError("");
      setOpen(false);
    };
    begin(readGame()?.failed ?? []);
  }, []);
  const status = game ? gameStatus(game) : "playing";
  const update = (next: Game) => { saveGame(next); setGame(next); };
  const enterGuess = async (event?: FormEvent) => {
    event?.preventDefault();
    if (!game) return;
    const word = guess.trim().toLowerCase();
    if (word.length !== 5) { setError("Servono 5 lettere."); return; }
    const { isAllowedGuess } = await import("@/lib/word-allowlist");
    if (!isAllowedGuess(word)) { setError("Parola non trovata nel vocabolario."); return; }
    update(submitGuess(game, word, isAllowedGuess));
    setGuess(""); setError("");
  };
  const unlock = (event: FormEvent) => {
    event.preventDefault();
    if (!game || !acceptsPassword(game, password)) { setError("Password errata."); return; }
    update({ ...game, unlocked: true });
    void navigate({ to: "/coming-soon" });
  };
  const clickGate = () => {
    if (status === "lost" || status === "exhausted") { void navigate({ to: "/coglione" }); return; }
    setOpen(true);
  };
  const key = (letter: string) => {
    if (status !== "playing") return;
    if (letter === "DELETE") setGuess(value => value.slice(0, -1));
    else if (letter === "ENTER") enterGuess();
    else setGuess(value => (value + letter.toLowerCase()).slice(0, 5));
  };
  return <>
    <Button size="lg" variant={status === "exhausted" ? "destructive" : "default"} disabled={!game} onClick={clickGate}>
      <LockKeyhole aria-hidden="true" />{status === "exhausted" ? "coglioneeeee" : "piccolo segretino"}
    </Button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="secret-wordle max-h-[95dvh] w-[calc(100%-24px)] max-w-md overflow-y-auto p-5 sm:p-6">
        <DialogTitle className="font-display text-2xl text-primary">Piccolo segretino</DialogTitle>
        <DialogDescription>{status === "won" ? "Parola trovata." : status === "lost" ? "Tentativi esauriti." : `Wordle · ${game?.guesses.length ?? 0} / ${MAX_GUESSES}`}</DialogDescription>
        <div className="mx-auto grid w-full max-w-[280px] grid-cols-5 gap-1.5" aria-label="Griglia Wordle">
          {Array.from({ length: MAX_GUESSES }, (_, row) => {
            const submitted = game?.guesses[row];
            const letters = submitted ?? (row === game?.guesses.length ? guess : "");
            const scores = submitted && game?.solution ? scoreGuess(game.solution, submitted) : [];
            return Array.from({ length: 5 }, (_, col) => <div key={`${row}-${col}`} aria-label={scores[col] ? `${letters[col]}: ${scores[col]?.[1]}` : undefined} className={`wordle-tile ${scores[col] ? `wordle-${scores[col]?.[1]}` : ""}`}>{letters[col]}</div>);
          })}
        </div>
        {status === "playing" && <>
          <form onSubmit={enterGuess} className="flex gap-2">
            <input aria-label="Tentativo" value={guess} onChange={e => { setGuess(e.target.value.replace(/[^a-z]/gi, "").toLowerCase().slice(0, 5)); setError(""); }} autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={5} className="min-w-0 flex-1 rounded-md border bg-background px-3 py-2 uppercase text-foreground" />
            <Button type="submit" size="icon" aria-label="Invia tentativo"><CornerDownLeft /></Button>
          </form>
          <div className="space-y-1.5" aria-label="Tastiera">
            {["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"].map((row, i) => <div key={row} className="flex justify-center gap-1">
              {i === 2 && <Button variant="secondary" className="h-10 px-2" aria-label="Conferma parola" onClick={() => key("ENTER")}><CornerDownLeft /></Button>}
              {row.split("").map(letter => {
                const marks = game?.guesses.flatMap(g => game.solution ? scoreGuess(game.solution, g).filter(pair => pair[0] === letter.toLowerCase()).map(pair => pair[1]) : []) ?? [];
                const mark = marks.includes("correct") ? "correct" : marks.includes("present") ? "present" : marks.includes("absent") ? "absent" : "";
                return <Button key={letter} variant="secondary" className={`h-10 min-w-0 flex-1 max-w-9 px-0 ${mark ? `wordle-${mark}` : ""}`} onClick={() => key(letter)}>{letter}</Button>;
              })}
              {i === 2 && <Button variant="secondary" className="h-10 px-2" aria-label="Cancella lettera" onClick={() => key("DELETE")}><Delete /></Button>}
            </div>)}
          </div>
        </>}
        {status === "won" && <form onSubmit={unlock} className="flex gap-2">
          <input type="password" aria-label="Password" placeholder="Password" autoComplete="off" value={password} onChange={e => { setPassword(e.target.value); setError(""); }} className="min-w-0 flex-1 rounded-md border bg-background px-3 py-2 text-foreground" />
          <Button type="submit" aria-label="Sblocca segreto"><ArrowRight /></Button>
        </form>}
        {status === "lost" && <Button onClick={clickGate}>piccolo segretino <ArrowRight /></Button>}
        <p role="status" className="min-h-5 text-sm text-destructive">{error}</p>
      </DialogContent>
    </Dialog>
  </>;
}
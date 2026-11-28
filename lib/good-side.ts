// Pure, browser-safe rules for the hidden "good side" below the page bottom.

/** Chance that one push past the bottom unlocks the passage: 1 in 100. */
export const UNLOCK_CHANCE = 1 / 100;
export const REFUSALS_KEY = "fabik-parte-buona-rifiuti";

/** Each "no" halves the chance, but it never reaches zero. */
export function unlockChance(refusals: number): number {
  return UNLOCK_CHANCE / 2 ** Math.max(0, refusals);
}
/** Minimum time between two rolls, so one long scroll is not many rolls. */
export const ROLL_INTERVAL_MS = 250;
export const IBAN_KEY = "fabik-codice-iban";
export const IBAN_CELEBRATION_KEY = "fabik-iban-celebrazione";
export const IBAN_NOTICE_MS = 3200;

export function rollUnlock(random: number, alreadyUnlocked: boolean, refusals = 0): boolean {
  if (alreadyUnlocked) return false;
  return random < unlockChance(refusals);
}

export function atPageBottom(scrollY: number, viewport: number, docHeight: number): boolean {
  return scrollY + viewport >= docHeight - 2;
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ramp = (p: number, from: number, to: number) => clamp((p - from) / (to - from));

/** Stages of the descent through the good side, from progress 0..1. */
export function goodSideStage(p: number) {
  return {
    white: ramp(p, 0.05, 0.35),
    light: ramp(p, 0.2, 0.55),
    angel: ramp(p, 0.4, 0.6),
    birds: p >= 0.42,
    // Fades out before the "ti fidi?" choice rises, so they never overlap.
    message: Math.min(ramp(p, 0.55, 0.65), 1 - ramp(p, 0.8, 0.88)),
  };
}

export function hasIban(storage: Pick<Storage, "getItem"> | null): boolean {
  try {
    return storage?.getItem(IBAN_KEY) === "1";
  } catch {
    return false;
  }
}

export function grantIban(storage: Pick<Storage, "setItem"> | null): void {
  try {
    storage?.setItem(IBAN_KEY, "1");
    storage?.setItem(IBAN_CELEBRATION_KEY, "1");
  } catch {
    /* storage unavailable */
  }
}

export function hasPendingIbanCelebration(storage: Pick<Storage, "getItem"> | null): boolean {
  try {
    return storage?.getItem(IBAN_CELEBRATION_KEY) === "1";
  } catch {
    return false;
  }
}

export function clearIbanCelebration(storage: Pick<Storage, "removeItem"> | null): void {
  try {
    storage?.removeItem(IBAN_CELEBRATION_KEY);
  } catch {
    /* storage unavailable */
  }
}

export function readRefusals(storage: Pick<Storage, "getItem"> | null): number {
  try {
    const n = Number(storage?.getItem(REFUSALS_KEY) ?? 0);
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

export function addRefusal(storage: Pick<Storage, "getItem" | "setItem"> | null): void {
  try {
    storage?.setItem(REFUSALS_KEY, String(readRefusals(storage) + 1));
  } catch {
    /* storage unavailable */
  }
}

/** Announces the IBAN so the home badge can appear without reloading. */

/** Lets an already-mounted home show the achievement without a reload. */
export const IBAN_UNLOCKED_EVENT = "fabik-iban-unlocked";

export function announceIbanUnlock(): void {
  try {
    window.dispatchEvent(new Event(IBAN_UNLOCKED_EVENT));
  } catch {
    /* not in a browser */
  }
}

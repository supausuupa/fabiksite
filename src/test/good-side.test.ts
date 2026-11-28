import { describe, expect, it } from "vitest";
import { addRefusal, announceIbanUnlock, clearIbanCelebration, hasPendingIbanCelebration, IBAN_NOTICE_MS, readRefusals, unlockChance, atPageBottom, goodSideStage, grantIban, hasIban, rollUnlock, UNLOCK_CHANCE, IBAN_UNLOCKED_EVENT } from "@/lib/good-side";

describe("good side", () => {
  it("unlocks only on a very low roll", () => {
    expect(UNLOCK_CHANCE).toBeCloseTo(1 / 100, 10);
    expect(unlockChance(0)).toBeCloseTo(1 / 100, 10);
    expect(rollUnlock(0, false)).toBe(true);
    expect(rollUnlock(1 / 100, false)).toBe(false);
    expect(rollUnlock(0.5, false)).toBe(false);
  });
  it("announces the IBAN immediately so the home badge can appear without reloading", () => {
    let fired = 0;
    const on = () => { fired += 1; };
    window.addEventListener(IBAN_UNLOCKED_EVENT, on);
    announceIbanUnlock();
    window.removeEventListener(IBAN_UNLOCKED_EVENT, on);
    expect(fired).toBe(1);
  });
  it("can never trigger again once the IBAN is owned", () => {
    expect(rollUnlock(0, true)).toBe(false);
  });
  it("rolls only at the bottom of the page", () => {
    expect(atPageBottom(1000, 800, 1800)).toBe(true);
    expect(atPageBottom(900, 800, 1800)).toBe(false);
  });
  it("whitens before the angel and message appear", () => {
    const s = goodSideStage(0.3);
    expect(s.white).toBeGreaterThan(0);
    expect(s.angel).toBe(0);
    expect(s.birds).toBe(false);
    expect(goodSideStage(0.7).message).toBe(1);
  });
  it("keeps the IBAN permanently once granted", () => {
    const m = new Map<string, string>();
    const st = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
    expect(hasIban(st)).toBe(false);
    grantIban(st);
    expect(hasIban(st)).toBe(true);
    expect(hasPendingIbanCelebration(st)).toBe(true);
  });
  it("shows the home notice before the badge and clears its pending state afterwards", () => {
    expect(IBAN_NOTICE_MS).toBe(3200);
    const m = new Map<string, string>();
    const st = {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
      removeItem: (k: string) => void m.delete(k),
    };
    grantIban(st);
    expect(hasPendingIbanCelebration(st)).toBe(true);
    clearIbanCelebration(st);
    expect(hasPendingIbanCelebration(st)).toBe(false);
    expect(hasIban(st)).toBe(true);
  });
  it("each no makes it rarer but still possible", () => {
    expect(unlockChance(1)).toBeLessThan(unlockChance(0));
    expect(unlockChance(5)).toBeGreaterThan(0);
    expect(rollUnlock(unlockChance(0) * 0.9, false, 1)).toBe(false);
    expect(rollUnlock(0, false, 3)).toBe(true);
    const m = new Map<string, string>();
    const st = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
    addRefusal(st); addRefusal(st);
    expect(readRefusals(st)).toBe(2);
  });
  it("hides the message before the choice", () => {
    expect(goodSideStage(0.95).message).toBe(0);
  });
});

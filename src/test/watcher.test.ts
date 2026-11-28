import { describe, expect, it } from "vitest";

import {
  WATCHER_FADE_IN_MS,
  WATCHER_FADE_OUT_MS,
  WATCHER_FIRST_MS,
  WATCHER_HOLD_MS,
  WATCHER_GAP_MAX_MS,
  WATCHER_GAP_MIN_MS,
  WATCHER_LABEL,
  WATCHER_SIZE_MAX,
  WATCHER_SIZE_MIN,
  nextWatcherGap,
  watcherLabelAnchor,
  watcherEligible,
  watcherFirstDue,
  watcherSpot,
  watcherStyle,
} from "@/lib/watcher";

// Regola della pagina della storia: il personaggio sta solo ai lati, piccolo e rado.
describe("Il personaggio che osserva", () => {
  it("sta incollato a un lato, mai in mezzo alla pagina", () => {
    for (let i = 0; i < 200; i++) {
      const spot = watcherSpot();
      const style = watcherStyle(spot);
      expect(["left", "right"]).toContain(spot.side);
      if (spot.side === "left") {
        expect(style.left).toBeLessThanOrEqual(0);
        expect(style.right).toBeUndefined();
      } else {
        expect(style.right).toBeLessThanOrEqual(0);
        expect(style.left).toBeUndefined();
      }
    }
  });

  it("è piccolo: tra 72 e 108 px di larghezza", () => {
    for (let i = 0; i < 200; i++) {
      const size = watcherSpot().size;
      expect(size).toBeGreaterThanOrEqual(WATCHER_SIZE_MIN);
      expect(size).toBeLessThanOrEqual(WATCHER_SIZE_MAX);
    }
  });

  it("è raro ma compatibile con la lettura: intervalli da 30 a 55 secondi", () => {
    expect(nextWatcherGap(() => 0)).toBe(30000);
    expect(nextWatcherGap(() => 1)).toBe(55000);
    for (let i = 0; i < 200; i++) {
      const gap = nextWatcherGap();
      expect(gap).toBeGreaterThanOrEqual(WATCHER_GAP_MIN_MS);
      expect(gap).toBeLessThanOrEqual(WATCHER_GAP_MAX_MS);
    }
  });

  it("può apparire solo quando inizia il rallentamento dopo la fanart", () => {
    expect(watcherEligible(0)).toBe(false);
    expect(watcherEligible(-0.1)).toBe(false);
    expect(watcherEligible(NaN)).toBe(false);
    expect(watcherEligible(0.002)).toBe(true);
  });

  it("la prima apparizione arriva entro 6 secondi o al 35% della discesa", () => {
    expect(WATCHER_FIRST_MS).toBe(6000);
    expect(watcherFirstDue(0)).toBe(false);
    expect(watcherFirstDue(0.34)).toBe(false);
    expect(watcherFirstDue(0.35)).toBe(true);
    expect(watcherFirstDue(1)).toBe(true);
  });

  it("la scritta sta dal lato che resta sullo schermo", () => {
    const left = watcherStyle(watcherSpot(() => 0.1));
    const right = watcherStyle(watcherSpot(() => 0.9));
    expect(left.left).toBeLessThan(0);
    expect(right.right).toBeLessThan(0);
    expect(watcherLabelAnchor(watcherSpot(() => 0.1)).left).toBeGreaterThan(0);
    expect(watcherLabelAnchor(watcherSpot(() => 0.9)).right).toBeGreaterThan(0);
  });

  it("la scritta è quella giusta", () => {
    expect(WATCHER_LABEL).toBe("LUI TI OSSERVA");
  });

  it("appare di colpo e svanisce piano", () => {
    expect(WATCHER_FADE_IN_MS).toBe(0);
    expect(WATCHER_FADE_OUT_MS).toBeGreaterThan(0);
  });

  it("dimezza sia la permanenza sia lo svanimento dell'apparizione", () => {
    expect(WATCHER_HOLD_MS).toBe(600 + 600);
    expect(WATCHER_FADE_OUT_MS).toBe(900 / 2);
    expect(WATCHER_HOLD_MS + WATCHER_FADE_OUT_MS).toBe(1050 + 600);
  });
});

import { nextWatcherSpot as _next } from "@/lib/watcher";
describe("nextWatcherSpot", () => {
  it("non ricompare mai nello stesso punto", () => {
    const prev = { side: "right" as const, top: 40, size: 90 };
    for (let i = 0; i < 200; i++) {
      const s = _next(prev);
      expect(s.side !== prev.side || Math.abs(s.top - prev.top) >= 25).toBe(true);
    }
    expect(_next(prev, () => 0.5).side).toBe("left");
  });
});

import { describe, expect, it } from "vitest";
import { BIRDSONG_MASTER_VOLUME, BIRDSONG_MAX_DELAY_MS, BIRDSONG_MIN_DELAY_MS } from "@/lib/birdsong";

describe("atmosfera della parte buona", () => {
  it("lascia pause lunghe tra i richiami invece di ripetere un trillo", () => {
    expect(BIRDSONG_MIN_DELAY_MS).toBe(6500);
    expect(BIRDSONG_MAX_DELAY_MS).toBe(14500);
    expect(BIRDSONG_MAX_DELAY_MS).toBeGreaterThan(BIRDSONG_MIN_DELAY_MS);
  });

  it("mantiene gli uccelli chiaramente udibili durante la discesa", () => {
    expect(BIRDSONG_MASTER_VOLUME).toBe(0.28);
  });
});

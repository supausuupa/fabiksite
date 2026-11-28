import { describe, expect, it } from "vitest";
import { isSponsorFramed, SPONSOR_FRAME_RATIO } from "@/lib/story-sponsor";

const VH = 675;
const H = 405;

describe("isSponsorFramed", () => {
  it("keeps the poster unframed while it only peeks over the bottom edge", () => {
    expect(isSponsorFramed(VH - 20, H, VH)).toBe(false);
    expect(isSponsorFramed(VH * 0.8, H, VH)).toBe(false);
  });

  it("frames the poster once its top reaches the upper part of the viewport", () => {
    expect(isSponsorFramed(VH * SPONSOR_FRAME_RATIO, H, VH)).toBe(true);
    expect(isSponsorFramed(VH * 0.3, H, VH)).toBe(true);
  });

  it("frames the poster while it is centred", () => {
    expect(isSponsorFramed((VH - H) / 2, H, VH)).toBe(true);
  });

  it("stops framing once the poster has scrolled fully above the viewport", () => {
    expect(isSponsorFramed(-H, H, VH)).toBe(false);
    expect(isSponsorFramed(-H - 1, H, VH)).toBe(false);
  });

  it("refuses a zero or negative viewport", () => {
    expect(isSponsorFramed(0, H, 0)).toBe(false);
    expect(isSponsorFramed(0, H, -10)).toBe(false);
  });
});

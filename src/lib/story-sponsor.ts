// Pure, browser-safe helper: decides when the sponsor poster is actually framed
// in the viewport, so its pop-up animation does not play while it is still
// peeking in from the bottom edge.

export const SPONSOR_FRAME_RATIO = 0.45;

/**
 * True when the poster is genuinely in frame: at least part of it is visible
 * and its top edge has come up to within `SPONSOR_FRAME_RATIO` of the viewport
 * height (i.e. the poster is no longer just poking over the bottom edge).
 */
export function isSponsorFramed(
  top: number,
  height: number,
  viewportHeight: number,
): boolean {
  if (viewportHeight <= 0 || height <= 0) return false;
  const bottom = top + height;
  return bottom > 0 && top <= viewportHeight * SPONSOR_FRAME_RATIO;
}

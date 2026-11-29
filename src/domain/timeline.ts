/**
 * Scroll-progress rules for the Journey timeline, as plain math so they can be tested.
 * All positions are in viewport pixels (as returned by getBoundingClientRect).
 */

/** How much of the line is filled (0..1): the part of the list above the anchor line. */
export function timelineProgress(listTop: number, listHeight: number, anchorY: number): number {
  if (listHeight <= 0) return 1;
  return Math.min(1, Math.max(0, (anchorY - listTop) / listHeight));
}

/** How many steps are reached: dots whose centre is at or above the anchor line. */
export function reachedCount(dotCentersY: number[], anchorY: number): number {
  return dotCentersY.filter((y) => y <= anchorY).length;
}

/**
 * Pinned horizontal gallery: how far (0..1) the visitor has scrolled through the pinned stretch.
 * [top] is the section's top in viewport pixels; [travel] is how many pixels the section stays pinned.
 */
export function pinnedProgress(top: number, travel: number): number {
  if (travel <= 0) return 0;
  return Math.min(1, Math.max(0, -top / travel));
}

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

// Pure arithmetic behind the reader's smooth scroll. The engine keeps its own fractional position, because the
// browser rounds scroll offsets and slow rates would otherwise never move. When the actual offset strays from that
// position, the user scrolled by hand, and the engine carries on from where they left it.

import { MAXIMUM_SECONDS_PER_PAGE, MINIMUM_SECONDS_PER_PAGE, SPEED_STEP_FACTOR } from "constants/autoscroll";

// How far (in pixels) the actual scroll offset may differ from the engine's position before it counts as the user
// having scrolled.
export const MANUAL_SCROLL_TOLERANCE_PIXELS = 3;
// The longest frame the engine will advance by, so returning to a hidden tab does not leap ahead.
export const MAXIMUM_FRAME_MILLISECONDS = 100;

// ------------------------------------------------------------------------------------------
// @desc Advance the scroll position by one animation frame.
// @param {object} frame - { actualScrollY, elapsedMilliseconds, maximumScrollY, pixelsPerSecond, position }:
//   actualScrollY is window.scrollY now, position the engine's position after the previous frame, maximumScrollY
//   the document height less the viewport's.
// @returns {object} { atEnd, position }: the position to scroll to, and whether it is the bottom of the note
export function nextScrollFrame({ actualScrollY, elapsedMilliseconds, maximumScrollY, pixelsPerSecond, position }) {
  const scrolledByHand = Math.abs(actualScrollY - position) > MANUAL_SCROLL_TOLERANCE_PIXELS;
  const startPosition = scrolledByHand ? actualScrollY : position;
  const frameMilliseconds = Math.min(Math.max(elapsedMilliseconds, 0), MAXIMUM_FRAME_MILLISECONDS);
  const advancedPosition = startPosition + (pixelsPerSecond * frameMilliseconds) / 1000;
  const boundedMaximum = Math.max(0, maximumScrollY);
  const nextPosition = Math.min(advancedPosition, boundedMaximum);
  return { atEnd: nextPosition >= boundedMaximum - 1, position: nextPosition };
}

// ------------------------------------------------------------------------------------------
// @desc The scroll speed that moves one viewport height per secondsPerPage.
// @param {number} viewportHeight - window.innerHeight
// @param {number} secondsPerPage - The chosen rate
// @returns {number} Pixels per second
export function pixelsPerSecondFromRate(viewportHeight, secondsPerPage) {
  if (!(secondsPerPage > 0)) return 0;
  return viewportHeight / secondsPerPage;
}

// ------------------------------------------------------------------------------------------
// @desc How far through the note the reader is.
// @param {number} scrollY - window.scrollY
// @param {number} maximumScrollY - Document height less the viewport's
// @returns {number} 0 to 1; a note that fits on screen counts as fully read
export function progressFromScroll(scrollY, maximumScrollY) {
  if (maximumScrollY <= 0) return 1;
  return Math.min(1, Math.max(0, scrollY / maximumScrollY));
}

// ------------------------------------------------------------------------------------------
// @desc Minutes and seconds left, for the reader's countdown.
// @param {number} remainingMilliseconds - Time until the run's deadline
// @returns {string} e.g. "4:05"
export function remainingTimeLabel(remainingMilliseconds) {
  const totalSeconds = Math.max(0, Math.ceil(remainingMilliseconds / 1000));
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${ Math.floor(totalSeconds / 60) }:${ seconds }`;
}

// ------------------------------------------------------------------------------------------
// @desc A rate one speed step faster or slower, kept in range. Faster means fewer seconds per page.
// @param {number} secondsPerPage - The current rate
// @param {number} direction - 1 for faster, -1 for slower
// @returns {number} The new rate, rounded to a tenth of a second
export function steppedSecondsPerPage(secondsPerPage, direction) {
  const stepped = direction > 0 ? secondsPerPage / SPEED_STEP_FACTOR : secondsPerPage * SPEED_STEP_FACTOR;
  const bounded = Math.min(MAXIMUM_SECONDS_PER_PAGE, Math.max(MINIMUM_SECONDS_PER_PAGE, stepped));
  return Math.round(bounded * 10) / 10;
}

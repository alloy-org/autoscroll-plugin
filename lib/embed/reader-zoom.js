// The reader's zoom: stepping through ZOOM_LEVELS, and remembering the choice in the embed's localStorage when the
// host lets the embed use it (a sandboxed frame may not, in which case zoom lasts only for the open reader).
import { ZOOM_LEVELS, ZOOM_STORAGE_KEY } from "constants/autoscroll";

// ------------------------------------------------------------------------------------------
// @desc The zoom one step in or out from the current one, kept within ZOOM_LEVELS.
// @param {number} zoom - The current zoom
// @param {number} direction - 1 to zoom in, -1 to zoom out
// @returns {number}
export function steppedZoomLevel(zoom, direction) {
  const index = ZOOM_LEVELS.findIndex(level => level >= zoom - 0.001);
  const currentIndex = index === -1 ? ZOOM_LEVELS.length - 1 : index;
  const nextIndex = Math.min(ZOOM_LEVELS.length - 1, Math.max(0, currentIndex + direction));
  return ZOOM_LEVELS[nextIndex];
}

// ------------------------------------------------------------------------------------------
// @desc Remember a zoom for the next time the reader opens on this device.
// @param {number} zoom - The zoom to keep
export function storeZoomLevel(zoom) {
  try {
    window.localStorage.setItem(ZOOM_STORAGE_KEY, String(zoom));
  } catch (_error) {
    // Storage is unavailable in a sandboxed frame; the zoom still applies while the reader is open.
  }
}

// ------------------------------------------------------------------------------------------
// @desc The zoom remembered on this device, or 1 (the editor's size).
// @returns {number}
export function storedZoomLevel() {
  try {
    const zoom = parseFloat(window.localStorage.getItem(ZOOM_STORAGE_KEY));
    return ZOOM_LEVELS.includes(zoom) ? zoom : 1;
  } catch (_error) {
    return 1;
  }
}

// ------------------------------------------------------------------------------------------
// @desc A zoom as a percentage, e.g. "80%".
// @param {number} zoom
// @returns {string}
export function zoomPercentLabel(zoom) {
  return `${ Math.round(zoom * 100) }%`;
}

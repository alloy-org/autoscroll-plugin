// Tracks the one active autoscroll on the plugin side. The scrolling itself happens in the reader embed; the reader
// reports a heartbeat every second, and the plugin answers whether "Autoscroll stop" has been run. A run whose
// heartbeats stop arriving (its reader was closed or hidden) no longer counts as active.
import { HEARTBEAT_TIMEOUT_MILLISECONDS } from "constants/autoscroll";

let activeRun = null;

// ------------------------------------------------------------------------------------------
// @desc Register a run as the active one, replacing any other. Called when its reader renders, so the stop option
//   is offered before the first heartbeat arrives.
// @param {string} runToken - The run's identifier, carried in the reader's arguments
// @param {number} nowMs - Current epoch milliseconds
export function beginAutoscrollRun(runToken, nowMs = Date.now()) {
  activeRun = { lastHeartbeatAt: nowMs, progress: 0, runToken, stopRequested: false };
}

// ------------------------------------------------------------------------------------------
// @desc Record that a reader finished or was stopped from its own Stop button.
// @param {string} runToken - The run that ended
export function endAutoscrollRun(runToken) {
  if (activeRun?.runToken === runToken) activeRun = null;
}

// ------------------------------------------------------------------------------------------
// @desc Record a reader's heartbeat and tell it whether to keep scrolling. A heartbeat from a run other than the
//   active one (an older reader still open) is told to stop.
// @param {object} heartbeat - { progress, runToken }: progress is the fraction of the note scrolled, 0 to 1
// @param {number} nowMs - Current epoch milliseconds
// @returns {object} { stop }
export function heartbeatFromReader({ progress, runToken }, nowMs = Date.now()) {
  if (!activeRun || activeRun.runToken !== runToken) return { stop: true };
  if (activeRun.stopRequested) {
    activeRun = null;
    return { stop: true };
  }
  activeRun.lastHeartbeatAt = nowMs;
  activeRun.progress = Number(progress) || 0;
  return { stop: false };
}

// ------------------------------------------------------------------------------------------
// @desc Whether a reader is actively scrolling (or paused, but open) and has not been asked to stop.
// @param {number} nowMs - Current epoch milliseconds
// @returns {boolean}
export function isAutoscrollRunning(nowMs = Date.now()) {
  if (!activeRun || activeRun.stopRequested) return false;
  return nowMs - activeRun.lastHeartbeatAt <= HEARTBEAT_TIMEOUT_MILLISECONDS;
}

// ------------------------------------------------------------------------------------------
// @desc Ask the active reader to stop; it learns of this on its next heartbeat.
// @returns {boolean} Whether a run was active
export function requestAutoscrollStop() {
  if (!isAutoscrollRunning()) return false;
  activeRun.stopRequested = true;
  return true;
}

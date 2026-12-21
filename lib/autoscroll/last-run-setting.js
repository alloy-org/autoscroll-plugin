// Remembers the most recent autoscroll run in the plugin's settings, so "Autoscroll restart" can offer it again on
// any device. app.setSetting may not reach app.settings until the next appOption call, so the run saved this session
// is also kept in memory and preferred.
import { LAST_RUN_SETTING, RECENT_RUN_WINDOW_MILLISECONDS } from "constants/autoscroll";

let lastRunInMemory = null;

// ------------------------------------------------------------------------------------------
// @desc The last autoscroll run, whether or not it is still recent.
// @param {object} app - Amplenote app interface
// @returns {object|null} { noteName, noteUUID, secondsPerPage, startedAt, stopAfterMinutes, stopCondition }
export function lastAutoscrollRun(app) {
  if (lastRunInMemory) return lastRunInMemory;
  const storedText = app.settings?.[LAST_RUN_SETTING];
  if (!storedText) return null;
  try {
    const storedRun = JSON.parse(storedText);
    return storedRun?.noteUUID ? storedRun : null;
  } catch (error) {
    console.warn("[autoscroll] ignoring an unreadable last-run setting", error);
    return null;
  }
}

// ------------------------------------------------------------------------------------------
// @desc The last autoscroll run, if it started within RECENT_RUN_WINDOW_MILLISECONDS.
// @param {object} app - Amplenote app interface
// @param {number} nowMs - Current epoch milliseconds
// @returns {object|null} The run, as lastAutoscrollRun returns it
export function recentAutoscrollRun(app, nowMs = Date.now()) {
  const lastRun = lastAutoscrollRun(app);
  if (!lastRun || !Number.isFinite(lastRun.startedAt)) return null;
  return nowMs - lastRun.startedAt <= RECENT_RUN_WINDOW_MILLISECONDS ? lastRun : null;
}

// ------------------------------------------------------------------------------------------
// @desc Forget the in-memory run, so the next read comes from settings. Used by tests.
export function resetLastAutoscrollRunMemory() {
  lastRunInMemory = null;
}

// ------------------------------------------------------------------------------------------
// @desc Save a run as the last one, in memory and in the plugin's settings.
// @param {object} app - Amplenote app interface
// @param {object} run - { noteName, noteUUID, secondsPerPage, startedAt, stopAfterMinutes, stopCondition }
export async function saveAutoscrollRun(app, run) {
  lastRunInMemory = run;
  try {
    await app.setSetting(LAST_RUN_SETTING, JSON.stringify(run));
  } catch (error) {
    console.warn("[autoscroll] could not save the last run to settings", error);
  }
}

// Runs one autoscroll at a time: steps app.navigate through the note's scroll stops, waiting at each in proportion to
// the text it covers, until the chosen stop condition is met or "Autoscroll stop" is run. State lives at module level,
// so the appOption check functions can see whether a run is active.
import { STOP_CONDITIONS } from "constants/autoscroll";
import { scrollStopsFromNote, secondsFromLineCount, urlFromScrollStop } from "autoscroll/scroll-stops";

let activeSession = null;

// ------------------------------------------------------------------------------------------
// @desc Whether an autoscroll is running.
// @returns {boolean}
export function isAutoscrollRunning() {
  return Boolean(activeSession);
}

// ------------------------------------------------------------------------------------------
// @desc Start scrolling a note, ending any run already active. The first stop (the top of the note) is visited
//   before this resolves.
// @param {object} app - Amplenote app interface
// @param {object} options - { noteUUID, secondsPerPage, stopAfterMinutes, stopCondition }
// @returns {Promise<boolean>} False when the note could not be read or opened
export async function startAutoscroll(app, { noteUUID, secondsPerPage, stopAfterMinutes, stopCondition }) {
  stopAutoscroll("replaced by a new run");
  const session = { app, deadlineTimer: null, noteUUID, secondsPerPage, stepTimer: null, stopCondition, stopIndex: 0,
    stops: [], noteURL: null };
  activeSession = session;
  const loaded = await _loadStops(session);
  if (!loaded || activeSession !== session) {
    if (activeSession === session) stopAutoscroll("the note could not be read");
    return false;
  }
  if (stopCondition === STOP_CONDITIONS.MINUTES) {
    session.deadlineTimer = setTimeout(() => _endSession(session, "time is up"), stopAfterMinutes * 60 * 1000);
  }
  return await _visitStop(session);
}

// ------------------------------------------------------------------------------------------
// @desc End the active run, if any.
// @param {string} reason - Logged with the stop
// @returns {boolean} Whether a run was active
export function stopAutoscroll(reason = "stopped") {
  if (!activeSession) return false;
  _endSession(activeSession, reason);
  return true;
}

// ------------------------------------------------------------------------------------------
// Local helpers
// ------------------------------------------------------------------------------------------

// ------------------------------------------------------------------------------------------
// @desc Clear a session's timers and, if it is the active one, mark no run active.
// @param {object} session - The session to end
// @param {string} reason - Logged with the stop
function _endSession(session, reason) {
  clearTimeout(session.stepTimer);
  clearTimeout(session.deadlineTimer);
  if (activeSession !== session) return;
  activeSession = null;
  console.log(`[autoscroll] stopped: ${ reason }`);
}

// ------------------------------------------------------------------------------------------
// @desc Read the note and rebuild the session's stops, so a looping run picks up edits made since the last pass.
// @param {object} session - The session to load
// @returns {Promise<boolean>} False when the note could not be read
async function _loadStops(session) {
  const noteHandle = { uuid: session.noteUUID };
  try {
    const [markdown, sections, noteURL] = await Promise.all([session.app.getNoteContent(noteHandle),
      session.app.getNoteSections(noteHandle), session.app.getNoteURL(noteHandle)]);
    if (typeof markdown !== "string" || !noteURL) return false;
    session.noteURL = noteURL;
    session.stops = scrollStopsFromNote(markdown, sections || []);
    return true;
  } catch (error) {
    console.error("[autoscroll] could not read the note", error);
    return false;
  }
}

// ------------------------------------------------------------------------------------------
// @desc Scroll to the session's current stop and schedule the next one. Past the last stop, an end-of-document run
//   ends; the other conditions start again from the top.
// @param {object} session - The active session
// @returns {Promise<boolean>} False when the run ended here
async function _visitStop(session) {
  if (activeSession !== session) return false;
  if (session.stopIndex >= session.stops.length) {
    if (session.stopCondition === STOP_CONDITIONS.END_OF_DOCUMENT) {
      _endSession(session, "reached the end of the note");
      return false;
    }
    session.stopIndex = 0;
    if (!(await _loadStops(session))) {
      _endSession(session, "the note could not be read");
      return false;
    }
  }
  const stop = session.stops[session.stopIndex];
  const navigated = await session.app.navigate(urlFromScrollStop(session.noteURL, stop));
  if (!navigated) {
    _endSession(session, "the note could not be opened");
    return false;
  }
  if (activeSession !== session) return false;
  const waitMilliseconds = secondsFromLineCount(stop.lineCount, session.secondsPerPage) * 1000;
  session.stopIndex += 1;
  session.stepTimer = setTimeout(() => _visitStop(session), waitMilliseconds);
  return true;
}

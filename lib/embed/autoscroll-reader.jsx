// The reader: the note rendered by the host's editor (app.htmlFromContent), scrolled smoothly at the chosen rate under
// a slim toolbar. It reports a heartbeat to the plugin every second, which is how "Autoscroll stop" reaches it, and it
// ends itself when its stop condition is met.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { HEARTBEAT_INTERVAL_MILLISECONDS, READER_STATUS, STOP_CONDITIONS } from "constants/autoscroll";
import ReaderToolbar from "embed/reader-toolbar";
import { steppedZoomLevel, storedZoomLevel, storeZoomLevel } from "embed/reader-zoom";
import { steppedSecondsPerPage } from "embed/scroll-engine";
import { useAutoscrollEngine } from "embed/use-autoscroll-engine";
import "./styles/note-content.scss";
import "./styles/reader.scss";

// ------------------------------------------------------------------------------------------
// @desc Send a message to the plugin, resolving null when the bridge is missing or fails.
// @param {string} actionType - The onEmbedCall action
// @param {object} payload - Its argument
// @returns {Promise<*>}
async function callPlugin(actionType, payload) {
  try {
    return await window.callAmplenotePlugin?.(actionType, payload);
  } catch (error) {
    console.error(`[autoscroll] ${ actionType } failed`, error);
    return null;
  }
}

// ------------------------------------------------------------------------------------------
// @desc The reader.
// @param {object} props - { value }: { noteHTML, noteName, noteURL, runToken, secondsPerPage, stopAfterMinutes,
//   stopCondition }
export default function AutoscrollReader({ value }) {
  const [deadlineAt, setDeadlineAt] = useState(() => _deadlineFromNow(value));
  const [nowMs, setNowMs] = useState(Date.now());
  const [secondsPerPage, setSecondsPerPage] = useState(value.secondsPerPage);
  const [status, setStatus] = useState(READER_STATUS.SCROLLING);
  const [zoom, setZoom] = useState(storedZoomLevel);
  const isOpen = status === READER_STATUS.SCROLLING || status === READER_STATUS.PAUSED;
  const { atEnd, progress, restartFromTop } = useAutoscrollEngine({ active: status === READER_STATUS.SCROLLING,
    secondsPerPage });
  // Progress changes every frame; the heartbeat reads it through a ref so its interval is not rebuilt each frame.
  const progressRef = useRef(progress);
  progressRef.current = progress;
  // How far through the note the reader was just before a zoom change, so the same passage stays on screen after.
  const zoomAnchorRef = useRef(null);

  useLayoutEffect(() => {
    if (zoomAnchorRef.current === null) return;
    const maximumScrollY = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo(0, Math.max(0, maximumScrollY) * zoomAnchorRef.current);
    zoomAnchorRef.current = null;
  }, [zoom]);

  useEffect(() => {
    if (status === READER_STATUS.SCROLLING && atEnd && value.stopCondition === STOP_CONDITIONS.END_OF_DOCUMENT) {
      _endRun(READER_STATUS.FINISHED);
    }
  }, [atEnd, status]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const interval = setInterval(async () => {
      setNowMs(Date.now());
      if (deadlineAt && Date.now() >= deadlineAt) {
        _endRun(READER_STATUS.FINISHED);
        return;
      }
      const answer = await callPlugin("autoscrollHeartbeat", { progress: progressRef.current, runToken: value.runToken });
      if (answer?.stop) setStatus(READER_STATUS.STOPPED);
    }, HEARTBEAT_INTERVAL_MILLISECONDS);
    return () => clearInterval(interval);
  }, [isOpen, deadlineAt]);

  useEffect(() => {
    // ------------------------------------------------------------------------------------------
    // @desc Keyboard controls: space pauses, the left/right arrows and -/+ change speed, [ and ] zoom out and in.
    function handleKeyDown(event) {
      if (event.key === " ") {
        event.preventDefault();
        _togglePause();
      } else if (event.key === "ArrowRight" || event.key === "+" || event.key === "=") {
        _changeSpeed(1);
      } else if (event.key === "ArrowLeft" || event.key === "-") {
        _changeSpeed(-1);
      } else if (event.key === "[") {
        _changeZoom(-1);
      } else if (event.key === "]") {
        _changeZoom(1);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  // ------------------------------------------------------------------------------------------
  // @desc Change speed by one step in a direction.
  function _changeSpeed(direction) {
    setSecondsPerPage(current => steppedSecondsPerPage(current, direction));
  }

  // ------------------------------------------------------------------------------------------
  // @desc Zoom the note one step in or out, remembering the choice and keeping the reader's place in the note.
  function _changeZoom(direction) {
    const nextZoom = steppedZoomLevel(zoom, direction);
    if (nextZoom === zoom) return;
    const maximumScrollY = document.documentElement.scrollHeight - window.innerHeight;
    zoomAnchorRef.current = maximumScrollY > 0 ? window.scrollY / maximumScrollY : 0;
    storeZoomLevel(nextZoom);
    setZoom(nextZoom);
  }

  // ------------------------------------------------------------------------------------------
  // @desc End the run from inside the reader, telling the plugin so its stop option disappears.
  function _endRun(endStatus) {
    setStatus(endStatus);
    callPlugin("autoscrollEnded", { runToken: value.runToken });
  }

  // ------------------------------------------------------------------------------------------
  // @desc Scroll the note again from the top, as a fresh run with a fresh deadline.
  function _scrollAgain() {
    restartFromTop();
    setDeadlineAt(_deadlineFromNow(value));
    setStatus(READER_STATUS.SCROLLING);
    callPlugin("autoscrollBegin", { runToken: value.runToken });
  }

  // ------------------------------------------------------------------------------------------
  // @desc Pause a scrolling run, or resume a paused one.
  function _togglePause() {
    setStatus(current => {
      if (current === READER_STATUS.SCROLLING) return READER_STATUS.PAUSED;
      return current === READER_STATUS.PAUSED ? READER_STATUS.SCROLLING : current;
    });
  }

  return (
    <div className="autoscroll-reader">
      <ReaderToolbar deadlineAt={ deadlineAt } noteName={ value.noteName } noteURL={ value.noteURL } nowMs={ nowMs }
        onFaster={ () => _changeSpeed(1) } onScrollAgain={ _scrollAgain } onSlower={ () => _changeSpeed(-1) }
        onStop={ () => _endRun(READER_STATUS.STOPPED) } onTogglePause={ _togglePause } onZoomIn={ () => _changeZoom(1) }
        onZoomOut={ () => _changeZoom(-1) } progress={ progress } secondsPerPage={ secondsPerPage } status={ status }
        zoom={ zoom } />
      <div className="autoscroll-note" dangerouslySetInnerHTML={ { __html: value.noteHTML || "" } }
        style={ { zoom } } />
      <div className="autoscroll-end-spacer" />
    </div>
  );
}

// ------------------------------------------------------------------------------------------
// @desc When a run of the given choice should stop, if it stops after some minutes.
// @param {object} value - { stopAfterMinutes, stopCondition }
// @returns {number|null} Epoch milliseconds, or null
function _deadlineFromNow({ stopAfterMinutes, stopCondition }) {
  if (stopCondition !== STOP_CONDITIONS.MINUTES) return null;
  return Date.now() + stopAfterMinutes * 60 * 1000;
}

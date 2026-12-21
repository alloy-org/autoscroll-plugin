// The reader's play controls, floating at the bottom of the embed: play/pause, slower, the live rate, faster, stop,
// and "scroll again" once a run has ended. A thin bar along its top edge shows how far through the note the reader is.
import { READER_STATUS } from "constants/autoscroll";
import { remainingTimeLabel } from "embed/scroll-engine";

// ------------------------------------------------------------------------------------------
// @desc One round control button.
// @param {object} props - { label, onClick, symbol, wide }
function ControlButton({ label, onClick, symbol, wide = false }) {
  return (
    <button aria-label={ label } className={ `reader-control${ wide ? " is-wide" : "" }` } onClick={ onClick } title={ label }
      type="button">{ symbol }</button>
  );
}

// ------------------------------------------------------------------------------------------
// @desc Words for the reader's state, shown at the bar's right.
// @param {object} options - { deadlineAt, nowMs, status }
// @returns {string}
function statusLabel({ deadlineAt, nowMs, status }) {
  if (status === READER_STATUS.FINISHED) return "Finished";
  if (status === READER_STATUS.STOPPED) return "Stopped";
  if (status === READER_STATUS.PAUSED) return "Paused";
  return deadlineAt ? `${ remainingTimeLabel(deadlineAt - nowMs) } left` : "Scrolling";
}

// ------------------------------------------------------------------------------------------
// @desc The control bar.
// @param {object} props - { deadlineAt, noteName, noteURL, nowMs, onFaster, onScrollAgain, onSlower, onStop,
//   onTogglePause, progress, secondsPerPage, status }
export default function ReaderToolbar({ deadlineAt, noteName, noteURL, nowMs, onFaster, onScrollAgain, onSlower, onStop,
    onTogglePause, progress, secondsPerPage, status }) {
  const isOpen = status === READER_STATUS.SCROLLING || status === READER_STATUS.PAUSED;
  const isScrolling = status === READER_STATUS.SCROLLING;
  return (
    <div className="reader-toolbar" role="toolbar" aria-label="Autoscroll controls">
      <div className="reader-progress" style={ { width: `${ Math.round(progress * 1000) / 10 }%` } } />
      <div className="reader-toolbar-row">
        <a className="reader-note-name amplenote-link" href={ noteURL } title="Open the note in the editor">
          { noteName || "Untitled note" }
        </a>
        <div className="reader-controls">
          { isOpen ? (
            <>
              <ControlButton label="Slower (←)" onClick={ onSlower } symbol="−" />
              <ControlButton label={ isScrolling ? "Pause (space)" : "Play (space)" } onClick={ onTogglePause }
                symbol={ isScrolling ? "❚❚" : "▶" } wide />
              <ControlButton label="Faster (→)" onClick={ onFaster } symbol="+" />
              <span className="reader-rate" title="Seconds per page">{ secondsPerPage }s / page</span>
              <ControlButton label="Stop" onClick={ onStop } symbol="■" />
            </>
          ) : (
            <button className="reader-again" onClick={ onScrollAgain } type="button">↺ Scroll again from the top</button>
          ) }
        </div>
        <span className="reader-status">{ statusLabel({ deadlineAt, nowMs, status }) }</span>
      </div>
    </div>
  );
}

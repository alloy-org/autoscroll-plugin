// Hook driving the reader's smooth scroll with requestAnimationFrame. It reads the rate through a ref, so a speed
// change takes effect on the next frame without restarting the loop.
import { useEffect, useRef, useState } from "react";
import { nextScrollFrame, pixelsPerSecondFromRate, progressFromScroll } from "embed/scroll-engine";

// ------------------------------------------------------------------------------------------
// @desc Scroll the window while active, reporting progress and whether the bottom has been reached.
// @param {object} options - { active, secondsPerPage }: active is false while paused or after the run ended
// @returns {object} { atEnd, progress, restartFromTop }
export function useAutoscrollEngine({ active, secondsPerPage }) {
  const [atEnd, setAtEnd] = useState(false);
  const [progress, setProgress] = useState(0);
  const positionRef = useRef(0);
  const secondsPerPageRef = useRef(secondsPerPage);
  secondsPerPageRef.current = secondsPerPage;

  useEffect(() => {
    if (!active) return undefined;
    positionRef.current = window.scrollY;
    let frameRequest = null;
    let previousTimestamp = null;
    // ------------------------------------------------------------------------------------------
    // @desc Advance one frame and request the next.
    // @param {number} timestamp - The animation frame's time
    function step(timestamp) {
      const elapsedMilliseconds = previousTimestamp === null ? 0 : timestamp - previousTimestamp;
      previousTimestamp = timestamp;
      const maximumScrollY = document.documentElement.scrollHeight - window.innerHeight;
      const pixelsPerSecond = pixelsPerSecondFromRate(window.innerHeight, secondsPerPageRef.current);
      const frame = nextScrollFrame({ actualScrollY: window.scrollY, elapsedMilliseconds, maximumScrollY, pixelsPerSecond,
        position: positionRef.current });
      positionRef.current = frame.position;
      window.scrollTo(0, frame.position);
      setAtEnd(frame.atEnd);
      setProgress(progressFromScroll(frame.position, maximumScrollY));
      frameRequest = window.requestAnimationFrame(step);
    }
    frameRequest = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameRequest);
  }, [active]);

  // ------------------------------------------------------------------------------------------
  // @desc Jump back to the top of the note, for scrolling it again.
  function restartFromTop() {
    window.scrollTo(0, 0);
    positionRef.current = 0;
    setAtEnd(false);
    setProgress(0);
  }

  return { atEnd, progress, restartFromTop };
}

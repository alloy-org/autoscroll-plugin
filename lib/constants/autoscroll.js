// Shared values for the autoscroll plugin: the prompt's choices and their defaults, the setting that remembers the
// last run, and the reader embed's timing.

export const APP_OPTION_RESTART = "Autoscroll restart";
export const APP_OPTION_START = "auto-scroll";
export const APP_OPTION_STOP = "Autoscroll stop";

// The view name the prompt's embed carries in its arguments, so renderEmbed can tell its arguments apart.
export const AUTOSCROLL_PROMPT_VIEW = "autoscrollPrompt";

export const DEFAULT_SECONDS_PER_PAGE = 30;
export const DEFAULT_STOP_AFTER_MINUTES = 10;
export const MAXIMUM_SECONDS_PER_PAGE = 300;
export const MAXIMUM_STOP_AFTER_MINUTES = 240;
export const MINIMUM_SECONDS_PER_PAGE = 2;
export const MINIMUM_STOP_AFTER_MINUTES = 1;
// The slider's range; the number field beside it accepts anything from MINIMUM to MAXIMUM_SECONDS_PER_PAGE.
export const SLIDER_MAXIMUM_SECONDS_PER_PAGE = 120;

// How long an earlier run stays offered by "Autoscroll restart".
export const RECENT_RUN_WINDOW_MILLISECONDS = 24 * 60 * 60 * 1000;

// Setting the last run is stored under, as JSON: { noteName, noteUUID, secondsPerPage, startedAt, stopAfterMinutes,
// stopCondition }.
export const LAST_RUN_SETTING = "Last autoscroll";

// How often the reader reports to the plugin, and how long after its last report a run still counts as active. A
// closed or hidden reader stops reporting, which is how the plugin learns the run is over.
export const HEARTBEAT_INTERVAL_MILLISECONDS = 1000;
export const HEARTBEAT_TIMEOUT_MILLISECONDS = 10 * 1000;

// The view name the reader embed carries in its arguments.
export const AUTOSCROLL_READER_VIEW = "autoscrollReader";

// How much one press of the reader's slower/faster buttons (or the arrow keys) changes seconds per page.
export const SPEED_STEP_FACTOR = 1.25;

export const STOP_CONDITIONS = Object.freeze({ END_OF_DOCUMENT: "endOfDocument", MANUAL: "manual", MINUTES: "minutes" });

export const STOP_CONDITION_OPTIONS = Object.freeze([
  { description: "Stop as soon as the bottom of the note is on screen.", label: "Upon reaching the end of the note",
    value: STOP_CONDITIONS.END_OF_DOCUMENT },
  { description: "Hold at the end, until you run \"Autoscroll stop\" or press Stop.",
    label: "Upon calling \"Autoscroll stop\"", value: STOP_CONDITIONS.MANUAL },
  { description: "Stop when the time is up, holding at the end if it comes first.", label: "After a number of minutes",
    value: STOP_CONDITIONS.MINUTES },
]);

export const READER_STATUS = Object.freeze({ FINISHED: "finished", PAUSED: "paused", SCROLLING: "scrolling",
  STOPPED: "stopped" });

// The reader's zoom steps, as multiples of the editor's own text size. 1 matches the note editor.
export const ZOOM_LEVELS = Object.freeze([0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2]);
// Where the reader remembers its zoom, per device, since a phone and a desktop want different sizes.
export const ZOOM_STORAGE_KEY = "autoscroll-reader-zoom";

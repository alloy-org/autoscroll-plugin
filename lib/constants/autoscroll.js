// Shared values for the autoscroll plugin: the prompt's choices and their defaults, the setting that remembers the
// last run, and the page-length estimate that turns "seconds per page" into a wait at each scroll stop.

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

// A page is estimated as this many rendered lines, a markdown line wrapping every CHARACTERS_PER_LINE characters.
export const CHARACTERS_PER_LINE = 90;
export const IMAGE_LINE_COUNT = 12;
export const LINES_PER_PAGE = 32;
// The shortest wait at a stop, so closely spaced headings are still readable.
export const MINIMUM_STOP_SECONDS = 1.5;

export const STOP_CONDITIONS = Object.freeze({ END_OF_DOCUMENT: "endOfDocument", MANUAL: "manual", MINUTES: "minutes" });

export const STOP_CONDITION_OPTIONS = Object.freeze([
  { description: "Stop once the last section has had its time.", label: "Upon reaching the end of the note",
    value: STOP_CONDITIONS.END_OF_DOCUMENT },
  { description: "Loop back to the top at the end, until you run \"Autoscroll stop\".",
    label: "Upon calling \"Autoscroll stop\"", value: STOP_CONDITIONS.MANUAL },
  { description: "Loop back to the top at the end, and stop when the time is up.", label: "After a number of minutes",
    value: STOP_CONDITIONS.MINUTES },
]);

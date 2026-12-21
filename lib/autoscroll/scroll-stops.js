// Plugins cannot scroll the note editor by pixels: the only scrolling the host offers a plugin is app.navigate to a
// heading's anchor or to a task (?highlightTaskUUID=). Autoscroll therefore steps through "stops" (the top of the
// note, then each heading and well-spaced task) and waits at each one for as long as the text before the next stop
// takes at the chosen seconds-per-page rate. These functions build those stops from the note's markdown.
import { CHARACTERS_PER_LINE, IMAGE_LINE_COUNT, LINES_PER_PAGE, MINIMUM_STOP_SECONDS } from "constants/autoscroll";

const CODE_FENCE_PATTERN = /^\s*(```|~~~)/;
const HEADING_PATTERN = /^(#{1,6})\s+(.+?)\s*#*\s*$/;
const HTML_COMMENT_PATTERN = /<!--[\s\S]*?-->/g;
const IMAGE_PATTERN = /!\[[^\]]*\]\([^)]*\)/g;
const LINK_PATTERN = /\[([^\]]*)\]\([^)]*\)/g;
const TASK_LINE_PATTERN = /^\s*[-*] \[[ xX]?\]/;
const TASK_UUID_PATTERN = /"uuid"\s*:\s*"([^"]+)"/;
// A task becomes a stop only when it sits at least this many lines below the stop before it, so a note full of
// tasks does not flash a highlight on every one.
const MINIMUM_LINES_BEFORE_TASK_STOP = LINES_PER_PAGE / 2;

// ------------------------------------------------------------------------------------------
// @desc The anchor Amplenote gives a heading when the host does not supply one: spaces become underscores, the rest
//   is URL-encoded.
// @param {string} headingText - The heading's plain text
// @returns {string} Anchor for a note URL's fragment
export function anchorFromHeadingText(headingText) {
  return encodeURIComponent(headingText.trim().replace(/\s+/g, "_"));
}

// ------------------------------------------------------------------------------------------
// @desc How many rendered lines one markdown line takes, for estimating how much of a page it fills.
// @param {string} markdownLine - One line of note markdown
// @returns {number} Estimated rendered lines; a blank line counts as half a line
export function renderedLinesFromMarkdownLine(markdownLine) {
  const imageCount = (markdownLine.match(IMAGE_PATTERN) || []).length;
  const withoutImages = markdownLine.replace(IMAGE_PATTERN, "");
  const visibleText = withoutImages.replace(HTML_COMMENT_PATTERN, "").replace(LINK_PATTERN, "$1").trim();
  const textLines = visibleText.length ? Math.ceil(visibleText.length / CHARACTERS_PER_LINE) : (imageCount ? 0 : 0.5);
  return textLines + imageCount * IMAGE_LINE_COUNT;
}

// ------------------------------------------------------------------------------------------
// @desc Seconds to wait at a stop, given how many rendered lines follow it before the next stop.
// @param {number} lineCount - Rendered lines the stop covers
// @param {number} secondsPerPage - The user's chosen rate
// @returns {number} Seconds, at least MINIMUM_STOP_SECONDS
export function secondsFromLineCount(lineCount, secondsPerPage) {
  return Math.max(MINIMUM_STOP_SECONDS, (lineCount / LINES_PER_PAGE) * secondsPerPage);
}

// ------------------------------------------------------------------------------------------
// @desc Build the scroll stops for a note, in document order, each carrying how many rendered lines it covers.
// @param {string} markdown - The note's content, from app.getNoteContent
// @param {Array<object>} sections - From app.getNoteSections: { heading: { anchor, level, text } | null }. Their
//   anchors are used for the headings found in the markdown, in order; a heading without one gets
//   anchorFromHeadingText.
// @returns {Array<object>} Stops as { anchor?, kind: "top"|"heading"|"task", lineCount, taskUUID? }
export function scrollStopsFromNote(markdown, sections = []) {
  const sectionAnchors = sections.filter(section => section?.heading).map(section => section.heading.anchor);
  const stops = [{ kind: "top", lineCount: 0 }];
  let headingIndex = 0;
  let insideCodeFence = false;
  for (const markdownLine of (markdown || "").split("\n")) {
    if (CODE_FENCE_PATTERN.test(markdownLine)) insideCodeFence = !insideCodeFence;
    const currentStop = stops[stops.length - 1];
    const headingMatch = insideCodeFence ? null : markdownLine.match(HEADING_PATTERN);
    if (headingMatch) {
      const anchor = sectionAnchors[headingIndex] || anchorFromHeadingText(headingMatch[2]);
      headingIndex += 1;
      stops.push({ anchor, kind: "heading", lineCount: renderedLinesFromMarkdownLine(headingMatch[2]) });
      continue;
    }
    const taskUUID = _taskUUIDFromLine(markdownLine, insideCodeFence);
    if (taskUUID && currentStop.lineCount >= MINIMUM_LINES_BEFORE_TASK_STOP) {
      stops.push({ kind: "task", lineCount: renderedLinesFromMarkdownLine(markdownLine), taskUUID });
      continue;
    }
    currentStop.lineCount += renderedLinesFromMarkdownLine(markdownLine);
  }
  return stops;
}

// ------------------------------------------------------------------------------------------
// @desc The URL app.navigate takes to scroll the note to a stop.
// @param {string} noteURL - The note's URL, from app.getNoteURL
// @param {object} stop - One of scrollStopsFromNote's stops
// @returns {string} URL scrolled to the stop
export function urlFromScrollStop(noteURL, stop) {
  const baseURL = noteURL.split(/[?#]/)[0];
  if (stop.kind === "heading") return `${ baseURL }#${ stop.anchor }`;
  if (stop.kind === "task") return `${ baseURL }?highlightTaskUUID=${ encodeURIComponent(stop.taskUUID) }`;
  return baseURL;
}

// ------------------------------------------------------------------------------------------
// Local helpers
// ------------------------------------------------------------------------------------------

// ------------------------------------------------------------------------------------------
// @desc The UUID of the task a markdown line holds, if it is a task line outside a code fence.
// @param {string} markdownLine - One line of note markdown
// @param {boolean} insideCodeFence - Whether the line sits in a fenced code block
// @returns {string|null} Task UUID
function _taskUUIDFromLine(markdownLine, insideCodeFence) {
  if (insideCodeFence || !TASK_LINE_PATTERN.test(markdownLine)) return null;
  return markdownLine.match(TASK_UUID_PATTERN)?.[1] || null;
}

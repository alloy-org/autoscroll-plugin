// The reader embed's arguments, and the value its page is built from. The arguments carry only the run (they persist
// with the embed, so they stay small); each render reads the note fresh and renders it with app.htmlFromContent,
// which answers with the host editor's own readonly markup, so the reader shows the note's current formatting.
import { AUTOSCROLL_READER_VIEW } from "constants/autoscroll";

// ------------------------------------------------------------------------------------------
// @desc The reader embed's arguments for a run, with a new token naming this run.
// @param {object} run - { noteUUID, secondsPerPage, stopAfterMinutes, stopCondition }
// @returns {object} { noteUUID, runToken, secondsPerPage, stopAfterMinutes, stopCondition, view }
export function readerArgsFromRun({ noteUUID, secondsPerPage, stopAfterMinutes, stopCondition }) {
  const runToken = `${ Date.now() }-${ Math.random().toString(36).slice(2) }`;
  return { noteUUID, runToken, secondsPerPage, stopAfterMinutes, stopCondition, view: AUTOSCROLL_READER_VIEW };
}

// ------------------------------------------------------------------------------------------
// @desc The reader's page value, if the embed's arguments are a reader's: the run plus the note's name, URL and HTML.
// @param {object} app - Amplenote app interface
// @param {Array<*>} renderArgs - renderEmbed's arguments
// @returns {Promise<object|null>} { noteHTML, noteName, noteURL, ...readerArgs }, or null for another embed
export async function readerValueFromArgs(app, renderArgs) {
  const readerArgs = renderArgs.flat(2).find(candidate => candidate?.view === AUTOSCROLL_READER_VIEW);
  if (!readerArgs?.noteUUID) return null;
  const noteHandle = { uuid: readerArgs.noteUUID };
  const [note, markdown, noteURL] = await Promise.all([app.findNote(noteHandle), app.getNoteContent(noteHandle),
    app.getNoteURL(noteHandle)]);
  if (!note) throw new Error("The note to scroll could not be found");
  const content = typeof markdown === "string" ? markdown : "";
  const noteHTML = content.trim() ? await app.htmlFromContent(content) : "";
  if (typeof noteHTML !== "string") throw new Error(noteHTML?.error || "The note's content could not be rendered");
  return { ...readerArgs, noteHTML, noteName: note.name || "", noteURL };
}

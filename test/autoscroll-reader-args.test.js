import { AUTOSCROLL_READER_VIEW } from "constants/autoscroll";
import { readerArgsFromRun, readerValueFromArgs } from "autoscroll/autoscroll-reader-args";

describe("reader args", () => {
  const app = { findNote: async () => ({ name: "Talk notes", uuid: "n1" }), getNoteContent: async () => "# Hi",
    getNoteURL: async () => "https://www.amplenote.com/notes/n1",
    htmlFromContent: async markdown => `<div class="ample-editor readonly">${ markdown }</div>` };

  it("renders a reader's note with the host's htmlFromContent", async () => {
    const args = readerArgsFromRun({ noteUUID: "n1", secondsPerPage: 20, stopAfterMinutes: 5, stopCondition: "manual" });
    expect(args.view).toBe(AUTOSCROLL_READER_VIEW);
    const value = await readerValueFromArgs(app, [args]);
    expect(value).toMatchObject({ noteHTML: '<div class="ample-editor readonly"># Hi</div>', noteName: "Talk notes",
      noteURL: "https://www.amplenote.com/notes/n1", runToken: args.runToken, secondsPerPage: 20 });
  });

  it("ignores another embed's arguments", async () => {
    expect(await readerValueFromArgs(app, [{ view: "autoscrollPrompt" }])).toBeNull();
  });
});

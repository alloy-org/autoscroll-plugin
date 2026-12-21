import { jest } from "@jest/globals";
import { STOP_CONDITIONS } from "constants/autoscroll";
import { isAutoscrollRunning, startAutoscroll, stopAutoscroll } from "autoscroll/autoscroll-session";

// ------------------------------------------------------------------------------------------
// @desc A fake app with one note holding two headings, recording every navigate call.
function fakeApp() {
  const navigatedURLs = [];
  return { navigatedURLs,
    getNoteContent: async () => "# One\ntext\n# Two\ntext",
    getNoteSections: async () => [{ heading: { anchor: "One" } }, { heading: { anchor: "Two" } }],
    getNoteURL: async () => "https://www.amplenote.com/notes/n1",
    navigate: async url => { navigatedURLs.push(url); return true; } };
}

async function advance(milliseconds) {
  await jest.advanceTimersByTimeAsync(milliseconds);
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => { stopAutoscroll(); jest.useRealTimers(); });

describe("autoscroll session", () => {
  it("visits every stop and ends at the end of the document", async () => {
    const app = fakeApp();
    await startAutoscroll(app, { noteUUID: "n1", secondsPerPage: 10, stopCondition: STOP_CONDITIONS.END_OF_DOCUMENT });
    expect(isAutoscrollRunning()).toBe(true);
    await advance(60000);
    expect(app.navigatedURLs).toEqual(["https://www.amplenote.com/notes/n1", "https://www.amplenote.com/notes/n1#One",
      "https://www.amplenote.com/notes/n1#Two"]);
    expect(isAutoscrollRunning()).toBe(false);
  });

  it("loops until stopped when the condition is manual", async () => {
    const app = fakeApp();
    await startAutoscroll(app, { noteUUID: "n1", secondsPerPage: 10, stopCondition: STOP_CONDITIONS.MANUAL });
    await advance(60000);
    expect(app.navigatedURLs.length).toBeGreaterThan(3);
    expect(stopAutoscroll()).toBe(true);
    const countAtStop = app.navigatedURLs.length;
    await advance(60000);
    expect(app.navigatedURLs.length).toBe(countAtStop);
  });

  it("stops when the minutes are up", async () => {
    const app = fakeApp();
    await startAutoscroll(app, { noteUUID: "n1", secondsPerPage: 10, stopAfterMinutes: 1, stopCondition: STOP_CONDITIONS.MINUTES });
    await advance(59000);
    expect(isAutoscrollRunning()).toBe(true);
    await advance(2000);
    expect(isAutoscrollRunning()).toBe(false);
  });

  it("ends when navigation fails", async () => {
    const app = { ...fakeApp(), navigate: async () => false };
    expect(await startAutoscroll(app, { noteUUID: "n1", secondsPerPage: 10, stopCondition: STOP_CONDITIONS.MANUAL })).toBe(false);
    expect(isAutoscrollRunning()).toBe(false);
  });
});

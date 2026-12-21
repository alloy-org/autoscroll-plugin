import { jest } from "@jest/globals";
import { AUTOSCROLL_PROMPT_VIEW, LAST_RUN_SETTING, RECENT_RUN_WINDOW_MILLISECONDS, STOP_CONDITIONS } from "constants/autoscroll";
import { normalizedAutoscrollChoice, promptedAutoscrollChoice, rememberAutoscrollChoice } from "autoscroll/autoscroll-prompt";
import { recentAutoscrollRun, resetLastAutoscrollRunMemory, saveAutoscrollRun } from "autoscroll/last-run-setting";

describe("promptedAutoscrollChoice", () => {
  it("prefers the choice the embed sent for this prompt", async () => {
    const app = { prompt: async (message, { inputs }) => {
      rememberAutoscrollChoice({ ...inputs[0].value, secondsPerPage: 45, stopCondition: STOP_CONDITIONS.MANUAL });
      return inputs[0].value;
    } };
    expect(await promptedAutoscrollChoice(app, {})).toEqual({ secondsPerPage: 45, stopAfterMinutes: 10,
      stopCondition: STOP_CONDITIONS.MANUAL });
  });

  it("returns null when the prompt is cancelled", async () => {
    expect(await promptedAutoscrollChoice({ prompt: async () => null }, {})).toBeNull();
  });

  it("clamps out-of-range values and unknown conditions", () => {
    expect(normalizedAutoscrollChoice({ secondsPerPage: 0, stopAfterMinutes: 9999, stopCondition: "bogus", view: AUTOSCROLL_PROMPT_VIEW }))
      .toEqual({ secondsPerPage: 2, stopAfterMinutes: 240, stopCondition: STOP_CONDITIONS.END_OF_DOCUMENT });
  });
});

describe("last run setting", () => {
  beforeEach(() => resetLastAutoscrollRunMemory());

  it("reads a recent run from settings and ignores an old one", () => {
    const run = { noteUUID: "n1", secondsPerPage: 20, startedAt: 1000, stopCondition: STOP_CONDITIONS.END_OF_DOCUMENT };
    const app = { settings: { [LAST_RUN_SETTING]: JSON.stringify(run) } };
    expect(recentAutoscrollRun(app, 2000)).toEqual(run);
    expect(recentAutoscrollRun(app, 1000 + RECENT_RUN_WINDOW_MILLISECONDS + 1)).toBeNull();
  });

  it("saves to settings and remembers the run before settings catch up", async () => {
    const setSetting = jest.fn();
    const app = { setSetting, settings: {} };
    const run = { noteUUID: "n2", startedAt: 5000 };
    await saveAutoscrollRun(app, run);
    expect(setSetting).toHaveBeenCalledWith(LAST_RUN_SETTING, JSON.stringify(run));
    expect(recentAutoscrollRun(app, 6000)).toEqual(run);
  });
});

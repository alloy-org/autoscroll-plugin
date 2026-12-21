// Amplenote autoscroll plugin: "auto-scroll" asks for a rate and a stop condition in a prompt whose embed is a React
// form, then steps the open note's scroll position through its headings and tasks. "Autoscroll stop" shows while a
// run is active, and "Autoscroll restart" while a run from the last day can be repeated.
import { autoscrollChoiceFromArgs, promptedAutoscrollChoice, rememberAutoscrollChoice } from "autoscroll/autoscroll-prompt";
import { isAutoscrollRunning, startAutoscroll, stopAutoscroll } from "autoscroll/autoscroll-session";
import { lastAutoscrollRun, recentAutoscrollRun, saveAutoscrollRun } from "autoscroll/last-run-setting";
import { APP_OPTION_RESTART, APP_OPTION_START, APP_OPTION_STOP } from "constants/autoscroll";
import { buildAutoscrollEmbedHTML } from "embed-html";

const NO_NOTE_MESSAGE = "Open the note you want to scroll, then run auto-scroll again.";

const plugin = {
  // --------------------------------------------------------------------------------------
  // App Options — Quick Open menu entries
  // --------------------------------------------------------------------------------------
  appOption: {
    // ------------------------------------------------------------------------------------------
    // @desc Ask for a rate and stop condition, then start scrolling the open note. The form opens with the last
    //   run's choices.
    [APP_OPTION_START]: async function(app) {
      const noteUUID = app.context?.noteUUID;
      if (!noteUUID) {
        await app.alert(NO_NOTE_MESSAGE);
        return;
      }
      const choice = await promptedAutoscrollChoice(app, lastAutoscrollRun(app) || {});
      if (!choice) return;
      await _startRun(app, { ...choice, noteUUID });
    },

    // ------------------------------------------------------------------------------------------
    // @desc Repeat the most recent run, on the same note and with the same choices. Offered only while no run is
    //   active and the last one started within the last day.
    [APP_OPTION_RESTART]: {
      check(app) {
        return !isAutoscrollRunning() && Boolean(recentAutoscrollRun(app));
      },
      async run(app) {
        const recentRun = recentAutoscrollRun(app);
        if (!recentRun) {
          await app.alert("There is no recent autoscroll to restart.");
          return;
        }
        await _startRun(app, recentRun);
      },
    },

    // ------------------------------------------------------------------------------------------
    // @desc End the active run. Offered only while one is running.
    [APP_OPTION_STOP]: {
      check() {
        return isAutoscrollRunning();
      },
      run() {
        stopAutoscroll(`"${ APP_OPTION_STOP }" was run`);
      },
    },
  },

  // --------------------------------------------------------------------------------------
  // Embed
  // --------------------------------------------------------------------------------------
  // ------------------------------------------------------------------------------------------
  // @desc Render the autoscroll prompt's form, themed like the host.
  // @param {object} app - Amplenote app interface
  // @param {...*} renderArgs - The embed's arguments, holding the form's current choice
  // @returns {Promise<string>} Embed HTML
  async renderEmbed(app, ...renderArgs) {
    try {
      const value = autoscrollChoiceFromArgs(renderArgs);
      const styleProperties = typeof app.context?.getStyleProperties === "function"
        ? await app.context.getStyleProperties() : "";
      return buildAutoscrollEmbedHTML({ lightDarkMode: app.context?.lightDarkMode, styleProperties, value });
    } catch (error) {
      console.error("[autoscroll] renderEmbed failed", error);
      return `<div style="padding:16px;color:#c00;">Autoscroll could not load: ${ error.message }</div>`;
    }
  },

  // ------------------------------------------------------------------------------------------
  // @desc Receive the form's choice after each change: remember it for the waiting prompt, and store it as the
  //   embed's arguments so the prompt resolves with it.
  // @param {object} app - Amplenote app interface
  // @param {string} actionType - "autoscrollChoice"
  // @param {...*} args - The form's whole choice
  // @returns {Promise<boolean|null>}
  async onEmbedCall(app, actionType, ...args) {
    try {
      if (actionType !== "autoscrollChoice") return null;
      rememberAutoscrollChoice(args[0]);
      if (typeof app.context?.updateEmbedArgs === "function") await app.context.updateEmbedArgs(args[0]);
      return true;
    } catch (error) {
      console.error(`[autoscroll] onEmbedCall(${ actionType }) failed`, error);
      return null;
    }
  },
};

// ------------------------------------------------------------------------------------------
// @desc Save a run as the last one and start it.
// @param {object} app - Amplenote app interface
// @param {object} run - { noteUUID, secondsPerPage, stopAfterMinutes, stopCondition }
async function _startRun(app, { noteUUID, secondsPerPage, stopAfterMinutes, stopCondition }) {
  const note = await app.findNote({ uuid: noteUUID });
  if (!note) {
    await app.alert("The note to scroll could not be found.");
    return;
  }
  await saveAutoscrollRun(app, { noteName: note.name || "", noteUUID, secondsPerPage, startedAt: Date.now(),
    stopAfterMinutes, stopCondition });
  const started = await startAutoscroll(app, { noteUUID, secondsPerPage, stopAfterMinutes, stopCondition });
  if (!started) await app.alert("Autoscroll could not open that note.");
}

export default plugin;

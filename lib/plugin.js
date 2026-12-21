// Amplenote autoscroll plugin: "auto-scroll" asks for a rate and a stop condition in a prompt whose embed is a React
// form, then opens the note in a reader embed that renders it with the host's own editor markup and scrolls it
// smoothly, with play controls. "Autoscroll stop" shows while a reader is running, and "Autoscroll restart" while a
// run from the last day can be repeated.
import { autoscrollChoiceFromArgs, promptedAutoscrollChoice, rememberAutoscrollChoice } from "autoscroll/autoscroll-prompt";
import { readerArgsFromRun, readerValueFromArgs } from "autoscroll/autoscroll-reader-args";
import { beginAutoscrollRun, endAutoscrollRun, heartbeatFromReader, isAutoscrollRunning, requestAutoscrollStop
} from "autoscroll/autoscroll-run-registry";
import { lastAutoscrollRun, recentAutoscrollRun, saveAutoscrollRun } from "autoscroll/last-run-setting";
import { APP_OPTION_RESTART, APP_OPTION_START, APP_OPTION_STOP } from "constants/autoscroll";
import { buildEmbedHTML } from "embed-html";

const NO_NOTE_MESSAGE = "Open the note you want to scroll, then run auto-scroll again.";
const PLUGIN_PAGE_URL_PREFIX = "https://www.amplenote.com/notes/plugins/";

const plugin = {
  // --------------------------------------------------------------------------------------
  // App Options — Quick Open menu entries
  // --------------------------------------------------------------------------------------
  appOption: {
    // ------------------------------------------------------------------------------------------
    // @desc Ask for a rate and stop condition, then open the open note in the reader. The form opens with the last
    //   run's choices.
    [APP_OPTION_START]: async function(app) {
      const noteUUID = app.context?.noteUUID;
      if (!noteUUID) {
        await app.alert(NO_NOTE_MESSAGE);
        return;
      }
      const choice = await promptedAutoscrollChoice(app, lastAutoscrollRun(app) || {});
      if (!choice) return;
      await _openReader(app, { ...choice, noteUUID });
    },

    // ------------------------------------------------------------------------------------------
    // @desc Repeat the most recent run, on the same note and with the same choices. Offered only while no reader is
    //   running and the last run started within the last day.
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
        await _openReader(app, recentRun);
      },
    },

    // ------------------------------------------------------------------------------------------
    // @desc Ask the running reader to stop; it hears this on its next heartbeat, within a second.
    [APP_OPTION_STOP]: {
      check() {
        return isAutoscrollRunning();
      },
      run() {
        requestAutoscrollStop();
      },
    },
  },

  // --------------------------------------------------------------------------------------
  // Embeds
  // --------------------------------------------------------------------------------------
  // ------------------------------------------------------------------------------------------
  // @desc Render the prompt's form, or the reader with the note's current content, themed like the host.
  // @param {object} app - Amplenote app interface
  // @param {...*} renderArgs - The embed's arguments: the form's choice, or the reader's run
  // @returns {Promise<string>} Embed HTML
  async renderEmbed(app, ...renderArgs) {
    try {
      const lightDarkMode = app.context?.lightDarkMode;
      const styleProperties = typeof app.context?.getStyleProperties === "function"
        ? await app.context.getStyleProperties() : "";
      const readerValue = await readerValueFromArgs(app, renderArgs);
      if (readerValue) {
        beginAutoscrollRun(readerValue.runToken);
        return buildEmbedHTML({ lightDarkMode, styleProperties, value: readerValue });
      }
      return buildEmbedHTML({ lightDarkMode, styleProperties, value: autoscrollChoiceFromArgs(renderArgs) });
    } catch (error) {
      console.error("[autoscroll] renderEmbed failed", error);
      return `<div style="padding:16px;color:#c00;">Autoscroll could not load: ${ error.message }</div>`;
    }
  },

  // ------------------------------------------------------------------------------------------
  // @desc Messages from the embeds: the form's choice after each change, and the reader's heartbeats and run changes.
  // @param {object} app - Amplenote app interface
  // @param {string} actionType - autoscrollBegin, autoscrollChoice, autoscrollEnded or autoscrollHeartbeat
  // @param {...*} args - The message's payload
  // @returns {Promise<*>}
  async onEmbedCall(app, actionType, ...args) {
    try {
      switch (actionType) {
        case "autoscrollBegin":
          beginAutoscrollRun(args[0]?.runToken);
          return true;
        // The form sends its whole choice after every change. It is remembered for the waiting prompt, and stored as
        // the embed's arguments, which are what the prompt resolves with.
        case "autoscrollChoice":
          rememberAutoscrollChoice(args[0]);
          if (typeof app.context?.updateEmbedArgs === "function") await app.context.updateEmbedArgs(args[0]);
          return true;
        case "autoscrollEnded":
          endAutoscrollRun(args[0]?.runToken);
          return true;
        case "autoscrollHeartbeat":
          return heartbeatFromReader(args[0] || {});
        default:
          return null;
      }
    } catch (error) {
      console.error(`[autoscroll] onEmbedCall(${ actionType }) failed`, error);
      return null;
    }
  },
};

// ------------------------------------------------------------------------------------------
// @desc Save a run as the last one and open it in a full-screen reader embed, then show that embed.
// @param {object} app - Amplenote app interface
// @param {object} run - { noteUUID, secondsPerPage, stopAfterMinutes, stopCondition }
async function _openReader(app, { noteUUID, secondsPerPage, stopAfterMinutes, stopCondition }) {
  const note = await app.findNote({ uuid: noteUUID });
  if (!note) {
    await app.alert("The note to scroll could not be found.");
    return;
  }
  const run = { noteName: note.name || "", noteUUID, secondsPerPage, startedAt: Date.now(), stopAfterMinutes,
    stopCondition };
  await saveAutoscrollRun(app, run);
  const readerArgs = readerArgsFromRun(run);
  beginAutoscrollRun(readerArgs.runToken);
  await app.openEmbed(readerArgs);
  if (app.context?.pluginUUID) await app.navigate(`${ PLUGIN_PAGE_URL_PREFIX }${ app.context.pluginUUID }`);
}

export default plugin;

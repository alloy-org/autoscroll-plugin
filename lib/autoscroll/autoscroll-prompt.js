// Ask how to autoscroll, in an Amplenote prompt whose embed renders the React form (lib/embed). The form sends its
// choice to the plugin after every change; the plugin remembers it under the prompt's token and stores it as the
// embed's arguments, so the choice survives whichever of the two the host resolves the prompt with.
import { AUTOSCROLL_PROMPT_VIEW, DEFAULT_SECONDS_PER_PAGE, DEFAULT_STOP_AFTER_MINUTES, MAXIMUM_SECONDS_PER_PAGE,
  MAXIMUM_STOP_AFTER_MINUTES, MINIMUM_SECONDS_PER_PAGE, MINIMUM_STOP_AFTER_MINUTES, STOP_CONDITIONS
} from "constants/autoscroll";

const START_ACTION = Object.freeze({ icon: "swap_vert", label: "Start autoscroll" });

// The last choice an open prompt's embed sent, with the token of the prompt it belongs to.
let rememberedChoice = null;

// ------------------------------------------------------------------------------------------
// @desc Find the prompt's choice among embed or prompt-result arguments, which may arrive nested in arrays.
// @param {*} args - renderEmbed's arguments, or app.prompt's result
// @returns {object|null} The first object whose view is AUTOSCROLL_PROMPT_VIEW
export function autoscrollChoiceFromArgs(args) {
  const candidates = Array.isArray(args) ? args.flat(2) : [args];
  return candidates.find(candidate => candidate?.view === AUTOSCROLL_PROMPT_VIEW) || null;
}

// ------------------------------------------------------------------------------------------
// @desc Clamp a choice to the values the form allows, filling anything missing with the defaults.
// @param {object} choice - { secondsPerPage, stopAfterMinutes, stopCondition, ... }
// @returns {object} { secondsPerPage, stopAfterMinutes, stopCondition }
export function normalizedAutoscrollChoice(choice = {}) {
  const secondsPerPage = _clampedNumber(choice.secondsPerPage, DEFAULT_SECONDS_PER_PAGE, MINIMUM_SECONDS_PER_PAGE,
    MAXIMUM_SECONDS_PER_PAGE);
  const stopAfterMinutes = _clampedNumber(choice.stopAfterMinutes, DEFAULT_STOP_AFTER_MINUTES,
    MINIMUM_STOP_AFTER_MINUTES, MAXIMUM_STOP_AFTER_MINUTES);
  const knownConditions = Object.values(STOP_CONDITIONS);
  const stopCondition = knownConditions.includes(choice.stopCondition) ? choice.stopCondition
    : STOP_CONDITIONS.END_OF_DOCUMENT;
  return { secondsPerPage, stopAfterMinutes, stopCondition };
}

// ------------------------------------------------------------------------------------------
// @desc Show the autoscroll prompt and read the user's choice.
// @param {object} app - Amplenote app interface
// @param {object} initialChoice - Values the form opens with, e.g. the last run's
// @returns {Promise<object|null>} { secondsPerPage, stopAfterMinutes, stopCondition }, or null if cancelled
export async function promptedAutoscrollChoice(app, initialChoice = {}) {
  const promptToken = `${ Date.now() }-${ Math.random().toString(36).slice(2) }`;
  const initialValue = { ...normalizedAutoscrollChoice(initialChoice), promptToken, view: AUTOSCROLL_PROMPT_VIEW };
  const result = await app.prompt("", { inputs: [{ type: "embed", value: initialValue }], primaryAction: START_ACTION });
  if (result == null) return null;
  const remembered = rememberedChoice?.promptToken === promptToken ? rememberedChoice : null;
  const chosen = remembered || autoscrollChoiceFromArgs(result) || initialValue;
  return normalizedAutoscrollChoice(chosen);
}

// ------------------------------------------------------------------------------------------
// @desc Remember the choice an open prompt's embed sent.
// @param {object} choice - The form's whole choice, with its promptToken
// @returns {object|null} The remembered choice
export function rememberAutoscrollChoice(choice) {
  rememberedChoice = choice?.view === AUTOSCROLL_PROMPT_VIEW ? choice : null;
  return rememberedChoice;
}

// ------------------------------------------------------------------------------------------
// Local helpers
// ------------------------------------------------------------------------------------------

// ------------------------------------------------------------------------------------------
// @desc A number clamped into [minimum, maximum], or the fallback when it is not a finite number.
// @returns {number}
function _clampedNumber(value, fallback, minimum, maximum) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(maximum, Math.max(minimum, number));
}

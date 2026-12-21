// Entry point of the embed client: reads the form's initial choice from the page and mounts the form.
import { createRoot } from "react-dom/client";
import AutoscrollForm from "embed/autoscroll-form";
import "./autoscroll-form.css";

// ------------------------------------------------------------------------------------------
// @desc Send the form's choice to the plugin, which remembers it for the waiting prompt.
// @param {object} choice - The form's whole choice
function sendChoice(choice) {
  try {
    window.callAmplenotePlugin?.("autoscrollChoice", choice);
  } catch (error) {
    console.error("[autoscroll] could not send the choice to the plugin", error);
  }
}

const initialValue = JSON.parse(document.getElementById("autoscroll-value").textContent || "{}");
createRoot(document.getElementById("autoscroll-root")).render(
  <AutoscrollForm initialValue={ initialValue } onChange={ sendChoice } />
);

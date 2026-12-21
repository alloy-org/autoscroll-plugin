// Entry point of the embed client: reads the embed's value from the page and mounts the view it names, either the
// prompt's form or the reader.
import { createRoot } from "react-dom/client";
import { AUTOSCROLL_READER_VIEW } from "constants/autoscroll";
import AutoscrollForm from "embed/autoscroll-form";
import AutoscrollReader from "embed/autoscroll-reader";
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

const value = JSON.parse(document.getElementById("autoscroll-value").textContent || "{}");
const root = createRoot(document.getElementById("autoscroll-root"));
if (value.view === AUTOSCROLL_READER_VIEW) {
  root.render(<AutoscrollReader value={ value } />);
} else {
  root.render(<AutoscrollForm initialValue={ value } onChange={ sendChoice } />);
}

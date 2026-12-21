// Builds the self-contained page both embeds show: the prompt's form and the reader. The compiled React client arrives
// base64-encoded (so nothing in it can close the <script> element) and runs from a script element's textContent.
import { clientBase64, clientCss } from "client-bundle";

const LOADER_SCRIPT = `
  (function () {
    var binaryText = atob(document.getElementById("autoscroll-client").textContent.trim());
    var bytes = new Uint8Array(binaryText.length);
    for (var index = 0; index < binaryText.length; index++) bytes[index] = binaryText.charCodeAt(index);
    var scriptElement = document.createElement("script");
    scriptElement.textContent = new TextDecoder("utf-8").decode(bytes);
    document.body.appendChild(scriptElement);
  })();
`;

// ------------------------------------------------------------------------------------------
// @desc Produce the embed document; the client mounts the view value.view names.
// @param {object} options - { lightDarkMode, styleProperties, value }: the host theme's CSS custom properties and
//   mode, and the embed's value (the form's choice, or the reader's run and note HTML)
// @returns {string} A complete HTML document
export function buildEmbedHTML({ lightDarkMode, styleProperties = "", value }) {
  const themeAttribute = ["light", "dark"].includes(lightDarkMode) ? ` data-theme="${ lightDarkMode }"` : "";
  const safeStyleProperties = String(styleProperties || "").replace(/<\/style/gi, "<\\/style");
  const safeValueJSON = JSON.stringify(value || {}).replace(/</g, "\\u003c");
  return `<!DOCTYPE html>
<html lang="en"${ themeAttribute }>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>${ safeStyleProperties }</style>
  <style>${ clientCss.replace(/<\/style/gi, "<\\/style") }</style>
</head>
<body>
  <div id="autoscroll-root"></div>
  <script type="application/json" id="autoscroll-value">${ safeValueJSON }</script>
  <script type="text/plain" id="autoscroll-client">${ clientBase64 }</script>
  <script>${ LOADER_SCRIPT }</script>
</body>
</html>`;
}

// Production build: bundles the React-API embed client (prompt form and reader) into an IIFE, then bundles the plugin with that client
// (and its CSS) inlined through virtual modules, writing build/compiled.js for pasting into the plugin note.
import esbuild from "esbuild"
import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import { createScssPlugin } from "./scss-plugin.js"

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LIB_DIRECTORY = path.join(__dirname, "lib");

// Name esbuild assigns the plugin bundle to. A globalName survives minification, unlike esbuild's internal names.
const PLUGIN_GLOBAL_NAME = "autoscrollPlugin";

// The embed client is written against the React API and ships Preact's much smaller runtime, which matters because
// the whole bundle lives in the plugin note's code block.
const PREACT_ALIASES = { "react": "preact/compat", "react-dom": "preact/compat", "react-dom/client": "preact/compat/client" };

const VIRTUAL_MODULE_NAMES = ["client-bundle"];

// ------------------------------------------------------------------------------------------
// @desc esbuild plugin resolving bare imports (e.g. "autoscroll/autoscroll-run-registry") against lib/, trying .jsx then
//   .js. Unmatched imports return null so esbuild falls back to node_modules.
const absoluteImportsPlugin = {
  name: "absolute-imports",
  setup(build) {
    build.onResolve({ filter: /^[^./]/ }, args => {
      if (VIRTUAL_MODULE_NAMES.includes(args.path)) return null;
      for (const extension of [".jsx", ".js"]) {
        const candidate = path.join(LIB_DIRECTORY, args.path + extension);
        if (fs.existsSync(candidate)) return { path: candidate };
      }
      return null;
    });
  },
};

// ------------------------------------------------------------------------------------------
// @desc esbuild plugin exposing the compiled client as a virtual module.
// @param {object} contents - { clientBase64, clientCss }
// @returns {object} esbuild plugin
function clientBundlePlugin({ clientBase64, clientCss }) {
  return {
    name: "client-bundle",
    setup(build) {
      build.onResolve({ filter: /^client-bundle$/ }, () => ({ namespace: "client-bundle", path: "client-bundle" }));
      build.onLoad({ filter: /.*/, namespace: "client-bundle" }, () => ({ loader: "js",
        contents: `export const clientBase64 = ${ JSON.stringify(clientBase64) };\n` +
          `export const clientCss = ${ JSON.stringify(clientCss) };` }));
    },
  };
}

// ------------------------------------------------------------------------------------------
// @desc Wrap esbuild's `var autoscrollPlugin = (() => {...})();` in a closure returning the plugin object, the
//   single-expression shape Amplenote expects from the plugin note's code block.
// @param {string} bundledCode - esbuild IIFE output
// @returns {string} An expression evaluating to the plugin object
function wrapAsPluginExpression(bundledCode) {
  return `(() => {\n${ bundledCode }\nreturn ${ PLUGIN_GLOBAL_NAME }.default;\n})()\n`;
}

const clientBuild = await esbuild.build({
  alias: PREACT_ALIASES,
  bundle: true,
  define: { "process.env.NODE_ENV": '"production"' },
  entryPoints: [path.join(LIB_DIRECTORY, "embed/client-load.jsx")],
  format: "iife",
  jsx: "automatic",
  jsxImportSource: "preact",
  loader: { ".jsx": "jsx" },
  minify: true,
  outdir: path.join(__dirname, "build/client"),
  plugins: [absoluteImportsPlugin, createScssPlugin({ style: "compressed" })],
  target: ["chrome91", "firefox90", "safari15", "edge91"],
  write: false,
});
const clientJs = clientBuild.outputFiles.find(file => file.path.endsWith(".js")).text;
const clientCss = clientBuild.outputFiles.find(file => file.path.endsWith(".css"))?.text || "";
const clientBase64 = Buffer.from(clientJs, "utf8").toString("base64");

const pluginBuild = await esbuild.build({
  bundle: true,
  entryPoints: [path.join(LIB_DIRECTORY, "plugin.js")],
  format: "iife",
  globalName: PLUGIN_GLOBAL_NAME,
  keepNames: true,
  minify: true,
  platform: "browser",
  plugins: [clientBundlePlugin({ clientBase64, clientCss }), absoluteImportsPlugin],
  write: false,
});

const code = wrapAsPluginExpression(pluginBuild.outputFiles[0].text);
fs.mkdirSync(path.join(__dirname, "build"), { recursive: true });
fs.writeFileSync(path.join(__dirname, "build/compiled.js"), code);
console.log(`Built build/compiled.js (${ Math.round(code.length / 1024) } KB)`);

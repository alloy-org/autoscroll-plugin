// esbuild plugin compiling .scss imports to CSS, resolving @use paths beside the importing file.
import path from "path";
import * as sass from "sass";

// ------------------------------------------------------------------------------------------
// @desc Build the plugin.
// @param {object} options - { style }: sass output style, "compressed" by default
// @returns {object} esbuild plugin
export function createScssPlugin(options = {}) {
  const style = options.style || "compressed";
  return {
    name: "scss",
    setup(build) {
      build.onLoad({ filter: /\.scss$/ }, args => {
        const result = sass.compile(args.path, { loadPaths: [path.dirname(args.path)], style });
        const watchFiles = result.loadedUrls.filter(url => url.protocol === "file:").map(url => url.pathname);
        return { contents: result.css, loader: "css", watchFiles };
      });
    },
  };
}

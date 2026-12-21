import fs from "fs";
import path from "path";

const compiledPath = path.join(process.cwd(), "build/compiled.js");

describe("build/compiled.js", () => {
  (fs.existsSync(compiledPath) ? it : it.skip)("evaluates to the plugin object with its three app options", () => {
    const plugin = (0, eval)(fs.readFileSync(compiledPath, "utf8"));
    expect(Object.keys(plugin.appOption).sort()).toEqual(["Autoscroll restart", "Autoscroll stop", "auto-scroll"]);
    expect(typeof plugin.renderEmbed).toBe("function");
    expect(plugin.appOption["Autoscroll stop"].check()).toBe(false);
    expect(typeof plugin.onEmbedCall).toBe("function");
  });
});

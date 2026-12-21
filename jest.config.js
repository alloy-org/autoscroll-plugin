export default {
  testEnvironment: "jsdom",
  modulePaths: ["<rootDir>/lib"],
  moduleNameMapper: {
    // esbuild virtual modules have no file on disk
    "^client-bundle$": "<rootDir>/test/stubs/client-bundle.js",
    "\\.(scss|css)$": "<rootDir>/test/stubs/style.js",
    "^autoscroll/(.*)$": "<rootDir>/lib/autoscroll/$1",
    "^constants/(.*)$": "<rootDir>/lib/constants/$1",
    "^embed/(.*)$": "<rootDir>/lib/embed/$1",
  },
  transform: {
    "^.+\\.(js|jsx)$": ["@swc/jest", { jsc: { parser: { jsx: true, syntax: "ecmascript" },
      transform: { react: { importSource: "preact", runtime: "automatic" } } }, module: { type: "es6" } }],
  },
  testMatch: ["**/test/**/*.test.js"],
  injectGlobals: true,
};

# CLAUDE.md

Amplenote plugin built on the [Plugin API](https://www.amplenote.com/help/developing_amplenote_plugins)
([app interface](https://www.amplenote.com/help/developing_amplenote_plugins/app_interface)).

- Follow the code conventions of the sibling `dashboard-plugin` repo (`doc/code_conventions.md`): `//` JSDoc blocks with
  a divider line above every function, alphabetized imports/args/functions, `${ spaced }` interpolation, ~110-char
  lines without breaking arguments onto separate lines, and no "to" in names (use "from").
- Record AI authorship only in `AI_CONTRIBUTIONS.md`, never in source files.
- Don't make commits; leave that to the human.
- Imports are bare paths resolved against `lib/` (e.g. `autoscroll/scroll-stops`), by esbuild.js and jest.config.js.

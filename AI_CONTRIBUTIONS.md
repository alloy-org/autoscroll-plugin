# AI Contributions Log

Code authored or substantially modified by AI models, newest first.

---

## 2026-12-21 — Initial autoscroll plugin

**Model:** Claude Opus 5.5
**Files created:** `esbuild.js`, `jest.config.js`, `package.json`, `lib/plugin.js`, `lib/embed-html.js`,
`lib/constants/autoscroll.js`, `lib/autoscroll/*`, `lib/embed/*`, `test/*`, `README.md`, `CLAUDE.md`

**Task:** Add the `auto-scroll` app option. It opens a prompt with a React form (seconds-per-page slider and number field, and a stop-condition
radio group). Also add `Autoscroll stop` (shown only while running) and `Autoscroll restart` (the last run, kept in plugin settings).
Scrolling steps `app.navigate` through heading and task anchors, since the plugin API has no pixel scroll.

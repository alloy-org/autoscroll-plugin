# AI Contributions Log

Code authored or substantially modified by AI models, newest first.

---

## 2026-12-21 — Editor-matched text sizes and reader zoom

**Model:** Claude Opus 5.5
**Files created:** `lib/embed/reader-zoom.js`, `test/reader-zoom.test.js`
**Files modified:** `lib/constants/autoscroll.js`, `lib/embed/autoscroll-reader.jsx`, `lib/embed/reader-toolbar.jsx`,
`lib/embed/styles/{note-content,reader,theme-tokens}.scss`, `README.md`

**Task:** The reader's text was 20–30% larger than the editor's, so code blocks wrapped on phones. The type scale now
matches ample-editor: 15px body (16px under 600px), 24/21/18px headings, line-height 1.5, and phone-width margins.
Zoom out and zoom in buttons now sit in a separate group in the control bar. They apply CSS `zoom` to the note, keep
the reading position, and are remembered per device.

---

## 2026-12-21 — Reader embed with smooth scrolling and play controls

**Model:** Claude Opus 5.5
**Files created:** `lib/autoscroll/autoscroll-reader-args.js`, `lib/autoscroll/autoscroll-run-registry.js`,
`lib/embed/autoscroll-reader.jsx`, `lib/embed/reader-toolbar.jsx`, `lib/embed/scroll-engine.js`,
`lib/embed/use-autoscroll-engine.js`, `lib/embed/styles/{note-content,reader,theme-tokens}.scss`, `scss-plugin.js`,
`test/{scroll-engine,autoscroll-run-registry,autoscroll-reader-args}.test.js`
**Files removed:** `lib/autoscroll/scroll-stops.js`, `lib/autoscroll/autoscroll-session.js` and their tests
**Files modified:** `lib/plugin.js`, `lib/embed-html.js`, `lib/embed/client-load.jsx` (was `autoscroll-form-load.jsx`),
`lib/constants/autoscroll.js`, `esbuild.js`, `jest.config.js`, `README.md`

**Task:** Stepping the editor through heading anchors replaced by a reader embed. The reader renders the note with
`app.htmlFromContent`, styled by Note Peek-derived rules checked against real host markup. It scrolls smoothly with
requestAnimationFrame, and its bottom control bar has slower/faster/pause/stop. The stop option reaches it through
heartbeats.

---

## 2026-12-21 — Initial autoscroll plugin

**Model:** Claude Opus 5.5
**Files created:** `esbuild.js`, `jest.config.js`, `package.json`, `lib/plugin.js`, `lib/embed-html.js`,
`lib/constants/autoscroll.js`, `lib/autoscroll/*`, `lib/embed/*`, `test/*`, `README.md`, `CLAUDE.md`

**Task:** Add the `auto-scroll` app option. It opens a prompt with a React form (seconds-per-page slider and number field, and a stop-condition
radio group). Also add `Autoscroll stop` (shown only while running) and `Autoscroll restart` (the last run, kept in plugin settings).
Scrolling steps `app.navigate` through heading and task anchors, since the plugin API has no pixel scroll.

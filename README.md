# Amplenote Autoscroll plugin

Scrolls a note hands-free at a chosen rate, in a reader view with play controls.

| App option | When it shows | What it does |
|---|---|---|
| `auto-scroll` | Always | Opens a prompt (a React form in an embed) asking the rate in **seconds per page** (slider + number field) and when to stop: at the end of the note, when "Autoscroll stop" is run, or after X minutes. It then opens the note in the reader. |
| `Autoscroll stop` | While a reader is running (`check`) | Stops the reader within a second. |
| `Autoscroll restart` | When no reader is running and a run started within the last 24 hours (`check`) | Reopens that note in the reader with the same choices. |

## How it works

The plugin API can't scroll the editor itself, so the plugin opens the note in a **reader embed**
(`app.openEmbed`, then `app.navigate` to the plugin's page):

- **Formatting.** Each render reads the note and passes it to `app.htmlFromContent`. The host renders it with its own
  editor (a readonly ProseMirror view), so the markup is the editor's: headings, bullet/number/task items with indents,
  tables, CodeMirror code blocks, and so on. That markup arrives without the editor's stylesheet, which ships as a
  fingerprinted webpack pack. `lib/embed/styles/note-content.scss` supplies the styles instead, adapted from
  dashboard-plugin's Note Peek rules for the same markup. Colors come from the host theme through
  `app.context.getStyleProperties()`.
- **Scrolling.** A `requestAnimationFrame` loop moves one viewport height per *seconds-per-page*. It keeps a fractional
  position, so slow rates still move. If you scroll by hand, it carries on from where you left it.
- **Controls.** A floating bar at the bottom has slower (− / ←), play/pause (space), faster (+ / →), the live rate,
  stop, a progress line, a countdown in minutes mode, and "Scroll again" once a run ends. The note name links back
  to the editor.
- **Text size and zoom.** Text sizes match the note editor: 15px body (16px on phones), with 24/21/18px headings. A
  note therefore wraps in the reader where it wraps in the editor. Zoom out and zoom in buttons (or `[` and `]`) sit
  apart at the bar's right and step from 50% to 200%. Each step keeps your place in the note. The zoom is remembered
  per device in the embed's `localStorage` when the host allows it.
- **Stop conditions.** *End of note* stops once the bottom is reached. *Autoscroll stop* holds at the end until it is
  stopped. *Minutes* stops when time runs out, and holds at the end if the end comes first.
- **Plugin ↔ reader.** The reader sends `autoscrollHeartbeat` every second. The plugin answers `{ stop }`, which is
  how the `Autoscroll stop` option reaches it. Once heartbeats stop arriving (the reader was closed), the run no
  longer counts as active.
- **Restart.** The last run is saved with `app.setSetting("Last autoscroll", json)`, so restart works across devices.

## Build

```
npm install
npm run build   # writes build/compiled.js
npm test
```

## Install in Amplenote

1. Create a note tagged `system/plugin` with a table:

   | | |
   |---|---|
   | name | Autoscroll |
   | description | Scroll a note hands-free at a set pace |
   | icon | swap_vert |
   | setting | Last autoscroll |

2. Add a code block below the table and paste the contents of `build/compiled.js` into it.

## Layout

- `lib/plugin.js`: app options, `renderEmbed`, `onEmbedCall`
- `lib/autoscroll/`: the prompt flow, reader args and note rendering, the run registry (heartbeats/stop), and the
  last-run setting
- `lib/embed/`: the React client (built with the React API, bundled with `preact/compat`). It contains the prompt
  form, the reader and its toolbar, the scroll engine, and the styles.
- `lib/embed-html.js`: the embed document that inlines the compiled client
- `esbuild.js`: two-pass build. The client and its SCSS are bundled first, then inlined into the plugin bundle.

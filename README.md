# Amplenote Autoscroll plugin

Scrolls the open note hands-free at a chosen rate.

| App option | When it shows | What it does |
|---|---|---|
| `auto-scroll` | Always | Opens a prompt (a React form in an embed) asking the rate in **seconds per page** (slider + number field) and when to stop: at the end of the note, when "Autoscroll stop" is run, or after X minutes. |
| `Autoscroll stop` | While a run is active (`check`) | Ends the run. |
| `Autoscroll restart` | When no run is active and one started within the last 24 hours (`check`) | Repeats that run on the same note with the same choices. |

The last run is saved with `app.setSetting("Last autoscroll", json)`, so restart works across devices.

## How scrolling works (and its limits)

The plugin API has no pixel scroll. The only way a plugin can move the editor's scroll position is `app.navigate` to a
heading anchor (`/notes/UUID#Heading`) or a task (`/notes/UUID?highlightTaskUUID=…`). Autoscroll steps through
**stops**: the top of the note, every heading, and any task more than half a page below the previous stop. It waits at
each stop for as long as the text before the next stop would take at the chosen rate. A "page" is estimated as 32
rendered lines of ~90 characters, and an image counts as 12 lines (see `lib/constants/autoscroll.js`).

So the motion jumps rather than glides, and a long stretch with no headings shows as one long pause. For the "Autoscroll stop" and
"after X minutes" conditions, the run loops back to the top at the end. It re-reads the note each time it loops, so edits are picked up.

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
- `lib/autoscroll/`: the prompt flow, the run loop (`autoscroll-session.js`), stop building (`scroll-stops.js`), and the last-run setting
- `lib/embed/`: the React form shown in the prompt (built with the React API and bundled with `preact/compat`)
- `lib/embed-html.js`: the embed document that inlines the compiled form
- `esbuild.js`: two-pass build. The client form is bundled first, then inlined into the plugin bundle.

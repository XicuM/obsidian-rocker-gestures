# Rocker Gestures

Navigate note history with mouse rocker gestures, as in Vivaldi and Opera:

| Gesture | Action |
| --- | --- |
| Hold the **right** button, click **left** | Go back |
| Hold the **left** button, click **right** | Go forward |

Keep holding the first button to rock again (e.g. hold right and click left three times to go back three notes). The gesture acts on the pane under the pointer.

The click that completes a rock does not reach the note, so it never places the cursor, selects text or follows a link, and no context menu opens. A plain right-click still opens the context menu as usual.

Desktop only. On Linux and macOS, where the context menu normally opens as soon as the right button goes down, it opens when the button is released instead.

## Install

The plugin is not in the community directory yet. Download `main.js` and `manifest.json` from the [latest release](https://github.com/XicuM/obsidian-rocker-gestures/releases/latest) into `<vault>/.obsidian/plugins/rocker-gestures/`, then enable the plugin.

## Build

```sh
npm install
npm run build
```

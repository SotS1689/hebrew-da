# Hebrew Discourse Analysis

A clause-by-clause worksheet for text-linguistic discourse analysis of Hebrew prose: narrative (Hx) and direct speech (Dx), mainline and offline, with columns for the conjunction, predicate pattern, discourse function and English. A second tab lays out the story's plot as a flow chart.

It runs two ways:

- **In your browser:** https://sots1689.github.io/hebrew-da/ (nothing to install).
- **As an Obsidian plugin:** analyses are saved as `.hda` files in your vault.

![The Analysis tab with Genesis 3:1-6](assets/screenshot.jpg)

## The worksheet

Ref | Hebrew (indented from the right) | Level | Conj | Predicate Pattern | Discourse Analysis | English (indented from the left)

- **Getting text in:** paste Hebrew in the sidebar and click Insert. Verse numbers come from the text, or from the passage reference plus the sof pasuq. Double-click a Ref to set a verse number by hand.
- **Levels:** Hx M, Hx O, Dx M, Dx O (mainline / offline narrative and speech). Click a clause's badge to set its level.
- **Indent** is set separately with Tab / Shift+Tab.
- **Conj** types Hebrew phonetically (`w` → ו, `ky` → כי, `asr` → אשר; final forms are added for you). For asyndeton, click the **Ø** that an empty Conj box offers, or type `0`.
- **Predicate Pattern** is picked from a list that filters as you type. Dashes and spaces don't matter: `we x qatal` or `wexqatal` finds We-X-qatal, and `lo` finds the לא patterns.
- **English and Analysis** turn ' and " into curly quotes as you type. Pasting several lines into an English cell fills that clause and the ones below it.
- **Editing:** Enter splits a clause at the cursor; Backspace at the start joins it to the one above. Ctrl+↑/↓ moves between clauses; Alt+↑/↓ moves the clause itself. Click a Ref to select clauses (Shift/Ctrl for more); Delete removes them. Ctrl+Z / Ctrl+Y undo and redo. The view stays still while you work and scrolls only to keep the clause you're in visible.
- **Toolbar:** + Clause, undo/redo, zoom (or Ctrl+mouse wheel), **Guides** (faint lines marking each indent level), **Columns** (hide Conj, Pattern, Analysis or English), Clear All.
- **📖** opens the Function of Communication chart at the section for the clause you're working in; click a function there to add it to that clause's analysis.
- **Instructions** summarizes the method; **?** explains the tool.
- **📷** exports the current tab as a PNG.
- **Excel import:** converts the older 4-column and the newer 9-column "DA Template" workbooks (`.xlsm`).

## The Story tab

A canvas of plot blocks (verses, title, teaching point, function, characters, location, time, imagery) joined by arrows, which can carry labels. Pick a block's function from its ▾ menu or type your own; the block takes that function's color. Drag from a dot on a block's edge to another block to draw an arrow; double-click an arrow to label it. Drag the background or use the mouse wheel to move around, Ctrl+wheel to zoom, and **Fit** to see everything. Delete removes the selected block or arrow.

## Using the web version

- Your analysis is kept in this browser as you type. It isn't sent anywhere.
- **💾** downloads it as a `.hda` file. **📂** opens a `.hda` file or imports an Excel workbook; you can also drop a file on the page.
- **📄** starts an empty analysis. The web version holds one analysis at a time, so download the current one first if you want to keep it.
- `.hda` files move freely between the web version and the Obsidian plugin.
- It works best on a computer or tablet.

## Installing the Obsidian plugin

Once it's listed: Settings → Community plugins → Browse → search "Hebrew Discourse Analysis".

Before then, either:

- install [BRAT](https://github.com/TfTHacker/obsidian42-brat) and add `SotS1689/hebrew-da` as a beta plugin, or
- download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/SotS1689/hebrew-da/releases/latest) into `<your vault>/.obsidian/plugins/hebrew-da/`, then turn the plugin on in Settings → Community plugins.

Create an analysis with the ו ribbon icon or the command "Hebrew Discourse Analysis: Create new analysis". Use "Import Excel DA workbooks (.xlsm)" to convert old workbooks.

**Settings:** color theme (Standard, Theme, which follows your Obsidian theme, and five color schemes), light/dark mode, UI size, Hebrew font and size, indent width, indent guides.

The plugin works offline and makes no network requests.

## Development

```bash
npm install
npm run build     # plugin: main.js (also copied into the author's CryptaMei vault)
npm run dev       # plugin, watch mode
npm run web       # web version: docs/ (served by GitHub Pages)
npm run harness   # dev/harness.js: the view on a plain page for checks (open dev/index.html)
```

- `src/model.ts`: data model, levels, verse labels, pattern-to-chart mapping, Conj typing, the predicate pattern list
- `src/HDAView.ts`: the worksheet view; `src/StoryBoard.ts`: the Story tab
- `src/reference.ts`: the Function of Communication chart and instructions
- `src/xlsmImport.ts`: Excel importer
- `src/smartQuotes.ts`: curly quotes as you type
- `web/`: the web version's page and its stand-in for the Obsidian API

Releasing: see [PUBLISHING.md](PUBLISHING.md).

## License

MIT. Uses [html2canvas](https://html2canvas.hertzen.com/) and [fflate](https://github.com/101arrowz/fflate) (both MIT).

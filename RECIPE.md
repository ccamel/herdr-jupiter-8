# Jupiter-8

A native Herdr layout for observing agent work and navigating terminals. A fan homage, unaffiliated with Roland. No audio, webview, embedded reference, sample data or replacement terminal.

## Install

Copy `layouts/jupiter-8.json` and `layouts/jupiter-8.svg` into the `layouts/` folder under `~/.config/herdr-app/` (or `$HERDR_APP_HOME`). Copy both `mods/jupiter-8-panel/` and `mods/jupiter-8-tabs/` into its `mods/` folder. Choose **Settings → Look → Jupiter-8**. No changes to `main`, `keys.json` or the core are required.

The two views share one live tab tree. Press **Studio** to collapse the instrument, or **Perform** to bring it back. The mode, sidebar and Voice Assign widths use Herdr's saved layout sizes. Use **Voices +/−** to open or hide the right bank independently.

## Playing the instrument

| Section | What it does |
| --- | --- |
| Master | Click or drag the mode dial upward to enter Studio. The mast switch works in both modes. |
| LFO | Drag **Steps** to show the most recent one to eight observed changes. The three lamps show the last observed state, whether anyone needs you and whether anyone is done. |
| VCO-1 | Select a space in the current group of three. Drag **Width** to size the expanded sidebar from 160 to 480 px. Use the sidebar button to restore it from rail or hidden mode. |
| VCO-2 | Previous/next focus an existing agent across the filtered set, wrapping at the ends. The display is its slot in the visible bank; `00` means no focused voice here. The lamps show the half-bank containing the selection, or the first four slots. |
| HPF | Click to cycle focus among panes of this tab, or drag vertically to choose one. Disabled for a single pane. |
| VCF | Show all, working, needs-you, done or idle voices. Changes the bank, voice navigation and voice keys, not the native agent list or execution. |
| VCA | Size Voice Assign from 246 to 400 px. Disabled while hidden. |
| ENV-1 / ENV-2 | Unfiltered status totals, current machine, spaces, tabs in this space and total voices. |
| Patch Select | The six-space group containing the current space. The inset display identifies the current space and focused agent or tab. |
| Performance Control | Open Herdr's Commands or Settings. Step backward/forward through recorded observations. |

**Voice Assign.** Its red display is the one-based bank number, not a count of tasks. Each strip shows a pane name or program name, terminal address, space and textual status. Click to focus that agent. Vacancies are inactive. Previous and next bank browse without changing focus. A new selection follows the terminal's identity through reordering; looking at a done agent can turn it idle, as in Herdr. Use the cyan filter key in Studio to cycle the same filters.

**Keyboard.** Choose Tabs, Spaces or Voices. White keys select the eight indicated targets in the current bank. The numbered memory keys and arrows page through the entire set. Voice keys and Voice Assign share a bank. The black keys, left to right, are previous/next tab, previous/next space and zoom/restore the focused split pane. Dimmed keys have no available target. Hover for full labels. **CMD** opens Herdr's palette.

**Without a pointer.** Search the command palette for `Jupiter-8` to switch modes, play numbered keys, change banks, cycle filters, move focus, adjust widths and review observations. These commands can also be bound in Herdr, e.g. `jupiter-8-panel.mode` and `jupiter-8-panel.key-1`. Native terminal, space, tab and pane shortcuts remain available. Instrument feedback is static; no flashing, spinning, audio or motion is required.

**Arpeggio.** The first snapshot establishes a baseline. A subsequent change of status for the same agent adds one observation. Select a lit step to read its identity and before/after states. Empty steps stay dark. This is a rolling eight-observation buffer in the current layout instance, not a log: brief intermediate states may be missed; changes in the same snapshot are in Herdr list order. Reloading the mod, leaving this layout or restarting clears it. Switching to Studio does not.

## Fidelity and deviations

[Performance](preview.png) and [Studio](studio.png) show the same live Herdr workspace. Local environment details have been removed from both screenshots.

Compared with the [interactive reference](design/reference/jupiter-8-concept.html), the main matches are the vented mast, orange module sequence, recessed displays, raised memory keys, eight framed channels and staggered keyboard. The most visible differences are the denser top deck and Herdr's own left-hand lists and pane chrome.

| Region, logical px | Performance | Studio |
| --- | ---: | ---: |
| Mast and modules | 176 | 54 |
| Patch and activity rail | 82 | 0 |
| Keyboard | 102 | 44 |
| Workspace at 900 high, before native tabs and headers | 540 | 802 |

- The concept's full upper assembly is taller than the written target. The separate patch row keeps the physical grouping while leaving the terminal more room than the HTML study. Studio returns 262 logical pixels to the workspace. The toggle replaces redundant mode buttons.
- The native spaces, helpers, sorting, worktrees, pane headers, window controls and Files/Changes panels stay available. The dark tab strip keeps the shipped tab interactions, including drag, rename, overflow, menus, wheel and close. Files/Changes availability follows the user's Herdr setup. The tab mod is derived from `sheet-tabs` under the [Apache license](LICENSE); it does not automatically receive upstream changes.
- Below 1000 logical pixels wide, the right bank folds away and **Voices +** opens it as a dialog. The deck and keyboard scroll horizontally rather than shrinking labels. Short windows can scroll the channel strips. At high zoom use Studio to reclaim terminal height.
- Panel widths replace the specimen's text gain, and observed steps replace its minute window. The bank number, addresses and real statuses replace illustrative roles, meters, connectivity and timestamps. Status colors use the written design's orange for working, red for attention, green for done and gray for idle. There is no invented progress signal.

## Development

Use `nix develop` or `direnv allow` with nix-direnv. Run `just test` for both native mod checks, `just check` for file linters and `just lint` to include commit messages. `just test herdr-app.exe` selects the Windows executable from WSL. The check generates local editor declarations but only renders initial states; inspect `herdr-app status` and use `herdr-app shot` on a running instance as well.

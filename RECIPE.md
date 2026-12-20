# Jupiter-8

A legendary synthesizer, reimagined for agentic computing. Eight voices, live activity, tactile controls. One instrument to orchestrate your workspace.

## Install

Copy `layouts/jupiter-8.json` and `layouts/jupiter-8.svg` into the `layouts/` folder under `~/.config/herdr-app/` (or `$HERDR_APP_HOME`). Copy both `mods/jupiter-8-panel/` and `mods/jupiter-8-tabs/` into its `mods/` folder. Choose **Settings → Look → Jupiter-8**. No changes to `main`, `keys.json` or the core are required.

The two views share one live tab tree. Press **Studio** to collapse the instrument, or **Perform** to bring it back. **Spaces** and **Voices** toggle the side panels independently. **Fold** hides the keyboard and any visible side panels, including Files or Changes. **Restore** or switching modes brings back what Fold hid. Herdr retains the panel widths.

## Playing the instrument

| Section | What it does |
| --- | --- |
| Master | Click or drag the mode dial upward to enter Studio. The mast switch works in both modes. |
| LFO | Drag **Steps** to show the most recent one to eight observed changes. The three lamps show the last observed state, whether anyone needs you and whether anyone is done. |
| VCO-1 | Click the dial to advance or drag to select any space. The buttons select within the current group of three. Drag **Width** to size the expanded sidebar from 160 to 480 px. |
| VCO-2 | Previous/next focus an existing agent across the filtered set, wrapping at the ends. The display is its slot in the visible bank; `00` means no focused voice here. The lamps show the half-bank containing the selection, or the first four slots. |
| HPF | Click to cycle focus among panes of this tab, or drag vertically to choose one. Disabled for a single pane. |
| VCF | Turn the dial or press a key to show all, working, needs-you, done or idle voices. Changes the bank, voice navigation and voice keys, not the native agent list or execution. |
| VCA | Size Voice Assign from 246 to 400 px and the Files/Changes panel from 280 to 900 px. Each slider is disabled while its panel is hidden. |
| ENV-1 / ENV-2 | Unfiltered status totals, current machine, spaces, tabs in this space and total voices. |
| Patch Select | The six-space group containing the current space. The inset display identifies the current space and focused agent or tab. |
| Event / Control | Step through recorded observations. Open Herdr's Commands or Settings. |

**Spaces.** The numbered keys select workspaces. Drag to reorder within a machine, right-click for the space and worktree menu, or use **+ New** on the active machine. The switch beside **Spaces** folds to a rail or hides the sidebar according to Settings → Look. **Machine** switches to an existing space or starts the first one on that machine. It also offers Add and Manage. With multiple machines, fold each group independently or use its **+**.

**Agents.** With Voice Assign visible, the unfiltered list folds to a count and attention indicator. Select **Agents** to open it for sorting, pins and helpers. Drag the divider to adjust the split. Hide Voice Assign and the list opens by default. The sidebar remembers your choice separately for each arrangement across Performance and Studio. The command palette also offers **Jupiter-8: Expand / fold agent list** and **Jupiter-8: Select machine**.

**Voice Assign.** Its red display is the one-based bank number, not a count of tasks. Each strip shows a pane name or program name, terminal address, space and textual status. Click to focus that agent. Vacancies are inactive. Previous and next bank browse without changing focus. A new selection follows the terminal's identity through reordering; looking at a done agent can turn it idle, as in Herdr. Use the cyan filter key in Studio to cycle the same filters.

**Keyboard.** Choose Tabs, Spaces or Voices with the selector or buttons. The first eight white keys play the current bank. Performance adds the next eight targets to the right. Selecting one follows it into its bank. The numbered memory keys and −/+ page by eight. Voice keys and Voice Assign share a bank. Blank whites are unassigned. Hover for full names.

**Black keys.** The first two groups navigate tabs (T), spaces (S) and zoom or restore a split pane (Z/Fit). Performance adds bank (B), filtered voice (V), next pane (P) and Commands (C). Dimmed legends indicate unavailable actions. **CMD** also opens Herdr's palette.

**Without a pointer.** Search the command palette for `Jupiter-8` to switch modes, play numbered keys, change banks, cycle filters, move focus, adjust widths and review observations. These commands can also be bound in Herdr, e.g. `jupiter-8-panel.mode` and `jupiter-8-panel.key-1`. Native terminal, space, tab and pane shortcuts remain available. Instrument feedback is static; no flashing, spinning, audio or motion is required.

**Arpeggio.** The first snapshot establishes a baseline. A subsequent change of status for the same agent adds one observation. Select a lit step to read its identity and before/after states. Empty steps stay dark. This is a rolling eight-observation buffer in the current layout instance, not a log: brief intermediate states may be missed; changes in the same snapshot are in Herdr list order. Reloading the mod, leaving this layout or restarting clears it. Switching to Studio does not.

## Fidelity and deviations

[Performance](preview.png) and [Studio](studio.png) show the same live Herdr workspace. Local environment details have been removed from both screenshots.

Compared with the [interactive reference](design/reference/jupiter-8-concept.html), Performance uses deeper keys and a taller vented faceplate. Studio keeps a condensed instrument strip, shorter space rows and optional key navigation.

| Region, logical px | Performance | Studio |
| --- | ---: | ---: |
| Mast and modules | 212 | 40 |
| Patch and activity rail, including trim | 84 | 0 |
| Keyboard | 166 | 36 |
| Workspace at 900 high, before native tabs and headers | 438 | 824 |

- Performance favors the original instrument proportions over the written height targets. Its two groups of eight whites keep the bank mapping, with black keys in alternating groups of two and three. Studio returns 386 logical pixels to the workspace, or 422 with Fold.
- The sidebar and tab strip adapt Herdr's `sheet-side` and `sheet-tabs` under the [Apache license](LICENSE). They retain helpers, sorting, worktrees, tab drag, rename, overflow, menus, wheel and close, but do not automatically receive upstream changes. Sidebar folds are saved separately from Herdr's default layout. Pane headers, window controls and Files/Changes stay native.
- Below 1000 logical pixels wide, the right bank folds away and **Voices** opens it as a dialog. The deck and keyboard scroll horizontally rather than shrinking labels. In Studio and short windows, channel metadata moves to tooltips. Very short windows can scroll the strips.
- Panel widths replace the specimen's text gain, and observed steps replace its minute window. The bank number, addresses and real statuses replace illustrative roles, meters, connectivity and timestamps. Status colors use the written design's orange for working, red for attention, green for done and gray for idle. There is no invented progress signal.

## Development

Use `nix develop` or `direnv allow` with nix-direnv. Run `just test` for both native mod checks, `just check` for file linters and `just lint` to include commit messages. `just test herdr-app.exe` selects the Windows executable from WSL. The check generates local editor declarations but only renders initial states; inspect `herdr-app status` and use `herdr-app shot` on a running instance as well.

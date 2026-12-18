# Jupiter-8

A Herdr layout brings the Roland Jupiter-8's orange panel bands, vertical fader and multicolored program buttons to a terminal-first workspace. The controls perform Herdr actions rather than making music. This is a fan homage, not a Roland product or an affiliated release.

![Jupiter-8](preview.png)

Visual reference: [Jupiter-8 panel photographs](https://www.patchandtweak.com/jupiter-8-a-look-beneath-the-colorful-surface/). Recipe structure reference: [HR-808 recipe](https://github.com/evanhickman/herdr-layouts/blob/main/hr808/RECIPE.md).

## What you see

The terminal panes remain the dominant surface. At left, the default `main` layout's 268px sidebar holds spaces and agents; the work area to its right has a compact control strip above a 46px tab bar, active terminal panes below, and the Files/Changes panel at the right when open. Keep the existing window controls in the tab row and the default system titlebar behavior. Use 4px pane gaps by default.

The 72px-high control strip scrolls horizontally when needed. Its Jupiter-8-inspired orange section bands contain a `SIDEBAR WIDTH` fader with a 48px dark vertical track and pale cap, followed by rectangular `COMMANDS` and `SETTINGS` buttons. Put the fader's label and width readout alongside the track so all remain legible. The tab row's rectangular colored program-style keycaps represent actual tabs; distinguish the active key with a visible outline as well as its label. There is no piano keyboard or TR-808-style numbered step sequencer.

Use these screen approximations, not measured hardware colors: near-black panel `#191a1b`, black slots `#080909`, warm-white lettering `#e8e5d9`, silver rules `#8a8e8d`, and orange section headers `#e65a18`. Keycaps use cream `#eee8d5`, yellow `#e5bf36`, orange `#ed751f`, teal `#2e9694`, and blue `#3973a2`. Use dark ink `#111111` on light keycaps and warm-white ink on dark ones; keep labels readable and contrast sufficient. Use 1px separator rules, tight uppercase print, and Herdr's existing fonts, without adding fonts.

## How it behaves

- **Tab keys:** each key is an existing tab. Click to select, double-click to rename, drag to reorder, right-click for the tab context menu, and use the close control to close. Preserve the + new-tab menu, tab-wheel navigation, adaptive overflow and responsive behavior of `sheet-tabs`. Files and Changes keep their existing toggle behavior and per-space panel selection. Existing shortcuts are unchanged.
- **SIDEBAR WIDTH:** clicking or dragging the fader changes the expanded sidebar width continuously: the bottom of its track is 160 logical px and the top is 480 logical px, with a linear mapping between them. The thumb and numeric value reflect the actual sidebar size, including changes made elsewhere. When the sidebar is hidden, show `HIDDEN`; when its width is below 160px, show `RAIL`. Disable the fader in either state, and use the existing sidebar control to restore the expanded sidebar. Stop mouse propagation on fader presses so adjusting it does not drag the window.
- **COMMANDS and SETTINGS:** these rectangular buttons open the command palette and Settings respectively. All control-shaped elements must have real actions; do not add inert knobs, sliders or buttons.
- **Agent states:** use working orange `#f39a45`, blocked red `#ef6b62`, done green `#8ccf8a`, and idle dim gray `#8a8e8d`. Retain the shipped lists' labels and indicators, including the blocked/needs-you distinction. Important states must also be identifiable by text or distinct indicators, not color alone; indicator shapes need not be identical in every region. Preserve Herdr's normal transition from done to idle when the user looks at the agent.

## Built from

Copy both files under `layouts/` and both folders under `mods/` to the same paths in your Herdr home, then select Jupiter-8 in Settings → Look. Leave the root screenshot in the recipe folder.

- `layouts/jupiter-8.json`: the layout; `layouts/jupiter-8.svg`: its Settings preview, made from the actual build.
- `mods/jupiter-8-tabs/`: a clone of shipped `sheet-tabs`, restyled as tab keycaps.
- `mods/jupiter-8-panel/`: a separate control-strip mod for the fader and two buttons.
- Root `preview.png`: a screenshot of the actual built layout for this recipe.

The layout starts from the shipped `layouts/main.json` tree and preserves its options, sizes, panel stack, system titlebar behavior, window buttons, and the IDs used by the shipped controls. It changes the `pane_gaps` option's default from `"off"` to `"4"` and adds the strip immediately above the tabs:

```text
root row
├─ sidebar column (sidebar-top, sidebar-lists: spaces and agents, sidebar-footer) → sheet-side
└─ work column
   ├─ 72px control-strip block → jupiter-8-panel
   ├─ 46px tabs block → jupiter-8-tabs
   └─ work-body row
      ├─ sheet-left-margin
      └─ sheet row
         ├─ main block → active tab, with sheet-pane headers
         └─ panel column → panel-body stack → files and changes blocks
```

Preserve `sidebar`, `sheet-left-margin`, `main`, `panel`, `panel-body`, `files`, and `changes` IDs and the shipped `sheet-side`, `sheet-pane`, `files`, and `changes` components. Keep the `files` and `changes` blocks' existing props. Set root `theme: "graphite"` and root `colors` overrides: `background`, `canvas`, and `chrome` = `#191a1b`; `foreground` = `#e8e5d9`; `border` = `#8a8e8d`; `accent` = `#e65a18`; `working` = `#f39a45`, `blocked` = `#ef6b62`, `done` = `#8ccf8a`, and `idle` = `#8a8e8d`. No separate theme file or new fonts are needed.

`jupiter-8-tabs` clones Herdr's Apache-2.0 `sheet-tabs` (see `LICENSE`). It keeps the callbacks, adaptive overflow, window buttons and self-opening overlay, now under the clone's name. The rectangular keys replace the original curved tab feet and no longer use their SVGs. The separate `jupiter-8-panel` block reads `layout()` for the actual `sidebar` size and hidden state, and uses `run("layout.resize", {id: "sidebar", px})`, `run("app.palette")`, and `run("app.settings")` for its three controls. Shipped `sheet-side` invokes `hc` and `git` and watches repository folders; the whole layout is not free of external programs.

## Watch out

- Herdr replaces shipped layouts and mods at startup. Create a new layout and clone modified mods instead of editing shipped files; leave the user's `main` untouched. The cloned tab mod will not automatically receive later upstream fixes.
- The theme picker can override the layout's theme. Check text and keycap contrast under the selected theme, especially fixed dark and light ink.
- At small window widths, the control strip must scroll horizontally so every control remains reachable; keep the tab row's own overflow and window controls usable. In rail or hidden mode the fader is disabled; restore the sidebar with its existing control.
- Convert pointer positions consistently between screen and logical coordinates using `settings().zoom` before mapping the fader track to width. Do not mix zoom-scaled pointer coordinates with unscaled track dimensions.
- `herdr-app check` checks only initial mod states, not all laid-out or later live states. Inspect the actual running layout and its interactions as well as running the checks. No changes to `keys.json` or settings are required.

## Done when

- `herdr-app check mods/jupiter-8-tabs` and `herdr-app check mods/jupiter-8-panel` pass; showing the new layout produces no mod or layout errors.
- Select and reorder tabs, double-click to rename, open the context and + menus, and toggle Files and Changes. Confirm overflow and window buttons still work; `COMMANDS` and `SETTINGS` open the correct destinations.
- With the sidebar expanded, use both fader endpoints and confirm widths of 160px and 480px and that the thumb tracks the actual width. Collapse to a rail and hide the sidebar in turn: the fader is disabled and reads `RAIL` and `HIDDEN` respectively. Restore using the existing sidebar control.
- Trigger working and blocked OSC 7501 states in an agent terminal, for example `\e]7501;state=working:app=claude-code\a` and `\e]7501;state=blocked:app=claude-code\a`; observe the correct status text and orange/red colors. Use real agent state transitions to see done in green and idle in dim gray, including the normal done-to-idle change when looked at.
- At a narrow window width, scroll the strip to reach every control. Confirm terminal panes remain usable and capture both the root screenshot and Settings preview from the actual build.

## Development

Run `nix develop` on Linux or Apple Silicon macOS for the development tools and language servers, or `direnv allow` if you use direnv with nix-direnv. Run `just` to list recipes.

- `just lint` runs all linters, including commitlint. Use `just check` to run only the file linters.
- `just fmt` runs `just fmt-nix` and `just fmt-just` to format the flake and justfile.
- `just test` checks both mods with your installed `herdr-app` and generates local type declarations for the editor. From WSL, use `just test herdr-app.exe` when the Windows executable is on `PATH`.
- `just lint-commits` checks commit messages; pass a base and head to limit the range, as CI does. Use Gitmoji shortcodes and sentence case, for example `:wrench: Add developer checks`.

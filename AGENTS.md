# Working on Jupiter-8

Jupiter-8 is a native Herdr layout, not a synthesizer or a web app. Use live Herdr data and native actions. Never invent activity, progress or interactive controls.

## Design and behavior

Before changing the UI or user-facing behavior, start with [design/README.md](design/README.md) and follow its reading order. `design/` defines the intended experience. [RECIPE.md](RECIPE.md) describes what ships and where it deliberately differs. The HTML study is a visual reference only; do not embed it or copy its simulated data.

After the change, verify the result against [design/ACCEPTANCE.md](design/ACCEPTANCE.md). If the intended experience changed, update the relevant files in `design/` in the same change: [visual design](design/DESIGN.md), [interactions](design/INTERACTIONS.md), [acceptance criteria](design/ACCEPTANCE.md) or [product decisions](design/DECISIONS.md). Document shipped behavior and any remaining deviations in `RECIPE.md`. Do not rewrite the target to match an implementation limitation.

## Code map

- `layouts/jupiter-8.json` assembles the workspace. `layouts/jupiter-8.svg` is the layout picker preview.
- `mods/jupiter-8-panel/` owns the instrument, spaces, agents and keyboard. Start with `model.js` for bank, filter and observation logic.
- `mods/jupiter-8-tabs/` owns the tab strip and sidebar header. The sidebar and tabs adapt Herdr's `sheet-side` and `sheet-tabs`; preserve native interactions when changing them.

## Behavior to preserve

- Performance and Studio share one live tab tree. Switching modes must preserve terminals, focus and observations.
- Eight voices are a page, not an agent limit. Voice Assign and voice keys share a filtered bank. Browsing banks must not move focus. Filtering must not change the native agent list or agent execution.
- Keep controls usable without a pointer. In narrow windows, voices must remain accessible even when the bank folds away.

## Verification

Enter the development environment with `nix develop` or `direnv allow`. Run the checks relevant to the change:

- `just check` runs file linters. For Markdown only, use `just lint-markdown`.
- `just test-model` runs the headless tests in `tests/model.test.mjs`. Add regression cases there for model changes.
- `just test` runs the model tests and validates both mods with the installed `herdr-app`.
- For UI changes, run `just test-herdr` on macOS or Linux with `herdr-app` and `hc` on `PATH`. It uses an isolated home and core. Pass an empty directory to retain screenshots. Check both modes and narrow-window behavior in Herdr, not just the HTML study.

Report which checks passed and which you could not run.

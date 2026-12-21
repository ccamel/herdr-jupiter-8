# Jupiter-8

[![Herdr layout](https://img.shields.io/badge/Herdr-Layout-E65A18?style=for-the-badge)](https://herdr.dev/)
[![Gitmoji](https://img.shields.io/badge/Gitmoji-%F0%9F%98%9C-FFDD67?style=for-the-badge)](https://gitmoji.dev/)
![Vibecoded 100%](https://img.shields.io/badge/Vibecoded-100%25-FF0080?style=for-the-badge)
[![Lint](https://img.shields.io/github/check-suites/ccamel/herdr-jupiter-8/main?style=for-the-badge&label=Lint)](https://github.com/ccamel/herdr-jupiter-8/actions)

A native [Herdr](https://herdr.dev/) layout inspired by the Roland Jupiter-8. Navigate spaces, tabs and live agents with the keyboard, browse eight voices per bank and inspect recent status changes. No sound or animated demo data. A fan homage, unaffiliated with Roland.

## Install or update

**First install:** Find **Jupiter-8** by **ccamel** in the [Herdr Gallery](https://herdr.dev/gallery/). Copy the install prompt and paste it into your agent in Herdr. Your agent adds Jupiter-8 alongside your existing layouts. Select it in **Settings → Look**.

**Already installed?** Paste this into your agent:

```text
Update Jupiter-8 from the latest release of https://github.com/ccamel/herdr-jupiter-8.
Read Herdr's local AGENTS.md and review the release files first. Back up my
Jupiter-8 layout and both mods. Ask before overwriting any customizations.
Update the layout, its preview and both mods together. Keep my settings,
key bindings and saved layout state intact. Check both mods with herdr-app.
```

[Layout recipe](RECIPE.md)

## Performance

![Performance in Herdr: machine groups, folded agent list, eight voice strips and tab keys](preview.png)

## Studio

The same live terminal, with the deck folded down. Switch back with **Perform**, or search for `Jupiter-8` in the command palette.

![Studio in Herdr: expanded agent list with pins and a helper, condensed rails and more terminal rows](studio.png)

## Checks

Use `nix develop` or `direnv allow`. `just check` runs the linters; `just test-model` runs the behavioral tests without a desktop. `just test` also loads both mods with the installed `herdr-app`. CI runs the model and mod checks on Linux and Windows before publishing.

On a Mac or Linux desktop with `herdr-app` and `hc` on PATH, run `just test-herdr` to open a temporary window with its own core. Start with room for a 1360 × 900 window. Pass an empty directory as an argument to keep screenshots for visual review. This exercises the real layout, not the [design study](design/README.md).

When updating the Herdr version in `.github/workflows/test.yaml`, refresh the [archive checksums](https://releases.herdr.dev/app/latest.json) and compare the shipped `sheet-side` and `sheet-tabs` changes against the adapted sidebar and tabs. Recheck sorting, helpers, worktrees, tab dragging, menus and keyboard navigation in a live window.

## License

[Apache License 2.0](LICENSE).

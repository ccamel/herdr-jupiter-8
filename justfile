set shell := ["bash", "-euo", "pipefail", "-c"]

# List developer recipes.
default:
    @just --list

# Run the same static checks as CI.
check: lint-editorconfig lint-nix lint-just lint-js lint-data lint-markdown lint-yaml lint-shell lint-actions

# Format Nix and Just files.
fmt:
    nixfmt flake.nix
    just --unstable --fmt

# Validate both mods with the installed Herdr app.
test $herdr_app="herdr-app":
    "$herdr_app" check mods/jupiter-8-panel
    "$herdr_app" check mods/jupiter-8-tabs

# Check commit messages in FROM..TO, or all history up to TO with no base.
lint-commits $from="" $to="HEAD":
    if [[ -z "$from" || "$from" =~ ^0+$ ]]; then commitlint --to "$to"; else commitlint --from "$from" --to "$to"; fi

lint-editorconfig:
    git ls-files -z --cached --others --exclude-standard --deduplicate | xargs -0 editorconfig-checker

lint-nix:
    nixfmt --check flake.nix
    statix check flake.nix

lint-just:
    just --unstable --fmt --check

lint-js:
    oxlint --deny-warnings --ignore-path .gitignore mods commitlint.config.mjs

lint-data:
    #!/usr/bin/env bash
    set -euo pipefail
    for file in flake.lock layouts/*.json mods/*/mod.json; do
        if ! jq -es 'length == 1 and (.[0] | type == "object")' "$file" >/dev/null; then
            echo "Invalid JSON object: $file" >&2
            exit 1
        fi
    done
    xmllint --noout layouts/*.svg

lint-markdown:
    markdownlint-cli2 '**/*.md' '#.direnv'

lint-yaml:
    yamllint --strict .

lint-shell:
    shellcheck .envrc

lint-actions:
    actionlint

set shell := ["bash", "-euo", "pipefail", "-c"]

# List developer recipes.
default:
    @just --list

# Run all file linters without checking commit history.
check: lint-editorconfig lint-nix lint-just lint-js lint-json lint-svg lint-markdown lint-yaml lint-shell lint-actions

# Run all linters, including commit messages.
lint: check lint-commits

# Format Nix and Just files.
fmt: fmt-nix fmt-just

# Format the Nix flake.
fmt-nix:
    nixfmt flake.nix

# Format the justfile.
fmt-just:
    just --unstable --fmt

# Exercise bank navigation, voice filters, observations and responsive behavior.
test-model:
    node --test tests/model.test.mjs

# Run the model tests and validate both mods with the installed Herdr app.
test $herdr_app="herdr-app": test-model
    "$herdr_app" check mods/jupiter-8-panel
    "$herdr_app" check mods/jupiter-8-tabs

# Exercise a real window and core in an isolated home, optionally keeping screenshots.
test-herdr $output="":
    bash tests/herdr.sh "$output"

# Check FROM..TO, or all history up to TO if FROM is unavailable.
lint-commits $from="" $to="HEAD":
    if git rev-parse --verify --quiet --end-of-options "${from}^{commit}" >/dev/null; then \
        commitlint --from "$from" --to "$to"; \
    else \
        commitlint --to "$to"; \
    fi

# Check repository files against EditorConfig.
lint-editorconfig:
    git ls-files -z --cached --others --exclude-standard --deduplicate \
        | while IFS= read -r -d '' file; do if [[ -f "$file" ]]; then printf '%s\0' "$file"; fi; done \
        | xargs -0 editorconfig-checker --

# Check Nix formatting and lint the flake.
lint-nix:
    nixfmt --check flake.nix
    statix check flake.nix

# Check justfile formatting.
lint-just:
    just --unstable --fmt --check

# Lint the Herdr mods and commitlint configuration.
lint-js:
    oxlint --deny-warnings --ignore-path .gitignore mods tests commitlint.config.mjs

# Validate the lock file, layouts and mod manifests as JSON objects.
lint-json:
    #!/usr/bin/env bash
    set -euo pipefail
    for file in flake.lock layouts/*.json mods/*/mod.json; do
        if ! jq -es 'length == 1 and (.[0] | type == "object")' "$file" >/dev/null; then
            echo "Invalid JSON object: $file" >&2
            exit 1
        fi
    done

# Check layout previews and instrument artwork for well-formed XML.
lint-svg:
    xmllint --noout layouts/*.svg mods/jupiter-8-panel/*.svg

# Lint Markdown documentation.
lint-markdown:
    markdownlint-cli2 '**/*.md' '#.direnv'

# Lint YAML files.
lint-yaml:
    yamllint --strict .

# Lint the direnv and Herdr test scripts.
lint-shell:
    shellcheck .envrc tests/herdr.sh

# Lint GitHub Actions workflows.
lint-actions:
    actionlint

#!/usr/bin/env bash
# From the repo root: bash tests/herdr.sh [screenshot-directory]
set -euo pipefail
umask 077

# Keep the desktop connection, never the launching terminal's core connection.
if [[ ${WAYLAND_DISPLAY:-} != /* && -S ${XDG_RUNTIME_DIR:-}/${WAYLAND_DISPLAY:-wayland-0} ]]; then
  export WAYLAND_DISPLAY="$XDG_RUNTIME_DIR/${WAYLAND_DISPLAY:-wayland-0}"
fi
export XAUTHORITY="${XAUTHORITY:-$HOME/.Xauthority}"
unset HC_SOCKET HC_SCOPE HC_TERMINAL_ID HC_TERMINAL_SOCKET BASH_ENV ENV
scratch=$(mktemp -d /tmp/j8.XXXXXXXX)
export HOME="$scratch" HERDR_APP_HOME="$scratch/app" HERDR_TELEMETRY=0 HERDR_APP_NO_UPDATE=1
export XDG_CONFIG_HOME="$HOME/config" XDG_DATA_HOME="$HOME/data" XDG_CACHE_HOME="$HOME/cache"
export XDG_STATE_HOME="$HOME/state" XDG_RUNTIME_DIR="$HOME/run"
HC_SESSION="j8-$(tr '[:upper:]' '[:lower:]' <<<"${scratch##*.}")"
export HC_SESSION
pid=
started=no

cleanup() {
  local result=$?
  if [[ -n $pid ]]; then
    local quit=window.close
    [[ $OSTYPE != darwin* ]] || quit=app.quit
    if [[ ! -f $HERDR_APP_HOME/AGENTS.md ]] || ! herdr-app 'do' "$quit" >/dev/null; then
      kill "$pid" 2>/dev/null || true
    fi
    wait "$pid" || result=1
  fi
  if [[ $started == yes ]]; then hc server stop >/dev/null || result=1; fi
  if (( result )) && [[ -f $HOME/app.log ]]; then tail -n 25 "$HOME/app.log" >&2; fi
  rm -rf -- "$scratch"
  exit "$result"
}
trap cleanup EXIT
trap 'exit 1' INT TERM HUP

shots=${1:-$HOME}
mkdir -p "$shots" "$HERDR_APP_HOME"/{layouts,mods} "$HOME"/{config,data,cache,state,run}
cp layouts/jupiter-8.{json,svg} "$HERDR_APP_HOME/layouts/"
cp -R mods/jupiter-8-{panel,tabs} "$HERDR_APP_HOME/mods/"
printf '%s\n' '{"frame.welcomed":"skipped"}' >"$HERDR_APP_HOME/shared.json"
printf '%s\n' '{"state":"windowed","bounds":[10,30,1360,900]}' >"$HERDR_APP_HOME/window.json"

await() {
  local deadline=$((SECONDS + 10))
  until "$@"; do
    if (( SECONDS >= deadline )); then
      echo "Timed out: $*" >&2
      herdr-app status >&2
      return 1
    fi
    sleep 0.1
  done
}
ready() { [[ -f $HERDR_APP_HOME/AGENTS.md ]] && herdr-app status >/dev/null 2>&1; }
dialog() { herdr-app status | jq -e '.overlays == ["jupiter-8-panel"]' >/dev/null; }
act() {
  local reply
  reply=$(herdr-app 'do' "$@") || { echo "$*: $reply" >&2; return 1; }
}

# Herdr writes clicks asynchronously as overrides on the source layout.
layout_is() {
  local clicks="$HERDR_APP_HOME/layouts/.state/jupiter-8.json"
  [[ -f $clicks ]] && jq -e '
    .nodes as $saved | [.file | recurse(.children[]?) | {key:.id, value:(. + $saved[.id])}] | from_entries |
    def studio: .["jupiter-controls"].size.px < 100 and .keybed.size.px < 100;
    def wide: ([.sidebar, .keybed, .["voice-assign"]] | all(.hidden != true));
    def folded: ([.sidebar, .keybed, .["voice-assign"], .panel] | all(.hidden));
    def files: (.panel.hidden != true and .["panel-body"].active == "files" and .panel.size.px < 368);
  '"$1" "$clicks" >/dev/null
}

work() {
  herdr-app ls | jq -ce '[.spaces[] | .id as $space | .tabs[] | select(.active) |
    .id as $tab | .terminals[] | {space:$space, tab:$tab, pane, terminal}] | sort_by(.space)'
}

frame() {
  echo "Checking $1"
  await layout_is "$2"
  herdr-app shot "$shots/j8-$1.png" >/dev/null
  herdr-app status | jq -e --argjson work "$initial" --arg pane "${3:-$focus}" --argjson overlays "${4:-[]}" '
    ($work[] | select(.pane == $pane)) as $target |
    (.layout == "jupiter-8" and .errors == [] and .overlays == $overlays and
      .space == $target.space and .tab == $target.tab and .focused_pane == $pane) or error(tostring)' >/dev/null
  [[ $(work) == "$initial" ]] || { echo 'Tab, split or terminal changed' >&2; return 1; }
}

hc server start >/dev/null
started=yes
herdr-app >"$HOME/app.log" 2>&1 &
pid=$!
await ready
act layout.switch --name jupiter-8
shell='["/bin/sh","-c","echo Jupiter-8:$$; exec /bin/sh -i"]'
space=$(herdr-app 'do' space.new --name Jupiter --tab Console --folder "$HERDR_APP_HOME/layouts" --argv "$shell" | jq -er .space)
act pane.split --direction right --argv "$shell"
focus=$(herdr-app status | jq -er .focused_pane)
other=$(herdr-app 'do' space.new --name Session --focus false --argv "$shell" | jq -er .space)
initial=$(work)
second=$(jq -er --arg id "$other" '.[] | select(.space == $id).pane' <<<"$initial")
terminals=$(jq -ce --arg id "$space" 'select([.[] | select(.space == $id)] | length == 2) | map(.terminal) | sort' <<<"$initial")

act layout.show --id panel
act jupiter-8-panel.panel-narrower
frame performance 'wide and files and (studio | not)'
act jupiter-8-panel.mode
frame studio 'wide and files and studio'
act jupiter-8-panel.fold
frame folded 'folded and studio'
act space.select --id "$other"
frame switched 'folded' "$second"
act jupiter-8-panel.fold
frame restored 'wide and .panel.hidden' "$second"
act space.select --id "$space"
frame files 'wide and files'
act jupiter-8-panel.fold
await layout_is folded
act jupiter-8-panel.mode
frame performance-restored 'wide and files and (studio | not)'

act layout.hide --id panel
for _ in {1..5}; do act app.zoom_in; done
frame narrow '.["voice-assign"].hidden and .panel.hidden and .keybed.size.px == 36 and (studio | not)'
act jupiter-8-panel.voices
await dialog
frame voices '.["voice-assign"].hidden' "$focus" '["jupiter-8-panel"]'
act overlay.close
for _ in {1..4}; do act app.zoom_in; done
frame short '.["jupiter-controls"].size.px < 296 and (studio | not) and .keybed.size.px == 36'
act jupiter-8-panel.fold
await layout_is folded
act app.zoom_reset
frame folded-wide 'folded and .keybed.size.px == 166'
act jupiter-8-panel.fold
frame wide 'wide and .panel.hidden and .keybed.size.px == 166'

# Growing the window must not override an explicit choice to hide the bank.
act jupiter-8-panel.voices
await layout_is '.["voice-assign"].hidden'
for _ in {1..5}; do act app.zoom_in; done
await layout_is '.keybed.size.px == 36'
act app.zoom_reset
frame manual '.["voice-assign"].hidden and .keybed.size.px == 166'

hc ls --json | jq -e --argjson ids "$terminals" '[.terminals[] | select(.state == "live").address] | sort == $ids' >/dev/null
jq -r '.[]' <<<"$terminals" | while read -r address; do
  hc read "$address" --lines 50 | grep -E 'Jupiter-8:[0-9]+' >/dev/null
done

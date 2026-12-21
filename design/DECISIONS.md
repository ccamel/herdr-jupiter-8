# Product decisions

This is a record of **target decisions**, not technical choices about implementation.

## Settled

- The Roland Jupiter-8 is the physical design reference, not just a color palette.
- The experience has two first-class modes: **Performance** (immersive) and **Studio** (productive).
- Both modes work with the same live Herdr spaces, tabs, panes and agents.
- Switching modes must not restart work or lose the user's context.
- Every actionable-looking control must be genuinely useful; clearly decorative elements are acceptable.
- States and activity use actual observable agent information.
- The arpeggiator visualizes observed activity rather than inventing a scheduling engine.
- Eight visible voices constitute a bank, not a total agent limit.
- `design/` specifies the destination. How the agent gets there is its own responsibility.

## Interaction decisions

- White keys select tabs, spaces or filtered voices. Black keys navigate and operate on the workspace. The second group of eight white keys is Performance-only.
- The arpeggiator remembers up to eight observed status changes, not a complete log. New or returning agents establish a baseline.
- Studio prioritizes terminal space. It keeps mode and panel controls, compact keys and as much context as fits. The full deck and event rail belong to Performance.
- The 1600 × 900 study is a reference, not a minimum. Below 1000 logical pixels the voice bank becomes a dialog. Temporary folds must not replace a person's panel preferences.
- LFO controls the observation window, HPF moves pane focus, VCA adjusts panel widths and ENV reports live totals and context. [The recipe](../RECIPE.md) describes the exact mappings.
- Feedback is visual and static. No sound is needed.

## Not part of the target

- Reproducing musical sound synthesis or MIDI behavior.
- Simulated agents, statuses, event timelines or fake orchestration.
- An image background with only a few clickable hotspots.
- A design that implies official Roland affiliation.

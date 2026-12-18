# Acceptance criteria

This file describes what a person should be able to **see and do** in the finished Jupiter-8 experience. It does not prescribe architecture, APIs, files, modules or implementation sequence.

## Recognition and visual quality

- At normal desktop size, the interface is recognizably a Jupiter-8 without relying on the word JUPITER-8: chassis, proportions, orange module labels, physical faders/knobs, multicolored patch keys and a black/white keyboard form one coherent instrument.
- Terminal content remains crisp, legible and genuinely usable. Decorative effects never obscure work.
- No actionable-looking switch, fader, knob or key is inert. Decorations are visually distinguishable from controls.
- The design feels like an instrument, not a background image underneath ordinary application widgets.
- The Voice Assign module has eight distinct tactile channel rows, clearly differentiated selection, live state LEDs and legible status indicators, with the density and hierarchy shown in the high-fidelity reference. It must not degrade to generic plain rows.

## Performance mode

- Full synthesizer-style control surface and keyboard are visible, with real banked agent voices, status indicators and observed activity.
- Genuine live terminals remain fully usable.
- Active spaces, agents, bank and meaningful states are identifiable.

## Studio mode

- Studio is visibly the same instrument, condensed to leave substantially more usable space to terminal work.
- A compact instrument strip and useful navigation remain available.
- Switching back to Performance restores the instrument without losing active work.

## Navigation and actions

- A person can navigate real spaces, tabs and agents through instrument controls.
- Banks remain usable with 0, 1, 8, 9 and more than 16 agents.
- Control positions and selected states reflect real application state, including changes initiated elsewhere.
- When a control claims to resize, focus, filter or navigate, it changes the actual corresponding state.

## Real-time feedback

- Working, needs-attention, done and idle are distinguishable by more than color.
- LED changes follow real agent status changes.
- The arpeggiator is quiet when activity is absent. It does not invent agents, tasks, dependency graphs or event timestamps.
- Limited historical observation is communicated honestly as limited observation, not a complete event record.

## Continuity, accessibility and responsiveness

- Changing modes while terminals are active does not restart terminals, erase output or unexpectedly change the active context.
- Existing terminal navigation, tab manipulation, split panes, context menus and keyboard shortcuts remain usable.
- Focus is visible; important controls are accessible without a pointer.
- Reduced-motion users receive the same status information without essential flashing or motion.
- At smaller sizes or enlarged interface scale, controls remain reachable and terminal text remains legible.

## Evidence of completion

Provide screenshots from **the actual running Herdr layout** in both modes, demonstrating representative real states. Static mockups and a successful startup or static check are not proof of complete behavior.

When a proposed behavior cannot be grounded in Herdr's actual capabilities, the implementer must adapt the design transparently rather than simulate success.

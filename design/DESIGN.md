# Jupiter-8 / The Agent Synthesizer

Status: **target design study**. The document defines the intended experience, not a technique for implementing it.

## 1. Thesis

The Roland Jupiter-8 is an object with hierarchy, physicality, rhythm and unmistakable silhouette. Recreating its black chassis, white engraving, orange bands, controls, multicolored patch memory, and keyboard matters **as a system**, not as stickers on a terminal application.

The transformation is semantic, not literal: **sound synthesis becomes observation and navigation of agent work**. The display may be digital, but the interface should feel like a deliberate instrument.

Three tests:

1. Hide the word JUPITER-8. Does the silhouette still read as Jupiter-8?
2. Disable animations. Is every control meaningfully labeled and accessible?
3. Ignore the visual metaphor. Can someone still use Herdr efficiently all day?

## 2. Physical vocabulary

- **Chassis:** broad, square dark aluminum faceplate, weighty framing, subtle engraved rules. Restrained texture, no artificial cyberpunk neon.
- **Top identity:** HERDR on the left, JUPITER-8 homage on the right, ventilation rhythm and a narrow metallic rule below.
- **Control modules:** orange header strips and physically grouped sections spanning the full width. Reference order: LFO, VCO MODULATOR, VCO-1, VCO-2, HPF, VCF, VCA, ENV-1, ENV-2. Names may be paired with a semantic subtitle.
- **Controls:** slim vertical slots, pale fader caps, rotary knobs with ticks, small tactile switches, precise caps and shallow shadows. All interactive controls need real state/action mappings.
- **Patch memory:** cream, yellow, orange, cyan and green buttons, with a visible active detent. Their colors are navigation affordances, not arbitrary status colors.
- **Keyboard:** unequal white and black key geometry. It becomes an explicit, labeled input surface for selected spaces/tabs/agents, not a synthetic piano or a fake key strip.
- **Arpeggiator:** compact rhythmic row of observed activity events. Animation follows recorded transitions; no invented sequencing engine or time-based demo when real data is absent.
- **Surface:** terminal text is sharp, non-textured, high contrast and unaffected by faux material effects.

## 3. Layout targets

Baseline target on a 1600 × 900 desktop viewport (illustrative, not fixed layout constants), using the [high-fidelity reference](reference/jupiter-8-concept.html) as the visual starting point:

| Region | Performance | Studio |
| --- | --- | --- |
| Identity and synthesizer controls | ~180-200 px | ~48-64 px condensed |
| Workspace: terminal, spaces, agent voices | Flexible remainder | Flexible remainder, clearly dominant |
| Lower keyboard / navigation strip | ~95-110 px | ~36-44 px condensed |

In Performance, the upper panel conveys the tactile instrument and the center remains a genuine terminal workspace. In Studio, the panel is condensed but visibly the **same object**, with the same active indicators and visual language. Nothing changes agent execution merely because the view changes.

### Performance

- Preserve the full-width synthesizer silhouette and module ordering.
- Left of the terminal: spaces, banks and optionally session navigation.
- Center: active terminal/panes, with Tab, drag, split and focus behavior preserved.
- Right: a dedicated, substantial **VOICE ASSIGN** instrument module, with eight individually articulated physical slots (see below), bank navigation and real agent states.
- Along the lower edge: playable-as-navigation black/white key geometry, with stateful selected keys.
- Arpeggiator integrates observed events, preferably inside the lower control rail, with reduced-motion support.

### Studio

- Condense panel to an instrument status rail: identity, current bank/space/agent, important LEDs, and mode control.
- Preserve condensed key navigation with legible labels or accessible tooltips.
- Give the large majority of vertical space to terminal panes; optional side panels remain the user's choice.
- Keep one-click access to Performance and native tab/space controls.

## 4. Voice Assign: fidelity requirements

The Voice Assign panel is as visually important as the orange synth header and the piano keys. It is **not** a generic list of eight rows on a dark card. Use the [interactive reference](reference/jupiter-8-concept.html) and the approved original conceptual composition as the quality bar.

- A machined outer frame, inset panel and clear engraved **VOICE ASSIGN** header, integrated into the same chassis as the controls.
- An illuminated, seven-segment-style two-digit voice/bank readout at the top right. The number must have a truthful, defined meaning (e.g. current bank/selected voice) and never be a made-up activity count.
- Eight dense but legible **hardware-channel strips**, each with a tactile numbered capsule, distinct LED, live agent identity and a compact rectangular status indicator. Rows align precisely and use thin engraved separators.
- One selected voice has an unmistakable focused/pressed treatment independent of LED color. Empty slots are visibly dormant. Overflow goes through real banks.
- A compact right-edge meter is optional **only if a genuine source of intensity/progress is available**. Never draw animated equalizer bars simply to pretend the agent is working. A grounded activity mark, event count or neutral blank is preferable.
- Typography is technical, compact, uppercase where appropriate, but never illegible. Preserve the hierarchy: number, identity, state, then secondary metadata. If role metadata is absent, show the agent name rather than fabricating a role.
- In Studio mode, the voice information remains accessible with the same visual vocabulary, while space can be reclaimed for terminal work.

This module must feel like the right-hand bank of an instrument, not a generic admin dashboard widget.

## 5. Visual tokens (provisional)

These are provisional design tokens; validate them against the physical instrument rather than treating them as constraints inherited from any codebase.

| Token | Value | Intended use |
| --- | --- | --- |
| panel | #191A1B | Main metal surface |
| slot | #080909 | Recessed controls, key gaps |
| print | #E8E5D9 | Silkscreen and main panel type |
| rule | #8A8E8D | Thin metallic separators |
| orange | #E65A18 | Header bands |
| cream | #EEE8D5 | Ivory keycaps |
| yellow | #E5BF36 | Memory bank controls |
| signal-orange | #F39A45 | Agent working |
| blocked-red | #EF6B62 | Agent needs intervention |
| done-green | #8CCF8A | Agent done |
| teal | #2E9694 | Navigation keycap |
| blue | #3973A2 | Navigation keycap |

State is not conveyed by color alone. All meaningful agent LEDs also require text, shapes or accessible descriptions. Provide keyboard focus and hover without compromising the printed-instrument look.

## 6. Motion and feedback

- A physical control has a resting position, hover/focus, pressed/dragged state, and settled value.
- Faders follow input smoothly, but **data-driven** values always follow real Herdr state after the action.
- An LED responds to an agent state transition, never to a meaningless continuous pulse.
- Arpeggiator activity follows observed events; idle agents result in a quiet panel.
- A reduced-motion alternative removes blinking and animated travel without hiding states.
- Any sound feedback is optional, off by default, and not part of the acceptance criteria.

## 7. Fidelity vs function

No false knobs, no status faker, no inaccessible keycaps. An orange band, a screw, an engraving and a decorative chassis groove are allowed as purely decorative details. A control that looks actionable is not.

If the actual Herdr API cannot support a suggested mapping, redesign the control. The source instrument is an inspiration, not an excuse to create misleading input.

## 8. Reference fidelity

The [high-fidelity interactive concept](reference/jupiter-8-concept.html) is the visual and spatial reference for Performance and Studio. Its purpose is to specify the *destination*, including tangible controls, raised caps, insets, LED hierarchy, Voice Assign treatment and the piano-shaped navigation surface.

Its tabs, agents, statuses, terminal output and event timeline are **illustrative simulated data**. They must be populated from real Herdr state in the finished experience. Its DOM, CSS and JavaScript are not a prescribed implementation method; Herdr's actual UI technology is an implementation concern.

Neither crude box diagrams nor generated screenshots of imaginary functionality should be considered completion evidence. Publication screenshots must come from the actual running Herdr layout.

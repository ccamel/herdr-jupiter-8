# Interaction specification

This document describes **observable behavior**, not Herdr commands or implementation APIs.

## Global rules

- Every surface that appears actionable responds meaningfully, with a clear indication of its current state. Non-actionable decorative details must not be mistaken for active controls.
- Changes made by the user elsewhere in Herdr are reflected by the instrument without requiring a reload.
- No user action that only changes the view may terminate, restart or disrupt an agent or terminal.
- Disabled controls are visibly disabled and provide context when appropriate.
- The interface remains operable by keyboard and pointer. Critical states are not communicated through color alone.

## Instrument controls

| Jupiter-inspired element | Required observable behavior |
| --- | --- |
| Performance / Studio | A directly accessible control switches mode; terminal sessions, navigation, selection and focus remain intact. |
| VCO-1 / workspace section | Select and navigate real Herdr spaces. The current selection is always visible. |
| VCO-2 / voice section | Navigate real agents, reveal their identities and statuses, and focus a chosen agent. |
| Bank / patch memory keys | Select among banked navigation targets, with active bank and selection visibly distinguished. |
| VCF / filter section | Filter displayed agents by actual status (such as working, needs attention, done, idle). Filtering only changes what is shown; it never changes an agent's status. |
| Voice status lights | Show real agent state transitions, with text or accessible indicators as well as colored light. |
| Keyboard | Navigate explicit targets such as spaces, tabs or agents, depending on the selected keyboard function. Every assigned key is clearly labeled or discoverable. |
| Layout/space sizing control | Where displayed, adjusts actual available workspace or panel dimensions, with a readout that follows real state. |
| Terminal focus | Moves focus to the intended existing terminal or pane, without opening a replacement. |
| Utility keys | Open corresponding real Herdr actions such as commands and settings. |
| Arpeggiator | Displays the sequence of **observed** activity transitions. It is quiet when no transitions are observed. It is not a pretend workflow scheduler. |

## Other original synth sections

The LFO, HPF, VCA and ENV modules are part of the recognisable Jupiter-8 physical layout. Their detailed mappings remain open until the functions are meaningful and supported. They may present *clearly read-only* information, or implement genuine navigation/view controls. They must not display faders or knobs that promise non-existent behavior.

A design revision should resolve these mappings before declaring the whole instrument complete. Musical labels may be paired with concise functional subtitles.

## Agent voices and banks

Show eight voice slots per bank. More agents are reachable by switching banks; eight is **never** the number of agents Herdr can handle.

Each occupied slot corresponds to a real agent identity. Vacant slots show an explicit inactive appearance. If agents arrive, leave or reorder, the visible selection tracks identity where possible. Do not invent roles, priorities or statuses.

## Arpeggiator and truth in feedback

The arpeggiator is an activity *view*. It may display agent transitions that can genuinely be observed, with identity and state. If it only observes occasional snapshots, the presentation must not pretend to have a complete ordered event log or exact event timestamps.

It does not trigger task execution, represent a fictional dependency graph, or animate in time merely to look busy. The absence of data is a valid quiet state. History limits and any loss of history on restart should be understandable to users.

## Physical response

- Buttons show unpressed, hover/focus, pressed and selected states where relevant.
- Faders and knobs follow pointer input and snap back to the actual current model value if a requested change is not accepted.
- LEDs visibly respond to real updates.
- Reduced-motion users can still read every state without blinking or traveling effects.
- Sound, if introduced, is optional and disabled by default.

# Product decisions and open design questions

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

## Visual and behavioral hypotheses requiring design review

- The study viewport is 1600 × 900. Exact dimensions and responsive rules are not final.
- The proposed keyboard navigates spaces, tabs and agents; the assignment of black keys remains to be defined.
- The color palette is provisional and needs comparison against the actual Jupiter-8.
- Agent history could be bounded; the user-facing model of historical data must remain truthful.
- Functions for LFO, HPF, VCA and ENV controls must be meaningful rather than arbitrary.

## Open questions

1. What exactly should the keyboard's white and black keys select, and how are modes or banks indicated?
2. Which events make an arpeggiator genuinely useful without overstating what can be observed?
3. What belongs in the persistent Studio rail, and what is intentionally Performance-only?
4. How does the instrument remain usable on smaller displays and at high zoom?
5. Which meaningful functions should occupy the original LFO, HPF, VCA and ENV sections?
6. Should sound feedback be part of the experience at all? Not required.

## Not part of the target

- Reproducing musical sound synthesis or MIDI behavior.
- Simulated agents, statuses, event timelines or fake orchestration.
- An image background with only a few clickable hotspots.
- A design that implies official Roland affiliation.

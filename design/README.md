# Jupiter-8 design specification

This directory defines the **target experience** for Herdr Jupiter-8. It is not a changelog, an implementation plan, or a migration guide. Nothing here prescribes which files, modules, layout structure, or technical strategy an implementing agent must use.

## Scope and authority

The documents answer **what should exist, how it should look, how it should behave, and how to recognize success**. The implementer chooses **how to achieve it**, based on the codebase and Herdr capabilities available at implementation time.

Read in this order:

1. [DESIGN.md](DESIGN.md): product vision, visual language and Performance/Studio experiences.
2. [INTERACTIONS.md](INTERACTIONS.md): user-visible meaning of every family of controls and indicators.
3. [ACCEPTANCE.md](ACCEPTANCE.md): observable acceptance criteria and representative scenarios.
4. [DECISIONS.md](DECISIONS.md): settled product decisions and open design questions.
5. [High-fidelity interactive reference](reference/jupiter-8-concept.html): visual and spatial reference for both modes. Open it in a browser and compare both states. All application data in it is simulated; the file is not Herdr implementation.

The high-fidelity reference communicates surface design, spacing, proportions, material texture, physical controls and the visual treatment of agent voices. The written requirements define user-visible semantics and take precedence if a simulated element suggests unsupported behavior. Open issues must not be silently turned into invented functionality.

## North star

> Remove the JUPITER-8 name and the instrument remains recognizable. Ignore the visual metaphor and the application remains genuinely useful.

An **instrument for observing and navigating agent work**, not a decorative Roland-themed terminal.

## Required experiences

**Performance** fully exposes the synthesizer's physical design, controls, voice bank, indicators, activity and keyboard, while retaining usable terminals.

**Studio** condenses the same instrument to maximize working space. Mode changes preserve live terminals, current context and navigation.

The eight visible voices are a bank, not a limit on running agents.

Every actionable-looking control has a real action. All status and activity indicators reflect real data. Decorative graphics are allowed, but must not imitate broken or fake controls.

## Implementation freedom

The agent may reuse, modify, replace or redesign the current implementation. It may choose one layout or multiple layouts, add or remove mods, or reorganize the project as necessary. The HTML reference must **not** be embedded as a webview or copied verbatim as a technical solution: it is a design specimen, not implementation code.

Only the **resulting user experience** and [acceptance conditions](ACCEPTANCE.md) are normative. Internal layering, API choices, file structure and development sequencing belong to the implementer.

## Reference and publication

The provided photograph of the Roland Jupiter-8 is a reference, not a redistributable asset. Use original artwork and real screenshots of the finished Herdr layout for publication. This is a fan homage, not a Roland-affiliated product.

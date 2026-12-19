# GTFM_Party • Proof of concept plan

[Issue #3](https://github.com/mcbradd/GTFM_Party/issues/3) · [Game spec](product.md) · [Release and debugging](verification.md)

## Critical path

[Critical-path work only](../../AGENTS.md#critical-path-only) is mandatory. **Two-player mode and local multiplayer are excluded.** Do not allocate time to them, even in parallel. A shared view means all six players can see the same action. Sharing a device is optional and outside this milestone.

The proof requires six players to join the same match without having to share a device, take turns creating challenges with words and objects, compete simultaneously on the same course and clock, and agree on individual results and the next maker through six rounds. Verify the experience with six people. A local demonstration cannot satisfy this requirement.

Before selecting a task, identify what currently prevents the group from completing or evaluating that loop. Work only on a necessary step to remove that blocker. If none is established, investigate the core loop before scheduling changes. Apply the same rule to verification and delivery.

## Work in order

| Cut | Ship on the same public URL | What to learn from play |
| --- | --- | --- |
| 1. Cross | One fixed camera, run and jump, gravity, solid plank, free placement, flag and instant reset. Start with crude shapes. | Can someone make the first crossing without being told where to click? |
| 2. Improvise | Add a crate and change one property at a time. Add water motion, bounce, word combinations and editing in place. Try players’ own phrases beyond the examples. Use shared properties and specific exceptions from [the language research](language.md). Ship each necessary change separately. | Does someone try a second route by choice? What did they expect a word to do? |
| 3. Interfere | Six players share one camera, course and clock. Give each player independent control and finish credit. Rotate the maker and score against five rivals. | Can everyone read the race and act at once? Can the maker's invention backfire? Does the group want another round? |

Build on the six couriers and individual finishes in the shared crossing. Reuse Classic's match and seat systems where applicable. Consult the [scoring baseline and timing evidence](scoring.md) when changing movement, input, objects or the clock. Bring objects into the shared round with clear ownership and attribution. Avoid dependencies on the handoff mode's single courier, target or global win state.

Stay on the current cut while the answer is unclear. If people hesitate, fix the action they missed. If one object wins every time, change its tradeoff or the terrain. Only add an interaction if its absence blocks the proof. A second level cannot fix a dull first one.

## How to work

One implementer owns the current cut under #3, including the entry point. Use `src/games/edition/`, `src/main.ts` and the smallest necessary UI changes. Reuse working code where it shortens the path. Share only the phrase, body properties, starting scene and finish result needed by the current interaction. No prerequisite framework or migration.

Use the local dev server for immediate feedback. Make one player-visible change, commit and push it live. Give the player the link and one thing to try. Expect minutes between small adjustments. If a change starts growing, cut it back to the first visible effect. Use a short observation from play to choose the next change. Skip status paperwork.

Stop the old work queues, including W003, qualification fixtures, staffing approvals, contract reviews, commercial evaluations and sample gates. Preserve earlier work. Do not schedule parallel content or polish while the core idea is uncertain.

## What would demonstrate the concept?

Observe all six players in one shared match, competing at the same time, rotating through the maker role and understanding the score without coaching. Record which invention changed an opponent’s decisions, whether a plan backfired and what made someone want another round. Look for multiple solutions including a combined property. If a standard answer dominates, focus the next change on the maker’s ability to create a different problem.

A working solo interaction, scripted match or deployment establishes only that the mechanics run. The concept remains open until multiplayer play supplies evidence. Use that evidence to decide what belongs in a vertical slice. Keep the broader production and ten stakeholder reviews for later.

[Pre-pivot archive](https://github.com/mcbradd/GTFM_Party/blob/8cb846300122133b1f04493228a928b7b6470d6a/docs/production2/production.md) · Historical reference only.

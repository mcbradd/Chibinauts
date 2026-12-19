# GTFM_Party • Proof of concept plan

[Issue #3](https://github.com/mcbradd/GTFM_Party/issues/3) · [Game spec](product.md) · [Release and debugging](verification.md)

**Can six people enjoy competing on one screen in short minigames they take turns making?** Build toward that experience with every change. The [public word prototype](https://mcbradd.github.io/GTFM_Party/) currently uses a two-player handoff. Keep it available for trying individual interactions. The next priority is simultaneous play on the river.

## Work in order

| Cut | Ship on the same public URL | What to learn from play |
| --- | --- | --- |
| 1. Cross | One fixed camera, run and jump, gravity, solid plank, free placement, flag and instant reset. Start with crude shapes. | Can someone make the first crossing without being told where to click? |
| 2. Improvise | Add a crate and change one property at a time. Add water motion, bounce, word combinations and editing in place. Try players’ own phrases beyond the examples. Use shared properties and specific exceptions from [the language research](language.md). Ship each useful change separately. | Does someone try a second route by choice? What did they expect a word to do? |
| 3. Interfere | Six players share one camera, course and clock. Give each player independent control and finish credit. Rotate the maker and score against five rivals. | Can everyone read the race and act at once? Can the maker's invention backfire? Does the group want another round? |

Start with movement and individual finishes on the same crossing. Inspect Classic's match, seat controls, player identification and scoring before designing replacements. Bring objects into the shared round with clear ownership and attribution. In particular, the current river prototype has one courier, one pair of hands, one target and one global win state. Those are limitations to remove. Avoid further features that depend on them.

Stay on the current cut while the answer is unclear. If people hesitate, fix the action they missed. If one object wins every time, change its tradeoff or the terrain. If play feels scripted, make two existing objects interact before adding another noun. A second level cannot fix a dull first one.

## How to work

One implementer owns the current cut under #3, including the entry point. Use `src/games/edition/`, `src/main.ts` and the smallest necessary UI changes. Reuse working code where it shortens the path. Share only the phrase, body properties, starting scene and finish result needed by the current interaction. No prerequisite framework or migration.

Use the local dev server for immediate feedback. Make one player-visible change, commit and push it live. Give the player the link and one thing to try. Expect minutes between small adjustments. If a change starts growing, cut it back to the first visible effect. Use a short observation from play to choose the next change. Skip status paperwork.

Stop the old work queues, including W003, qualification fixtures, staffing approvals, contract reviews, commercial evaluations and sample gates. Preserve earlier work. Do not schedule parallel content or polish while the core idea is uncertain.

## What would demonstrate the concept?

Observe all six players on one screen, competing at the same time, rotating through the maker role and understanding the score without coaching. Record which invention changed an opponent’s decisions, whether a plan backfired and what made someone want another round. Look for multiple solutions including a combined property. If a standard answer dominates, focus the next change on the maker’s ability to create a different problem.

A working solo interaction, scripted match or deployment establishes only that the mechanics run. The concept remains open until multiplayer play supplies evidence. Use that evidence to decide what belongs in a vertical slice. Keep the broader production and ten stakeholder reviews for later.

[Pre-pivot archive](https://github.com/mcbradd/GTFM_Party/blob/8cb846300122133b1f04493228a928b7b6470d6a/docs/production2/production.md) · Historical reference only.

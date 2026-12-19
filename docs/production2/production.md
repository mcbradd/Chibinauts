# GTFM_Party • Production plan through Alpha

[Issue #3](https://github.com/mcbradd/GTFM_Party/issues/3) · [Game spec](product.md) · [Release and debugging](verification.md)

**First playable target** — put a courier, two banks, a flag and a printable plank on screen. Let a player type, place, cross and retry. Put it on [Play the Latest Build](https://mcbradd.github.io/GTFM_Party/) as soon as the loop works. Keep Classic reachable through a separate link and its existing board and tactic URLs. A successful deployment of Classic does not count as progress on the crossing.

## Work in order

| Cut | Ship on the same public URL | What to learn from play |
| --- | --- | --- |
| 1. Cross | One fixed camera, run and jump, gravity, solid plank, free placement, flag and instant reset. Start with crude shapes. | Can someone make the first crossing without being told where to click? |
| 2. Improvise | Add a crate and change one property at a time. Add water motion, bounce, word combinations and editing in place. Try players’ own phrases beyond the examples. Use shared properties and specific exceptions from [the language research](language.md). Ship each useful change separately. | Does someone try a second route by choice? What did they expect a word to do? |
| 3. Interfere | Let a second person change the starting scene. Give both players the same problem, allow invention during attempts, show the result and swap roles. | Can a player create trouble that backfires? Do the players want another round? |

Stay on the current cut while the answer is unclear. If people hesitate, fix the action they missed. If one object wins every time, change its tradeoff or the terrain. If play feels scripted, make two existing objects interact before adding another noun. A second level cannot fix a dull first one.

## How to work

One implementer owns the current cut under #3, including the entry point. Use `src/games/edition/`, `src/main.ts` and the smallest necessary UI changes. Reuse working code where it shortens the path. Share only the phrase, body properties, starting scene and finish result needed by the current interaction. No prerequisite framework or migration.

Use the local dev server for immediate feedback. Make one player-visible change, commit and push it live. Give the player the link and one thing to try. Expect minutes between small adjustments. If a change starts growing, cut it back to the first visible effect. Use a short observation from play to choose the next change. Skip status paperwork.

Stop the old work queues, including W003, qualification fixtures, staffing approvals, contract reviews, commercial evaluations and sample gates. Preserve earlier work. Do not schedule parallel content or polish while the core idea is uncertain.

## When to call it Alpha

On the public build, a newcomer can create, place, modify, cross and retry without coaching. Players have found at least two physically different solutions, including one using combined properties. Two people can take turns as maker, solve the same setup, understand the score and play again. Someone voluntarily tries another idea or asks for a rematch. Record what they did in a sentence. A pipeline cannot supply that observation.

Until then, stay on this one scene. At Alpha, review the mistakes that actually interrupted play and restore only the most useful regression checks first. Decide what to expand based on the part people wanted to repeat.

[Pre-pivot archive](https://github.com/mcbradd/GTFM_Party/blob/8cb846300122133b1f04493228a928b7b6470d6a/docs/production2/production.md) · Historical reference only.

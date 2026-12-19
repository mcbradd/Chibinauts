# Working together

Use the exact working title `GTFM_Party` everywhere. Describe scenes and modes without introducing another game title.

For every task, research working solutions before designing a new one. Check the project and relevant primary sources, then reuse or adapt proven approaches. Invent a new approach only when a concrete requirement remains unmet. Keep the research proportional to the decision and carry the findings into the work.

## Design for six players on one screen

GTFM_Party is a party game. Players take turns creating short minigames for their opponents. During play the maker and five rivals compete simultaneously on one shared screen. Word creation and movement are tools for that competition. The concept is still being tested before a vertical slice.

Before proposing or implementing any feature, explain how it works with six active players. If it depends on a private camera, exclusive control of a shared cursor, pausing everyone to type, or taking six separate attempts, redesign it or leave it out. Check what each player sees and controls, who owns a contested object, whose action earns credit, and what happens when actions coincide. Keep the objective readable, the round short and the maker's score understandable.

Use [six-player scoring](docs/production2/scoring.md) and `src/core/raceScores.ts` for simultaneous races. Capture each seat's first valid finish tick on the shared clock, including the last legal tick. Pass null for misses. Each finisher scores one per later or unfinished opponent. Ties give neither player credit against the other. The maker adds one for finishing or takes −5 for missing, even when everyone misses. Accumulate all six totals and rotate maker once per seat. Changes to terrain, words, movement, spawns, clocks, bots and input can change who scores. Keep a common start, independent credit, a nonexclusive exit and equal access to the course. Check whether the maker can actually finish and whether a seat, device or update order gets a head start.

Keep the separate two-player handoff and solo practice for isolating mechanics. Their results cannot prove six-player play. Prioritize shared play and reuse Classic systems where applicable.

Follow the [proof of concept plan](docs/production2/production.md) and [game spec](docs/production2/product.md) on #3. They supersede the old assignment lock, work queues and qualification gates. Build one playable interaction at a time. Until Alpha, only run a focused diagnostic when an error occurs.

Claim one issue per prototype. Record the intended behavior, paths you own and shared interfaces. Give each developer or agent a separate checkout. For example, in PowerShell from the main checkout

```powershell
git fetch origin
git worktree add ../party-input -b feat/input origin/main
Set-Location ../party-input
npm ci
$env:PREVIEW_PORT = "4181"
npm run dev -- --port 5181
```

Use different port pairs for concurrent work. Keep node_modules, dist and test-results local to each tree. Use `git worktree list` to see active checkouts. Never reset another contributor's files.

| Path | Responsibility |
| --- | --- |
| src/core | Pure simulation, rules and seeded randomness. No Phaser or DOM imports. |
| src/scenes | Phaser lifecycle, camera, drawing and input adapters |
| src/ui | Browser overlays, typography and responsive layout |
| src/audio | User-initiated sound and cleanup |
| src/main.ts and index.html | Shared entry points. Coordinate edits before integration. |
| tests/unit and tests/browser | Rule tests and production browser scenarios |
| public/licenses | Attribution and redistribution terms |

For a new minigame, use src/games/<slug>/ with its own scene, rules and imported assets. Keep source art under art/<slug>/ and record authorship and redistribution terms alongside it. Only publish runtime exports. Agree on event names and payload types before editing shared code. Assign one integrator for dependency updates and workflow changes.

Review the diff and push the topic branch. Maintainers can fast-forward main directly. Include new asset licenses. Confirm Pages serves the expected revision. Share the URL and the action to try.

For the README object prompt follow [object delivery](docs/AI-CONTRIBUTOR.md). A confirmed object assignment on issue #5 owns one JSON file under objects/ or adjectives/. For Classic, follow [Comment delivery](CONTRIBUTING.md#comment-delivery). The reservation on issue #5 is the issue claim. Each story owns one JSON file under boards/ or tactics/. The studio validates the submitted data, commits and publishes on the contributor's behalf.

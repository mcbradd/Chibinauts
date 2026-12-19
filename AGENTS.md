# Working together

Use the exact working title `GTFM_Party` everywhere. Describe scenes and modes without introducing another game title.

For every task, research working solutions before designing a new one. Check the project and relevant primary sources, then reuse or adapt proven approaches. Invent a new approach only when a concrete requirement remains unmet. Keep the research proportional to the decision and carry the findings into the work.

We are testing the multiplayer concept before a vertical slice. Prioritize players taking turns inventing minigame challenges for each other with words.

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

For the README prompt, follow [Comment delivery](CONTRIBUTING.md#comment-delivery). The reservation on issue #5 is the issue claim. Each story owns one JSON file under boards/ or tactics/. The studio validates the submitted data, commits and publishes on the contributor's behalf.

# GTFM Party

[Play the latest build](https://mcbradd.github.io/GTFM_Party/) · [Build history](https://github.com/mcbradd/GTFM_Party/actions/workflows/pages.yml) · [Development tools](docs/toolkit.md)

## Wordway

Type a trap. Beat your own course. Choose **Solo** for five CPU rivals or **Watch** for a six-CPU exhibition. To invite friends, choose **Host**, share the site and four-letter code, then start. Everyone else chooses **Join** and enters those letters before the host starts. One player per browser. Empty seats automatically play. Keep the host tab active. A closed host ends the game, and a departing guest yields their seat to a CPU. Start a new room for a rematch.

Play on PC or rotate a phone to landscape. The room clock continues during rotation. Each of six stops gives a different maker 35 seconds to tap two doors at least six tiles apart, then type or pick words and tap empty floor. Leave an ordinary route. Try **bouncy crate** to cross three cells or add water next to fire to put it out. Undo reverses the most recent edit. Go starts the countdown early.

Race to the gold exit within 20 seconds with arrows, WASD or the directional pad. Hold to repeat. Runners can overlap. Fire and spikes return you to the entrance. Only the maker scores. Finish and gain one per opponent left behind. Miss and lose one per opponent who finished. High score wins, including ties. Sound starts off.

### Preview scope

The ten nouns and four optional modifiers form a curated English catalogue. Rooms use [PeerJS](https://peerjs.com/client/getting-started) signaling and WebRTC. Share codes with trusted friends. A code is an invitation, not authentication. Restricted networks, sleeping browsers and service outages can prevent play. There is no account, host migration, mid-match joining or persistent score store. No physical-phone or cross-network qualification is implied.

[Product spec](docs/product.md) · [Production plan](docs/production.md) · [Interface contract](docs/contract.md) · [Review decisions](docs/moderation.md) · [All review records](docs/reviews) · [Entity research](docs/words.md) · [Party design research](docs/feel.md)

## Run locally

Install Node 24 and Git. From a fresh checkout run

```sh
npm ci
npx playwright install chromium --only-shell
npm run dev
```

Open the URL printed by Vite including `/GTFM_Party/`. The dev server reloads on edits. On a clean Linux machine use `npx playwright install --with-deps chromium --only-shell` for system libraries.

| Command | Result |
| --- | --- |
| `npm run unit` | Fast deterministic tests without a browser |
| `npm run format` | Apply Biome formatting and safe fixes |
| `npm test` | Check style and types, run unit tests, build and test the production site in desktop and phone Chromium |
| `npm run preview` | Serve the last local dist directory |

Run node scripts/fixture.mjs for the compact drawing probe. With preview running, node scripts/rooms.mjs exercises seven isolated browser contexts with the external signaling service. Set LIVE_URL to repeat against the published URL. Browser circuit and room tests accelerate the simulation interval only. Network timeouts use wall time.

## Ship a prototype

Read [AGENTS.md](AGENTS.md) for parallel work. Open a PR to run the test job. Merge a green PR into main to publish. Pushes to main also trigger delivery. In-flight main releases finish in sequence and superseded pending builds can be skipped.

[Arcade](.github/workflows/pages.yml) uploads the tested dist directory. Only the deployment job gets Pages write access. The verify job retrieves the exact artifact and runs `npm run live` against [public metadata](https://mcbradd.github.io/GTFM_Party/build.json) and the rendered site. A local rebuild has a different timestamp. To repeat verification locally, download the run's github-pages artifact and extract artifact.tar into dist first.

Change the release version with `npm version patch --no-git-tag-version` and commit both package files. Each build already receives a unique time and source revision. To roll back, revert the offending change through a PR and confirm the new live revision.

The repository is public. Only commit assets cleared for public distribution. Bundled third-party terms are in [public/licenses](public/licenses).

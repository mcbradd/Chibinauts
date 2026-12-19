# GTFM Party

[Play the latest build](https://mcbradd.github.io/GTFM_Party/) · [Build history](https://github.com/mcbradd/GTFM_Party/actions/workflows/pages.yml) · [Development tools](docs/toolkit.md)

The current prototype is a title scene. Turn on sound for a synthesized loop. The footer identifies the package version, Git revision and UTC build time.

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

## Ship a prototype

Read [AGENTS.md](AGENTS.md) for parallel work. Open a PR to run the test job. Merge a green PR into main to publish. Pushes to main also trigger delivery. In-flight main releases finish in sequence and superseded pending builds can be skipped.

[Arcade](.github/workflows/pages.yml) uploads the tested dist directory. Only the deployment job gets Pages write access. The verify job retrieves the exact artifact and runs `npm run live` against [public metadata](https://mcbradd.github.io/GTFM_Party/build.json) and the rendered site. A local rebuild has a different timestamp. To repeat verification locally, download the run's github-pages artifact and extract artifact.tar into dist first.

Change the release version with `npm version patch --no-git-tag-version` and commit both package files. Each build already receives a unique time and source revision. To roll back, revert the offending change through a PR and confirm the new live revision.

The repository is public. Only commit assets cleared for public distribution. Bundled third-party terms are in [public/licenses](public/licenses).

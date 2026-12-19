# Prototype toolkit

## Included in the checkout

- [Phaser 4](https://phaser.io/download/stable) owns scenes and rendering. Start with src/scenes/title.ts. Keep rules independent so they run under Node. This scene uses Canvas and a low internal resolution for sharp pixels.
- [Vite](https://vite.dev/guide/static-deploy.html) serves fast edits and builds for the repository subpath. Import assets from source or use import.meta.env.BASE_URL when constructing public URLs.
- Strict TypeScript and Biome share one configuration per tool. The lockfile keeps installs reproducible.
- [Playwright](https://playwright.dev/docs/ci) exercises the production bundle with two viewport profiles. For canvas interactions, expose observable game state or test a deterministic input sequence. Inspect a retained failure trace with npx playwright show-trace followed by the trace.zip path.
- [Pages actions](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) publish the tested artifact. Keep credentials out of the client bundle.

## Optional MCP servers

Choose one for the task. These are recommendations and require separate client configuration. Use an isolated browser profile with no personal sessions. Keep tokens in the client credential store.

| Server | When it helps | First task |
| --- | --- | --- |
| [GitHub MCP](https://github.com/github/github-mcp-server) | Coordinating issues, PRs and failed runs | Start read-only and summarize open work by affected folder. Use the existing GitHub integration if it covers the task. |
| [Playwright MCP](https://github.com/microsoft/playwright-mcp) | Exploring interaction paths manually with an agent | Check keyboard focus, resize and toggle sound. Move repeatable checks into tests/browser. |
| [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp) | Investigating stalls or slow loading | Capture a trace while switching scenes and compare frame times before and after a change. |

## Content production

Use [Tiled](https://www.mapeditor.org/) for grid-based levels once hand-coded layouts become tedious. Test a small JSON map and one tileset before adopting a pipeline. For quick temporary sprites browse [Kenney assets](https://kenney.nl/assets) and retain each pack's license. Keep sprite dimensions, pivots and collision bounds documented next to the exported art.

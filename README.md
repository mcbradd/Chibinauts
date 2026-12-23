# Chibinauts

[Play in your browser](https://mcbradd.github.io/Chibinauts/) · [Live revision](https://mcbradd.github.io/Chibinauts/build.json) · [Releases](https://github.com/mcbradd/Chibinauts/actions/workflows/pages.yml)

Chibinauts extends [GTFM_Party](https://mcbradd.github.io/GTFM_Party/) with a visual style drawn from the original astronaut studies. Look for oversized faces, compact pale suits, dark gloves and six distinct silhouettes.

Choose **Host a match** to race five friends. Send them the six-letter code. Choose **Solo** to race five CPUs or **Demo** to watch. A shared clock starts when six racers set off. The first finish sets the time left for everyone else. Ties share a place. The [US$30 Double-A Steam target](https://github.com/mcbradd/GTFM_Party/blob/main/docs/studio/spec.md) includes a rotating maker challenge in development. The current browser prototype is free.

Use **Settings** to choose a crew, adjust sound and captions or change the menu display. Both sites use the same game source and share browser storage when opened under the same origin. New visitors here start with Chibinauts. An existing saved preference takes priority. In **Dev panel**, select a map seed or set item sharing before hosting.

Open **Explore** for the original Fieldbook challenges, Guide, Index, Community and Studio. Select **Try a log** in Guide. Save or rewind a test course in Studio. In **Studio library**, export a file, review changes and keep both versions of a scene when space permits. [Play guide](https://github.com/mcbradd/GTFM_Party/blob/main/docs/play.md)

The browser host runs the simulation. PeerJS provides public signaling for direct WebRTC connections. Private networks that block peer traffic may prevent joining. Treat a room code as an invitation for anyone who knows it. A disconnected guest can rejoin their seat from the same tab during the 15-second reservation while the host retains the match replay.

## Development

Use Node 24 and run `npm ci` followed by `npm run dev`. Open the printed URL under `/Chibinauts/`. For a production check run `npm run build`, `npx playwright install chromium --only-shell` and `node scripts/chibinauts-check.mjs`. Set `WATCH=1` to also check a real six-seat room, a voted Atlas route, and early and late read-only Watch clients.

[GTFM_Party main](https://github.com/mcbradd/GTFM_Party/tree/main) owns the game, art, library, tests and tools. Submit changes there. This repository keeps the original site address, history and [verified publishing process](.github/release/README.md). The live sites admit friends to the same room when their shared revisions agree. During an update, use [one site for all six players](https://mcbradd.github.io/GTFM_Party/).

# Chibinauts

[Play in your browser](https://mcbradd.github.io/Chibinauts/) · [Live revision](https://mcbradd.github.io/Chibinauts/build.json) · [Releases](https://github.com/mcbradd/Chibinauts/actions/workflows/pages.yml)

Chibinauts extends [GTFM_Party](https://mcbradd.github.io/GTFM_Party/) with a visual style drawn from the original astronaut studies. Look for oversized faces, compact pale suits, dark gloves and six distinct silhouettes.

In each contest one of six players builds the course from words. Everyone races together, including the maker. Each finisher earns one point for every later arrival or miss. Same-tick arrivals tie. A maker who finishes earns one extra point. A maker who misses scores −5.

Select **Try a log** to compare a log and cork in the opening illustration. Choose **Demo** to watch six CPU racers, **Solo** to race with five CPUs or **Host** to share a six-letter match code. Friends use **Join** to take a seat or **Watch** to follow the course and standings without taking a seat. Vote for an Atlas route to choose the shared course seed and suggest starting items for the maker to place. Each player races on their own device.

Open **Fieldbook** to take on a published challenge or use it as a starting scene in **Studio**. Studio uses the shared course editor to place words, set objectives, undo, save, rewind and export scenes. Existing compact Studio scenes can be exported as originally saved or remapped to a shared course with supported words.

The browser host runs the simulation. PeerJS provides public signaling for direct WebRTC connections. Private networks that block peer traffic may prevent joining. Treat a room code as an invitation for anyone who knows it. A disconnected guest can rejoin their seat from the same tab during the 15-second reservation while the host retains the match replay.

## Development

Use Node 24 and run `npm ci` followed by `npm run dev`. Open the printed URL under `/Chibinauts/`. For a production check run `npm run build`, `npx playwright install chromium --only-shell` and `node scripts/chibinauts-check.mjs`. Set `WATCH=1` to also check a real six-seat room, a voted Atlas route, and early and late read-only Watch clients.

The Chibinauts adapter provides the landing page, route descriptions and challenge library. The course generator, race, editor, room and save format come from [GTFM_Party main](https://github.com/mcbradd/GTFM_Party/tree/main). [Release and recovery](.github/release/README.md) describes how each shared update reaches this site.

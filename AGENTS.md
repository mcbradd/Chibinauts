# Chibinauts

The [six-player maker loop](https://github.com/mcbradd/GTFM_Party/issues/3) is the shared foundation. Chibinauts is the visual extension of GTFM_Party. These are the only approved names. Courier is a possible future mode only. Never promote a role, theme or mode to a title or edition.

Follow the [art direction](src/chibinauts/art/README.md) for all six racers. Keep the original reference archive private. Only publish original work and runtime assets with recorded distribution terms.

- Work unattended. All runtime code, art, tools and game checks belong to [GTFM_Party](https://github.com/mcbradd/GTFM_Party/blob/main/AGENTS.md). Follow the [release target and story gates](https://github.com/mcbradd/GTFM_Party/tree/main/docs/studio) there. This site is a compatibility publisher. Never edit a synced path here.
- Develop the room, course generator, level editor, replay format and game rules in GTFM_Party. Bind player actions to their assigned wire and keep Watch read-only. The Chibinauts release integrator owns `vite.config.ts`, `.github/`, the root documentation and deployment.
- Use shared simulation modules directly. Keep simultaneous credit, the common clock, independent finish ticks, tie handling and maker rotation from `src/core/raceScores.ts`. Keep all six couriers on one field.
- Use separate clean checkouts. Review the [release guide](.github/release/README.md) before committing changes outside the product paths or publishing. Never push this branch to the upstream repository. Verify the live site and both revision identifiers after publication.

# Chibinauts

The [six-player maker loop](https://github.com/mcbradd/GTFM_Party/issues/3) is the shared foundation. Chibinauts is the visual extension of GTFM_Party. These are the only approved names. Courier is a possible future mode only. Never promote a role, theme or mode to a title or edition.

Follow the [art direction](src/chibinauts/art/README.md) for all six racers. Keep the original reference archive private. Only publish original work and runtime assets with recorded distribution terms.

- The product adapter under `src/chibinauts/product/` owns the Chibinauts landing page, route choices, challenge library, and original scene migration. Coordinate shared interfaces in upstream `src/games/edition/product.ts`.
- Develop the room, course generator, level editor, replay format and game rules in GTFM_Party. Bind player actions to their assigned wire and keep Watch read-only. The Chibinauts release integrator owns `vite.config.ts`, `.github/`, the root documentation and deployment.
- Use shared simulation modules directly. Keep simultaneous credit, the common clock, independent finish ticks, tie handling and maker rotation from `src/core/raceScores.ts`. Keep all six couriers on one field.
- Use separate clean checkouts. Review the [release guide](.github/release/README.md) before committing changes outside the product paths or publishing. Never push this branch to the upstream repository. Verify the live site and both revision identifiers after publication.

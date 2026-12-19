# GTFM_Party • Pre-Alpha game spec

[Issue #3](https://github.com/mcbradd/GTFM_Party/issues/3) · [Build order](production.md)

**Can I invent a way across, see why it worked, then surprise a friend with a different solution?** Start with one original side-view scene. Aim for the word-driven experimentation of Super Scribblenauts. The fun comes from trying an idea the designer never wrote a special case for.

## One crossing

A courier stands on a riverbank with a visible delivery flag on the far ledge. The gap defeats an ordinary jump. The water carries loose objects downstream. Falling in returns the courier to the bank quickly. Keep the whole problem in view.

* Open in play. Show the goal, the word field and the controls. No lobby, tutorial, turn clock or setup on the first attempt.
* Walk with A/D or arrows and jump with Space. Type a phrase, press Enter and click to place its preview anywhere it fits. While typing, letters and Space edit the phrase. Escape cancels. Use continuous coordinates for movement, aiming and collisions. No tiles, snapping, lanes or placement sockets.
* A printed thing has shape, weight and contacts. Drop it, stand on it, push it or combine it with something already there. Let the player pick an existing object and change its properties in place. Keep the results of previous experiments until the player removes an object or resets.
* Show which word failed and keep the draft editable. Never silently turn an unknown noun into a box. Offer a few examples without prescribing a solution.
* Reaching the flag on foot or riding something counts. Celebrate with a simple visible response. One action restores the scene for a different attempt. Do not force a menu or a fresh game.

## Proof of concept for free typing

Players should feel they can type anything. Start with their own words, including synonyms, compound nouns and stacked adjectives. Use [the existing language research](language.md) and [5th Cell's production account](https://media.gdcvault.com/GD_Mag_Archives/GDM_November_2009.pdf#page=28). Inherit physical traits from a category, refine individual objects and let shared rules respond to those traits. A magnet should attract metal whether it came from the noun or an edit. Keep misses editable and suggest real words. Judge the result by whether a player recognizes their idea and can use it as expected.

## What words should do

Start with **plank**, **crate** and **spring**. Use rough shapes with different proportions and physical behavior. Change length with **long**, buoyancy with **floating**, restitution with **bouncy** and mass with **heavy**. Apply properties to compatible bodies, including things in the scene. Allow several adjectives in one phrase. Make shape, motion and contact explain each effect.

A long plank can span the banks if it actually rests on both. A floating crate can carry a courier until the current sweeps it away. A bouncy crate can launch a jumper. A long floating plank might catch a drifting crate and form a raft. These are examples of physical consequences. The flag only checks arrival. Never check a phrase or a recipe to award success.

When the basic crossing works, add one living interaction if it makes the same scene more interesting. For example, a bird carrying light objects might drop its cargo when the player makes it heavy. Let that same rule help or hinder either player.

## Party proof

On one keyboard, the maker gets a short timed turn to change the crossing. Freeze that starting arrangement. The maker and a rival each get a fresh copy and can write while solving. A maker who crosses earns one point per rival who fails. A maker who fails loses one per rival who crosses. Equal outcomes score zero. Swap roles and offer an immediate rematch. This is the smallest experiment with the intended six-seat scoring rule.

## Scope

Use placeholder art, one camera, one scene, desktop controls and local turns. Defer the atlas, extra worlds, large dictionary, six simultaneous seats, bots, network play, device parity, progression, polished art and audio. Revisit the broader party game after Alpha. [Classic](../../README.md) remains available for existing courses and tactics.

[Pre-pivot archive](https://github.com/mcbradd/GTFM_Party/blob/8cb846300122133b1f04493228a928b7b6470d6a/docs/production2/product.md) · Historical reference only.

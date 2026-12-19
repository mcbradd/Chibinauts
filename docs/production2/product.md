# GTFM_Party • Proof of concept game spec

[Issue #3](https://github.com/mcbradd/GTFM_Party/issues/3) · [Build order](production.md)

**Can friends take turns inventing minigame challenges with words that are fun to play against each other?** GTFM_Party combines the social competition of a party board game with freeform noun and adjective play. The river is the first experiment. The core concept remains unproven. A vertical slice comes later.

## One crossing

A courier stands on a riverbank with a visible delivery flag on the far ledge. The maker can move the start above either bank and put the goal up high or across the river. Both attempts use the same start, respawn and finish. The maker can place a gold parcel above ground or attach it to a creation. An attached parcel follows the carrier and stays at its last marker position if the carrier disappears. On those routes the courier must touch it before finishing. A splash keeps the pickup, while a reset or handoff restores the parcel. The gap defeats an ordinary jump. The water carries loose objects downstream. Falling in returns the courier to the bank quickly. Keep the whole problem in view.

* Open directly on Player 1 building for Player 2. Show the objective and word field. Start the clock on the first placement. Keep solo practice a single action away.
* Walk with A/D or Left/Right. Up or W steps onto low ledges or jumps. Space also jumps. Jump through thin platforms from below and land on top. Down or S steps off a ledge or drops through the current support when there is room underneath. Type a phrase, press Enter and click to place its preview anywhere it fits. While typing, letters and Space edit the phrase. Escape cancels. Use continuous coordinates for movement, aiming and collisions. No tiles, snapping, lanes or placement sockets.
* A printed thing has shape, weight and contacts. Drop it, stand on it, push it or combine it with something already there. Let the player pick an existing object and change its properties in place. Keep the results of previous experiments until the player removes an object or resets.
* Show which word failed and keep the draft editable. Never silently turn an unknown noun into a box. Offer a few examples without prescribing a solution.
* Reaching the flag on foot or riding something counts. Celebrate with a simple visible response. In solo, one action restores the scene. In a match, pass control to the next player.

## Interacting with objects

* Each resolved phrase defines handling, activation and platform behavior independently. A fixed bell can ring. A loose bell can also be carried. Weight, size and anchoring affect what the courier can lift. A flat board can support a landing from above while letting the courier jump through it from below. Other objects still collide with it.
* Move your own creations by dragging or selecting Move and choosing a destination. During attempts the maker's objects remain protected from remote editing. Approach them to interact under the same rules as your own objects.
* **Pick up / Drop** (F) attaches or releases a nearby portable object. **Activate / Turn off** (E) controls a nearby or held device. Try a `triggered bell` for a silent start, or a `fixed triggered fan` for a stationary device. Switching on a wired device still requires power. When several objects are in reach, click the object name or press R to cycle through them. Shift+R goes back. The left stick click cycles on a controller. Drop always releases the held object. Pressing a letter while writing edits the phrase instead.
* [Nintendo's controls guide](https://www.nintendo.com/eu/media/downloads/games_8/quick_start_guide/QuickStartGuide_3DS_ScribblenautsUnlimited_EN.pdf) separates movement from nearby interaction. [Rapier collision groups](https://rapier.rs/docs/user_guides/javascript/collider_collision_groups/) allow a platform to exclude the courier without changing contacts with other objects.

## Proof of concept for free typing

Players should feel they can type anything. Start with their own words, including synonyms, compound nouns and stacked adjectives. Use [the existing language research](language.md) and [5th Cell's production account](https://media.gdcvault.com/GD_Mag_Archives/GDM_November_2009.pdf#page=28). Inherit physical traits from a category, refine individual objects and let shared rules respond to those traits. A magnet should attract metal whether it came from the noun or an edit. Keep misses editable and suggest real words. Judge the result by whether a player recognizes their idea and can use it as expected.

## What words should do

Start with **plank**, **crate** and **spring**. Use rough shapes with different proportions and physical behavior. Change length with **long**, buoyancy with **floating**, restitution with **bouncy** and mass with **heavy**. Apply properties to compatible bodies, including things in the scene. Allow several adjectives in one phrase. Make shape, motion and contact explain each effect.

A long plank can span the banks if it actually rests on both. A floating crate can carry a courier until the current sweeps it away. A bouncy crate can launch a jumper. A long floating plank might catch a drifting crate and form a raft. These are examples of physical consequences. The flag only checks arrival. Never check a phrase or a recipe to award success.

When the basic crossing works, add one living interaction if it makes the same scene more interesting. For example, a bird carrying light objects might drop its cargo when the player makes it heavy. Let that same rule help or hinder either player.

## Party proof

On one keyboard, each player gets one 35-second turn as maker. Freeze the setup, including moving objects. The maker and rival each get a fresh copy and 20 seconds to reach the flag. Each can write and edit their own creations. Keep the maker’s original objects in play for both attempts. Let physical interactions change them. A maker who crosses earns one point per rival who fails. A maker who fails loses one per rival who crosses. Equal outcomes score zero. Swap roles after the first challenge. After the second, show both totals, name the winner or call a draw, and offer a rematch with the starting order reversed. This is the smallest experiment with the intended six-seat scoring rule.

## Scope

Use placeholder art, one camera, one scene, desktop controls and local turns. Defer the atlas, extra worlds, large dictionary, six simultaneous seats, bots, network play, device parity, progression, polished art and audio. Once play establishes the concept, plan the vertical slice around the broader party game, including branching board choices, multiple challenges and six active seats. [Classic](../../README.md) remains available for existing courses and tactics.

[Pre-pivot archive](https://github.com/mcbradd/GTFM_Party/blob/8cb846300122133b1f04493228a928b7b6470d6a/docs/production2/product.md) · Historical reference only.

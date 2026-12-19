# GTFM_Party • Proof of concept game spec

[Issue #3](https://github.com/mcbradd/GTFM_Party/issues/3) · [Build order](production.md)

**Six players share one screen. They take turns designing the minigames they all compete in.** A maker uses nouns, adjectives and placement to set a short challenge. The maker and five opponents then play at the same time. The fun comes from surprising other people, improvising under pressure and sometimes losing to your own invention.

Mario Party is the reference for party structure and short competitive minigames. Scribblenauts is a reference for creating and interacting with objects and moving through the scene. Every mechanic must serve the six-player round. The proof of concept remains open.

## Shared-screen requirements

* Keep six identifiable players, the objective and the clock in one view. Players can tell who is carrying an object, which device they are targeting and who has finished.
* During the build turn the maker can use the shared editor. During play each seat controls its own movement, targeting and actions. A word entry, selection, failure or retry by one player must leave the other five in control.
* Decide how contested items work before adding a rule. A single bell can be passed between players. A personal delivery needs an attainable opportunity for every seat. An exclusive prize needs a clear winner and round ending. Never give all six credit simply because one player changed a shared object.
* Keep objective progress and results per player. Preserve the round state for the remaining players when someone finishes. A shared clock ends the round. Resolve simultaneous actions consistently and explain the result on screen.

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

## Party round and scoring

Each player gets a 35-second turn as maker. Lock the starting layout and start one 20-second minigame for all six players. Only the maker's total changes. Compare the maker with each of the five rivals. A win against a rival earns one point, a loss costs one and matching outcomes contribute zero. If three rivals succeed and two fail, the maker earns +2 for succeeding or loses 3 for failing. Rotate the maker after each minigame. After everyone has built once, highest total wins and tied leaders share the win.

## Current prototype and next work

The word-based river prototype currently runs two separate attempts on one keyboard. Use that mode to isolate a mechanic. It leaves simultaneous input, shared physics, player identification, contested interactions and individual finish credit unproven. [Classic](../../README.md) already runs six competitors on a grid. Reuse its match behavior where it fits. Neither mode by itself demonstrates the combined concept.

The next priority is one playable shared-screen river challenge with six participants. Keep one camera and placeholder art. Defer extra worlds, progression and polish until the competition works and real players want another round.

[Pre-pivot archive](https://github.com/mcbradd/GTFM_Party/blob/8cb846300122133b1f04493228a928b7b6470d6a/docs/production2/product.md) · Historical reference only.

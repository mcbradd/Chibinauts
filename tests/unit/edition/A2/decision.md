# A2 · Edition contracts · issue 3

Integrator AH, W002 F01, parent and rollback `59578616d4c766eb4dcf5075067140a528655fc7`.
A1.4 and the 47 independent contributions are upstream. This order owns only its
A2 unit, browser and case files and Edition contracts and registry. Logic and
Cross judge independently. No game route, live or device qualification is implied.

## Handoff

Consumers import `src/games/edition/contracts/index.ts`. Validate an untrusted
record with `validatePacket`, write it with `encodePacket`, and use
`decodePacket` on received bytes. Await each call. A bad record throws a
specific refusal with a stable `code`. A consumer gets a detached value.
A successful round trip must preserve the actual fields, units and identities.
A transfer across versions calls `migratePacket(value, destination, context)`.
Validate even on identity. No previous Edition wire revision exists. Refuse
unknown revisions, Classic and cross-family conversions. A current save also
needs a matching expected epoch and content digest at restoration.

Each family has a v1 discriminant. JSON is compact UTF-8 with scalar text,
ASCII field names in ascending byte order, no BOM, separators, padding or
trailing LF beyond the JSON grammar. Arrays preserve order. Integers only,
shortest decimal spelling, no negative zero. JSON escape spelling follows
ECMAScript JSON.stringify. Reject duplicate, inherited, hidden, unknown and
missing fields, malformed UTF-8 and lone surrogates. Never coerce values.
Packet cap 1 MiB, nesting 32, string values at most 4096 UTF-8 bytes.
SHA-256 is lowercase hex. Numeric digest draws take the high word first.
These interchange records describe contract evidence. They do not allocate
one JSON packet per frame or replace the room and archive byte budgets.

Unsigned identifiers and counters are u32 unless narrowed. References are
positive, zero reserved for explicitly absent data. Seats are 1–6 and masks
are six-bit. Use 60 Hz ticks, positive exclusive phase ends, mm for labelled
geometry, grams for mass and signed i32 quantities. Command coordinates use
signed i32 1/1024 m and angles use u16 turns of 1/65536. Physical recipe
operations take signed i32 values. A key holds at most four distinct operations.
Signal end is exclusive. C5 uses integer thirds of a millisecond and retains
the tick origin. Arithmetic must fit before narrowing. Reject overflow.

The manifest in `scripts/edition/cases/A2/` binds exact portable records,
their owners, versioned dependencies and a paired reading per upstream example.
Use trusted manifest SHA-256 out of band. A modified sample and its new local
digest do not establish authorization. The original examples are private to
their synthetic namespaces. An observation identifies the source owner and
input, the paired consumer and expected reading. A consumer needs no producer
module. Keep source IDs inside their namespace. Never issue game IDs from
fixture order. `verifyManifest` verifies the raw bytes and contract joins.
`affectedPackets` compares accepted versions and propagates invalidation to
all dependents. Any semantic, byte or shape change needs an explicit new
revision, migration or refusal and fresh reverse-dependent replay.

## Decisions and falsifiers

1. **C1 release and registry.** Bind versions, content, Git, time, build and
   receipt separately. Rehash pages and their ordered file manifest. Changing
   time must leave content unchanged. Preserve rights, the immutable initial
   Press grant and its original sample. Require fresh independent proof for a
   changed comparison at the same slug. Register stable keys before lookup.
   Reject reused and retired IDs, unassigned overflow and source positions
   masquerading as IDs. Sense, operation and reversible lane IDs use u16,
   form and part u32. Direction is separate. Keep a 2048-slot block per package
   and explicit additional assignments. Seed draws use the Integrator v1
   tuple and independent domain indices. Preview cannot advance gameplay.
2. **C2 recipe and cues.** A resolved value carries shape, effects, needs,
   actions, presentation and price without owner or mutable stock. Rules,
   Workshop, Index and presentation must observe every effect in order.
   Retain signal, emitter, receiver, role and onset information. Only incidental
   same-pair chatter may be shed. Challenge six sources, 5/6/7 tick gaps,
   mute, a missing bounce, reversed attribution and dropped causes.
3. **C3 Atlas.** Bind lane ID and direction to actual sites. Check passage
   strictly inside the path, endpoint service, lift traffic, charges and
   identical endpoints with different histories. Six seats see the same
   changed departure. Check toll, seal priority, consumption of a previous
   override, measured receiver, losing claim and the pending successor.
   Bind the physical opening and gauge. A final contest promises no next trip.
4. **C4 simulation witness.** Bind command to generation and revision, ordered
   receipt to original request and intent, score to demonstrated parents.
   Suppress unsupported force. Reconstruct support from one sampled transform
   through acquisition, release and missed frames. Distinguish retained input,
   proved vacancy and interruption. Check Bell B5 against all 24 shared cases,
   including tied pitches, echo delivery, simultaneous wake and 14/15/16.
   Check all 40 signed signal rows and static, cancellation and area evidence.
5. **C5 time and restoration.** Never equate grant and notice. Close original
   ingress before shifting execution. In the common Rooms and Wire example
   local tick 1 is Run tick 2220 and ends at 50. The Session example uses
   zero-based phase ticks. Check sealing, cursor, same-room partial Lock versus
   replay from the last common milestone, verified pages, original seat and
   accepted controls. Exercise interruption before and after Journey, exact
   cutoff, elapsed watchdog, one debit and no duplicated cues or reservation.
6. **C6 decision.** Preserve who acts, price, action, clock, fallback, focus
   and recovery without optional prose. Reject stale or whole invalid offers.
   Travel only produces a new quote with the same trip and price. A separate
   fresh Lock is necessary. A pending receipt survives a device switch once.
   Distinguish free movement and its actual mark from discretionary Hold.
   Guard the switching gesture, retain navigation, and check readiness,
   presentation, arming, acknowledgment and execution independently. Fence
   composition callbacks and held controls after release, pause and re-entry.
   Scribe supplies order evidence only. Room clocks establish timing.

## Done

Commit the decision, reference bytes, observations, positive and hostile tests
before any contract implementation. Run the independent controls alone with
and without the planted adverse observation. Each packet and the dependency
join must expose a specific wrong result. An import, setup or shape failure
earns no red. Preserve raw logs at the signed revision. After authorization,
measure C1 first. Exercise every interface with working controls, nearby legal
changes, failed reads and restoration. Test the public bundle under the
production subpath on desktop and phone. The browser harness injects an
isolated in-memory build of the public contract into the preview origin.
Classic stays unchanged and cannot load this harness from a query.
Require the full suite, roster, scope, provenance and byte checks, topic push,
independent replay, exact integrated cut and separate public verification.
No handshake with a later consumer, playability, physical timing, visual
judgment, live grant, entitlement or publication is established by this fixture.

## F01.r1 · corrected evidence revision 2

Retain the rejected 8010d99 on 001. The accepted parent 5957861 is the
rollback. Use 002 for this prefreeze repair. The signed producer family
names and all 47 source records stay at v1. Every canonical witness now
requires `evidence: 2` and manifest revision 2. Refuse evidence 1, an absent
evidence tag and unknown family versions before interpreting a record.
Rerun all dependents. A conversion that guesses missing facts is unsafe.

1. **C1.** Per technology 44, `retireId` and `checkRegistry` withdraw the
   aliases of a retired sense in the same transaction. Retain each name and
   original sense in `withdrawn`. A live name cannot disappear, move or
   resolve to a tombstone. Prevent later reuse of a withdrawn name.
2. **C2.** Correct the erroneous legal neighbor in the original test.
   A2.C2.Lexicographer expected.projections rows 0–4 require 1,200 mm
   with wide and 800 mm after omitting wide. Keep the stale 1,200 mm
   as an explicit refusal. Compare x = 500 mm across rules, Workshop,
   Index and presentation. The profile records base width, magnetic reach,
   wake radius and supported load in mm, mm, mm and g. Add the matching
   operation contributions once, in key order. Compare the four quantities,
   part and cue lists and actual support at the probe against each reading.
   Charge one stamp (technology 134). Preserve time order within a channel,
   including taught pulses. Matter's mapped IDs use signal, not contact ID.
   Require its signal 106 and all six simultaneous strikes. Retain the full
   contact tail and the independently witnessed cutoff. Sound ends at the
   earlier of driver loss and tail end (direction 693–697).
3. **C3.** A2.C3.Atlas expected.ledger.effects identifies causes as well as
   seats. Check the traversed paid leg, previous family, cargo, winning pan,
   losing priority seat and finish mask. Compare the same traversal after
   reversing storage direction. Rehash both six and seven edits. Only six
   fit the Make stack (technology 132).
4. **C4.** Refuse a Run transfer in Lobby or Orders, a correction on a
   different slot or contest and a regressing generation or revision
   (technology 47–50, 134). Deduplicate physical Bell contact independently
   of signal delivery. A support tuple identifies contest, slot and
   generation. The independent A2.C4.Safety projection uses W = 100,
   display = 110, allowance = 12, D = 160, steering = 161 and F = 172.
   Use W + 60 ≤ D and display + 30 + allowance ≤ D independently.
   Check binding, controller, input and coverage at display and closure.
   Check every pulse and require tick ≤ ingress < tick + 13.
   See production 227–231. Keep the choice recorded on a deliberate miss.
5. **C5.** One unresolved Run stamp per seat, one debit per stamp, one
   price unit (technology 134). A paid route never repeats a site. No
   Workshop arrival while stationary (technology 104–107). Keep the
   independently verified page root. In addition, the current authority
   supplies `saveDigest` in the migration context alongside epoch and
   content. Compare SHA-256 of the entire canonical record before restoring
   host, bindings, controls, branch, Fares or checkpoint. Validation alone
   confers no restoration authority.
6. **C6.** Compare private proposals and published timeout with actual
   directed legs, destination, district, mark, service, cost and permitted
   automatic effects. Use the bounded Hanging Line slice B.s–M.s–M.w
   (board 161–175 and A2.C6.Layout). Validate the survey's `atlasDigest`.
   The authority calls `verifyDecision(record, trustedAtlasDigest)` with an
   independent digest. A mirrored replacement cannot authorize itself.
   A2.C5.Safety and production 243–244 require O = U + 30,
   S − O ≥ 30 + uncertainty and S ≤ 90. The last fresh press can be at S.

Before implementation retain the rejected reader's raw results against
equivalent prior-shaped attacks, legal neighbors and restored inputs.
Exercise new evidence with separate planted adverse readings. Version or
import errors alone earn no disproof. Compare the accepted synthetic
sources even after recomputing local fixture checksums. Retain the original
controls, full suite, browser scope and independent review gates above.

## Revision 3 review and acceptance

For F01.r2 retain both rejected readers, including `1ac9fb5` on branch 002.
Advance the manifest and each of the eleven evidence records to revision 3.
The 47 independent producers retain their v1 tags and exact original bytes.
Refuse missing, prior and future evidence at the packet, migration and
inventory boundaries. Reopen all six families on revision change. Recheck
trusted manifest, survey and save digests independently.

### Correspondence checklist

Check all 47 individual source paths, bytes, input digests, projections,
owners, refusal counts and consumers. On top of those readings check the
following shared observations, even if a replacement inventory rehashes
every affected witness. Compare only the indicated shared facts. Separate
exercises retain their own rosters, clocks, identities and local details.

- **C1** carries PressEditor's original reservation, slug, kind, replacement,
  rechecked proof and eligibility. Integrator's deterministic draws and
  Librarian's reservation history are independent registry exercises.
  Opening and save use the current release content.
- **C2** carries Lexicographer's base physical facts, ordered operations,
  omit-one readings, signals, attacks, visible and muted marks. Director
  and Spark agree on their audible sequence. ArtTools, Matter, Session,
  Mix and Layout retain independent bench, material, attribution, repeat
  and public-credit readings.
- **C3** joins Habitat's trip, arrival and verdict to Atlas's ledger,
  including Hold origins, Fares, legs, offers, prior effects and receipts.
  Receiver's scoring check remains independent. Survey and Cartographer
  supply branch and floor examples with their own routes.
- **C4** carries Session's bound command, receipt and retry, causal event,
  parent identities, signals, sound and visible marks, deck attachment
  roles and recovery. The **command** motion case uses the same header,
  with its own intent. **snapshot** carries Mechanic's frame and ledger.
  Its warning uses the corresponding incident, separate from Safety's
  lead and closure exercise. **bell** is one of the shared Matter, Mission
  and Dispatch-B trials. Compare all 24 input and result pairs. Spark and
  Director share 40 effects and the direction source pack. Mix, Layout,
  Rooms, Wire and Animator supply separate audio, support, recovery,
  timing and pose readings.
- **C5** compares Rooms and Wire timing, custody, identity, disposition
  and debits by request and seat. Request order can vary. **lock** uses
  Decisions' paid route, price and vote and C6 Decisions' preview.
  **save** uses Session's registration, branch, controller allocation
  and partial restart, with its own epoch and balance. Vault, Safety,
  Animator, Spark and Conductor supply separate journey, emergency,
  motion, archive and restoration exercises.
- **C6** carries Layout's required view, quote, travel-only alternative,
  forecast, timeout and request through settlement. Optional prose is
  local. Decisions, Hands, Session, Rooms, Vault, Conductor, Scribe and
  Lens retain their own direct input, edge, custody, recovery, switching
  and expiry examples. Synthetic timing earns no device qualification.

### Additional falsifiers

- Board 335 and 354 and technology 108 key priority by district Workshop.
  Distinguish two valid offers to one Workshop from two independent wins.
  Bind each winning bid to its own measured receiver, and keep only the
  visited district's new override in the current verdict.
- Technology 47–48 and 134 require two independent endpoint revisions.
  The previous positive Join in the tagged-intent test lacked both. Keep
  that exact input as an adverse case, add both positive u32 revisions
  to the valid command and compare each live endpoint via
  `verifyJoin(packet, { from, to })`. Each side carries ref, socket and
  revision. Concurrent references to one slot must agree on generation.
  A historical refusal may still report a changed current generation.
- Board 55–57, 160–183 and 423 and production 76, 78 and 90–91 require
  action and condition to match the actual destination. In the signed
  slice a Workshop accepts the pan and the Water Switch controls the
  chute to T.b or C.w. Check presentation against the survey's action
  and complete ordered locale templates. Preserve the shorter expiry
  label. Test plausible wrong costs, reversed movement, wrong service,
  unconditional forecasts, missing fields and valid alternate wording.

Run the retained reader on equivalent revision 2 inputs with neighbors
and restores. Record narrow behavioral failures independently of newer
field or version refusals. Plant and reverse failures for new evidence.
Then rerun focused controls, type checks, the full suite and preview
interoperability from the production descendant. Keep public consumption
pending its own release and deployment verification.

## Revision 4 review and acceptance

Keep the rejected revision 3 reader at `4528ec2`. Reissue the manifest
and all eleven evidence records at revision 4 without changing the 47
source records or family tags. Verify each updated record across readers
and replay all dependents. Refuse untagged records, revisions 1–3 and
future revisions. Preserve revision 3 adverse evidence and write each new
case against its existing shape wherever possible. A rejection on version
or shape alone does not demonstrate a behavioral correction.

### Physical correspondence

Technology 45 requires the same resolved capabilities at each handoff.
A2.C2.Lexicographer supplies the independent base. Keep this synthetic
namespace separate from the runtime registry and other producers.

| Source meaning                | Revision 4 representation in the Lexicographer witness                  |
| ----------------------------- | ----------------------------------------------------------------------- |
| Noun and alias                | `identity.noun` and `identity.alias` on the source sense and form       |
| Sound and visible consequence | `identity.sound` and `identity.visible` on the source cue and part      |
| Top center                    | Socket role 1 at the midpoint of the top edge of the resolved box in mm |
| Support and sound             | Channel bit indices 0 and 1 respectively in the u32 mask                |
| Bounce                        | Action ID 1                                                             |
| Skin compresses               | Rig layer ID 1                                                          |

Resolve names through these separate, bounded tables. Unknown source
meanings fail. Keep action and rig IDs unique within their positive u32
namespaces. The approved body spans its resolved width and source height.
Changing the point, substituting an unrelated socket role or dropping any
capability must fail the source comparison even with refreshed digests.
An additional distinct socket may coexist with the designated one. An
unrelated passive recipe may omit sockets, actions, rig and channels.

### Automatic and contested services

Board 53, 335, 354 and technology 108 require one winning bid per flag.
Keep arrival votes, travel cost and a receipt for every losing bidder.
Resolve the particular site by seal order independently of each district
Workshop. Record the winning flag with its site and self-beneficiary.
Record each loser with `lost`, the actual winner and `seal-<winner>`.
Check both priorities in contests 4 and 10 and a third claimant. Distinct
flags can both pay out. Every moving Depot arrival earns its own income.
A stationary Hold claims nothing. This C3 slice represents arrivals with
no bid at Switch and Dispatch. It adds no new action type there.

### Live samples and resource units

Technology 47–51 and 134 distinguish the aimed entity from the occupant.
Compare authoritative observations by contest, slot and simulation tick.
At a given tick require one generation per slot. Later observations can
retain or increase it. Use confirmed deck acquisition and sample with all
attachments, the receipt's current and affected targets, the live strike's
subject, emitter and receiver, and each successive score contact onset.
A prediction, released transform or lingering sound does not prove live
occupancy. Preserve historical attribution after a rejected target change.
The actual correction still identifies the current occupant at the receipt.
An independent interval oracle sweeps coincident, earlier and later deck
times across target, receiver and unrelated slots through all four seams.

C4's Run-only Amend receipt reports stamps. One reservation holds exactly
one stamp with no debit. Application releases the reservation and spends
one. Refusal neither spends nor reserves. The Run frame has six remaining
stamp budgets, each from zero through three inclusive. These limits do
not describe Orders Fares or the Make edit stack.

Retain calibrated reversals, focused and full gates, separate independent
reviews and the public consumption qualification from the earlier decision.

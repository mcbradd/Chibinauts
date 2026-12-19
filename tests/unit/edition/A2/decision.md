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

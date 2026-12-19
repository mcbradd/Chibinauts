# GTFM_Party six-player scoring

[Race together](https://mcbradd.github.io/GTFM_Party/?party) · [Classic](https://mcbradd.github.io/GTFM_Party/?classic) · [Shared rule](../../src/core/raceScores.ts)

Every player races on the same clock. Finish to earn **one point per opponent beaten**. The creator (maker) must also prove the course can be completed. Finish it for **one extra point** or miss for **−5 total**, even if nobody gets through.

| Result with distinct finishes | Rival | Maker |
| --- | ---: | ---: |
| First | 5 | 6 |
| Second | 4 | 5 |
| Third | 3 | 4 |
| Fourth | 2 | 3 |
| Fifth | 1 | 2 |
| Sixth | 0 | 1 |
| Miss | 0 | −5 |

Record the first qualifying arrival per seat before closing the last tick. A finisher beats every later arrival and every miss. Players sharing a tick earn nothing against one another. Two tied for first each beat four, regardless of seat or input order. Shared surfaces and the flag stay available to everyone. A retry costs time and never restarts the shared clock. Add the six changes once. Each seat builds once, then the highest totals share the win. Solo practice and sequential handoff have no common start and stay separate.

## Why these amounts

* **Placement.** Six seats form 15 pairs. Each strictly ordered pair gives one point to its winner. A tied pair removes one point from the pool. Each seat has the same maximum of 31 over a circuit and the same minimum of −5.
* **Creator risk.** Five is the smallest whole-point penalty that makes blocking everyone strictly worse against every opponent than finishing last. Last gives the maker 1 against a possible 5, a gap of 4. Blocking everyone costs 5 against 0. A failed maker can fall 10 points behind a winning rival in one round.
* **Equal opportunity.** With interchangeable players, distinct times and no misses, a rival averages 15/6 = 2.5 and the maker 3.5. Each seat expects 5 × 2.5 + 3.5 = 16 over six rounds. With misses, the extra effect of being maker at the same placement is +1 on success and −5 otherwise. At completion probability p its mean is 6p − 5. It breaks even at 5/6. That is a design reference, not an estimate of human success.
* **Limits.** A final rival can score zero for finishing last or missing. A maker who alone knows a shortcut can still win 6. Watch whether other players can read and use the route, whether anyone gives up early and whether people want a rematch. Compare maker completion and point gaps by course, seat and device before tuning. Equal scoring opportunities do not establish that a course is fun.

## Timed play on public builds, December 19, 2026

Chromium ran at normal speed. Times in the seat columns are game seconds from the displayed results. Wall seconds measure elapsed browser time from observing the race start to observing results, excluding the countdown. Rendering, frame limits and observation delay can separate those clocks. The simulation tick determines credit. A dash means a miss.

### Shared river, build 179.1 ([9230517](https://github.com/mcbradd/GTFM_Party/commit/9230517))

Select Add arrows. Two scripted keyboard seats held right and jumped about 540 ms later. Four CPUs ran alongside them. Round 1 used the starter bridge. In round 2 the maker removed it and both keyboard seats stayed still. Rounds 3–6 used the CPU layouts and repeated the opening inputs. Each row identifies the maker.

| Maker | P1 | P2 | P3 | P4 | P5 | P6 | Wall s | Maker change |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| P1 | 2.600 | 2.600 | 3.083 | 3.183 | 2.683 | 2.783 | 3.562 | +5 |
| P2 | — | — | — | — | — | — | 20.269 | −5 |
| P3 | 2.600 | 2.600 | 2.883 | 2.983 | 3.083 | 3.183 | 3.546 | +4 |
| P4 | — | — | 2.808 | 2.908 | 3.008 | 3.108 | 20.418 | +5 |
| P5 | 2.600 | 2.600 | 2.683 | 2.783 | 2.883 | 2.983 | 3.045 | +2 |
| P6 | — | — | 3.192 | 2.692 | 2.792 | 2.892 | 20.413 | +4 |

The first tie gave P1 +5 and P2 +4. The wipeout took P2 from 4 to −1. Final totals were 13, 7, 15, 14, 13 and 8. P3 won and Rematch cleared all totals. In [build 180.1](https://github.com/mcbradd/GTFM_Party/commit/8c6064e), delaying the maker by one second on the starter bridge produced sixth place at 3.583 s and +1, behind five CPUs at 2.683–3.183 s. The river runs at 120 simulation steps per second. A 0.100 s lead already separated adjacent finishes. Keep the common start and avoid per-seat input delays.

### Classic, build 178.1 ([d6375f5](https://github.com/mcbradd/GTFM_Party/commit/d6375f5))

In the previous Classic simulation at e2630aa, P1 had the fastest CPU cadence on every map and won all six. Pure placement scoring would have paid that seat 31. The shared races now rotate CPU timing so each seat cycles through every profile and each CPU maker gets the same middle pace. Maps and pace can still interact. Classic records ticks of 0.1 s on the host. Remote input can arrive later than local input.

Choose Watch for six CPU seats. The winning seats in round order were P5, P6, P1, P2, P3 and P4.

| Maker | P1 | P2 | P3 | P4 | P5 | P6 | Wall s | Maker change |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| P1 | 7.9 | 14.9 | 18.7 | 19.2 | 3.9 | 5.8 | 19.196 | +4 |
| P2 | 6.8 | 9.2 | 15.0 | 18.8 | — | 4.6 | 20.001 | +4 |
| P3 | 4.7 | 7.2 | 9.3 | 13.6 | 17.7 | — | 20.008 | +4 |
| P4 | 19.5 | 4.4 | 6.4 | 8.6 | 13.7 | 16.6 | 19.504 | +4 |
| P5 | 16.7 | 19.6 | 4.3 | 6.5 | 8.7 | 14.8 | 19.594 | +4 |
| P6 | — | — | — | 5.8 | 8.7 | 11.6 | 19.999 | +4 |

Final totals were 14, 15, 16, 16, 16 and 16. P3–P6 shared the win. The 19.6 s finish and five misses show that the 20 s limit mattered. Three misses in round six removed three pairs from the pool, explaining the 93 points across all seats instead of 96. Keep the current clock for this baseline.

These observations cover automated browser play. Six people sharing a screen, physical controllers, network latency and enjoyment still need observation. The river wipeout was deliberate. The measured completion rates cannot establish a typical player's risk.

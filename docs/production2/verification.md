# Proof of concept delivery and debugging

[Production plan](production.md) · [Release workflow](../../.github/workflows/pages.yml)

* **Scope check.** Reject any change that does not resolve a necessary [critical-path](production.md#critical-path) dependency. Two-player mode and local multiplayer are extras. Do not schedule checks for them or count them as milestone evidence.
* **Six-player fit.** Check what six players see and control in one simultaneous match without requiring a shared device. Check ownership, simultaneous outcomes, maker rotation and score agreement. Keep unobserved behavior explicitly unverified.
* **Normal iteration.** Play with the change. No routine test runs, red tests, coverage targets, design scans, browser matrices, screenshots or sign-offs. Keep the existing tools available for diagnosis.
* **An error occurs.** Reproduce the failure with the shortest action or one relevant check. Fix the cause and repeat that action. For example, if a floating plank sinks under no load, retry that plank in the same water. Use a focused test only when it helps isolate the error. Stop once that behavior works.
* **Publishing.** Build on main, deploy the output to Pages and confirm the expected SHA at [build.json](https://mcbradd.github.io/GTFM_Party/build.json). A failed build leaves the previous site in place. On a bad deployment, fix forward or revert the offending change and confirm the replacement. A public SHA identifies the release. Only play can establish whether it is fun.
* **Community input.** Continue to validate permissions, reservations, filenames and untrusted data. Keep licensing and secret protections. These safeguards apply throughout development.

Revisit this policy at [Alpha](production.md#when-to-call-it-alpha).

[Pre-pivot archive](https://github.com/mcbradd/GTFM_Party/blob/8cb846300122133b1f04493228a928b7b6470d6a/docs/production2/verification.md) · Historical reference only.

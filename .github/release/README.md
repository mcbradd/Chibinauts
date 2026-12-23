# Publishing Chibinauts

[Workflow](../workflows/pages.yml) · [Hosted runs](https://github.com/mcbradd/Chibinauts/actions/workflows/pages.yml) · [Public build](https://mcbradd.github.io/Chibinauts/build.json)

## How updates arrive

A push to Chibinauts main, a scheduled check or a manual run reads the [published GTFM_Party revision](https://mcbradd.github.io/GTFM_Party/build.json). Before a build, the workflow confirms that revision is in [GTFM_Party main](https://github.com/mcbradd/GTFM_Party/tree/main). Scheduled checks are configured for minutes 07, 22, 37 and 52 each hour UTC. The workflow retries pending updates on these checks and skips the build when Pages already serves the expected product and upstream revisions. GitHub can delay or drop scheduled runs and disables public schedules after 60 days of repository inactivity. [GitHub Actions schedule behavior](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)

[The upstream pin](upstream) records the incorporated upstream commit. [The sync script](sync.mjs) checks the shared tree against that pin before copying the new upstream revision. It rejects local shared-file edits, a dirty checkout and non-descendant upstream revisions. Runtime changes, tool-only changes, additions and deletions follow the same path. Release candidates use the shared entry point, six-player course generator, editor, physics and level design tools from that tree.

[The publisher boundary](ownership.mjs) lists the Chibinauts-owned paths. Its Vite wrapper supplies the product identity, site path and adapter to the shared build. Edit the shared markup, canonical game, shared art, course fixtures and tools in GTFM_Party. Keep original reference art outside the published repositories.

The read-only candidate job checks release sync, objects, TypeScript, the production build and the product entry points in Chromium. A fresh writer reconstructs the tested commit and checks its exact hash before fast-forwarding Chibinauts main. The writer runs only the checked-in release script. A separate Pages job deploys the tested artifact and checks the promoted product `sha` and the incorporated `upstream` in public `build.json`. Each deployment has a run-specific version and UTC build time. The read-only verification job runs the product check with six active players and two Watch clients, then runs the shared six-player generated Race match on Pages. The workflow run can identify the commit that triggered sync, so use the promoted `sha` and `upstream` from its deployment check when collecting evidence.

After a verified release, a final job checks once for a newer published GTFM_Party revision. If it finds a trusted descendant and product main still points to the verified release, it queues one catch-up run using the Chibinauts Actions token. The catch-up run cannot queue another. Scheduled checks continue to detect subsequent upstream updates. GTFM_Party main is public and the token stays scoped to the Chibinauts repository.

## Local worktree

The linked Windows checkout uses `chibinauts/main` in `C:\Projects\Chibinauts`. In that checkout alone, `chibinauts-site/main` tracks the product. Plain `git pull` only fast-forwards, and `git push` targets the product. The original game remains readable as `origin`, with pushes disabled in the product worktree. Other checkouts retain their own settings. To update a clean worktree run the helper before work. It only fast-forwards and leaves uncommitted files alone.

```powershell
Set-Location C:\Projects\Chibinauts
./.github/release/update-local.ps1
npm ci
npm run dev
```

Work in a separate checkout for concurrent development. After integrating and checking commits in the product worktree, publish with the explicit destination.

```powershell
git push https://github.com/mcbradd/Chibinauts.git HEAD:refs/heads/main
```

A successful run may add a sync commit. Run the local helper again to pick it up. Compare `git rev-parse HEAD`, `Get-Content .github/release/upstream` and `Invoke-RestMethod https://mcbradd.github.io/Chibinauts/build.json`.

### Windows backup check

The linked development machine also has a signed-in, limited Windows task named `Chibinauts - verified sync`. Every ten minutes it checks the two public main branches and the public build. A clean, non-diverged checkout can fast-forward to the deployed revision when both published IDs match. Pending releases, local edits, another checked-out branch, and unpushed commits stop the check. When the upstream pin lags, the task requests the same hosted release workflow via the signed-in GitHub CLI. It records the revision pair to avoid repeating a failed request. After a failure inspect the run, correct the problem, then retry via Actions.

The local task stores no credentials and executes a fixed reviewed script under the signed-in Windows account in `%LOCALAPPDATA%\Chibinauts`. A local configuration file in that folder scopes the product remote to the linked checkout. Unexpected Git settings or a moved worktree stop the poll until reviewed. Updates fetched from GitHub never replace that script. There is no local install step for other contributors. The repository variable `PAUSE_SYNC=true` pauses the local check as well as hosted upstream incorporation. To inspect or control only the local backup, run the relevant PowerShell commands from the product checkout.

```powershell
$name = 'Chibinauts - verified sync'
$metadata = Join-Path $env:LOCALAPPDATA 'Chibinauts'
Get-Content "$metadata/poll.ps1"
Get-Content "$metadata/poll.log" -Tail 10
Get-ScheduledTaskInfo -TaskName $name
```

To pause locally, run `Disable-ScheduledTask -TaskName 'Chibinauts - verified sync'`. To resume, run `Enable-ScheduledTask -TaskName 'Chibinauts - verified sync'`. To remove the task entirely, run `Unregister-ScheduledTask -TaskName 'Chibinauts - verified sync'` and confirm. The hosted workflow remains active. Removing the task leaves its script and log available for inspection. Retain `chibinauts.config` so the product remote stays isolated.

## Recovery

- If the candidate fails its checks, the existing Pages deployment remains. Reproduce against the published upstream SHA in a clean product worktree with `node .github/release/sync.mjs <full-upstream-sha>`. Fix shared code in GTFM_Party and publication configuration here. Checks compare the entire shared tree against the pin before every update.
- A concurrent change to either repository can stop promotion. The next scheduled check restarts from the current product head and published upstream. It also retries if product main advanced but Pages did not.
- Set `PAUSE_SYNC` to `true` to hold publication. For an upstream regression, fix forward or publish an upstream revert before restoring synchronization. For a product regression, revert the relevant overlay change. Remove the pause after the repaired source is available.

## Compatibility and verification

The product commit identifies the release and the upstream revision identifies its shared source. Studio reads and writes the shared course format. Earlier Chibinauts Studio saves can be downloaded in their original JSON format from the Studio archive. Race invitations bind to the shared source revision that created them, so create a fresh invitation after an update. After a production build, run the browser check locally.

```powershell
node scripts/chibinauts-check.mjs
```

For the public check, set `LIVE_URL` to the Pages base URL, including the trailing slash, and set `RELEASE_SHA` and `RELEASE_UPSTREAM` to the IDs in the deployment summary. Add `WATCH=1` to the product check for live spectator coverage. Run `npm run match:online` on the same revision. The match uses ordinary game controls and six real signaling connections through six generated rounds and a rematch.

To verify automatic propagation, publish an update to the shared tools in GTFM_Party and look for a Chibinauts run started by `schedule` or the release's one-time catch-up. Record the GTFM_Party release SHA, the Chibinauts run and both published product IDs after it completes. The catch-up job records the upstream SHA for which it requested an automatic run. The Windows backup and manual dispatch are independent of this hosted check.

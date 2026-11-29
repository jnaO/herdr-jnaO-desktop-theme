<p align="center"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/banner-light.svg">
  <img src="assets/banner-dark.svg" alt="jnaO herdr">
</picture></p>

# herdr-jnaO-desktop-theme

<p align="center"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="preview-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="preview-light.png">
  <img src="preview-dark.png" alt="The jnaO theme in the Herdr app">
</picture></p>

A desktop theme for the [Herdr](https://herdr.dev) app: the `jnaO` layout, its `jnao-*` mods, its own `jnaO` (dark) and `jnaO-light` colour themes and a reference `keys.json`, plus tooling that re-applies the theme on top of every Herdr update.

The repo is laid out like the Herdr home folder, so `layouts/`, `mods/` and `themes/` can be copied straight into it. Tooling lives in `tools/` and the Herdr sources the mods were built from live in `upstream/`; neither is part of the theme itself.

## Install

```sh
git clone https://github.com/jnaO/herdr-jnaO-desktop-theme.git
cd herdr-jnaO-desktop-theme
tools/install
```

`tools/install` copies the layout, mods, themes and `keys.json` into the Herdr home: `$HERDR_APP_HOME` if set, otherwise `~/.config/herdr-app`. It replaces the layout, the `jnao-*` mods and the colour themes the layout names, but never overwrites an existing `keys.json`; it prints what it skipped. The layout names `jnaO-light` for a light appearance and `jnaO` for a dark one, following the system or Herdr's `appearance` setting. In Settings → Look → Theme, pick `jnaO` under Dark and `jnaO light` under Light, and set Appearance to System to follow macOS, or to Light or Dark to force one. Then pick the layout in Herdr under Settings → Look → jnaO, or run `herdr-app do layout.switch --name jnaO`.

<p align="center"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/settings-theme-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/settings-theme-light.png">
  <img src="assets/settings-theme-dark.png" alt="Settings, Look, Theme: jnaO ticked under Dark and jnaO light under Light" width="600">
</picture></p>

<details>
<summary><strong>On Windows</strong></summary>

`tools/install` is a bash script, so on Windows copy the theme by hand. In PowerShell, from the cloned repo:

```powershell
$herdr = if ($env:HERDR_APP_HOME) { $env:HERDR_APP_HOME } else { "$HOME\.config\herdr-app" }
Copy-Item -Recurse -Force layouts, mods, themes $herdr
```

This replaces the `jnaO` layout, the `jnao-*` mods and the `jnaO` and `jnaO-light` colour themes, and leaves your `keys.json` alone; copy the repo's `keys.json` over by hand if you want its shortcuts. When updating, delete the `jnao-*` folders in `mods\` first so files removed from the theme don't linger. Then pick the layout as above. The update sync under [After a Herdr update](#after-a-herdr-update) is macOS-only.

</details>

To uninstall, delete `layouts/jnaO.json` and the `mods/jnao-*` folders from the Herdr home.

The tools need bash, git, rsync and jq, which current macOS ships with.

## Releases

Every theme change merged to main becomes a [GitHub Release](https://github.com/jnaO/herdr-jnaO-desktop-theme/releases) tagged `v<herdr>-r<n>`: the Herdr version the theme was built for, then a count that restarts at 1 for each Herdr version (`v0.1.16-r1`, `v0.1.16-r2`, `v0.1.17-r1`). Changes to docs alone cut no release. To get an e-mail for each one, use Watch → Custom → Releases on the repo page.

## Staying up to date (client Macs)

```sh
tools/install --subscribe     # install the theme and the update agent
tools/install --unsubscribe   # remove the agent only
tools/update --rollback       # put the previous theme back
```

`--subscribe` copies the theme, runs `tools/update` once so you see its first result, then installs a launchd agent that runs it again at login, every 6 hours and whenever Herdr starts or updates. Each run fetches the release tags from GitHub over HTTPS (no account needed), picks the newest release your Herdr can run, fast-forwards this clone to it and installs it: the live theme is backed up first, and if the new one fails Herdr's checks the backup is put back and that release is skipped until a newer one comes out.

A release made for a newer Herdr than yours is held, never installed early: you get one notice, and it goes in on the first run after Herdr updates. The update leaves the clone alone and installs nothing when the clone has uncommitted changes or commits of its own.

Outcomes show as Herdr toasts (installed, held, rolled back, blocked, failed) and are logged to `update.log` in `${XDG_STATE_HOME:-~/.local/state}/herdr-jnaO-desktop-theme/`; a run with nothing new is silent. If Herdr isn't running, the toast appears the next time it starts. `tools/update --rollback` restores the newest backup and skips the release it replaces.

A network filter such as Little Snitch can block git's connection to github.com when the agent runs, so `update.log` shows `failed fetch` and a "Theme update failed" toast appears; allow `git-remote-https`. See the wiki's Release-channel page, Gotchas.

A Mac that runs `--watch` publishes the theme (its sync makes local commits), so it doesn't subscribe: `--subscribe` and `--watch` each refuse while the other agent is installed.

## Optional: Claude Code status line

`tools/claude-statusline` is a status line for Claude Code. It shows the directory, the model and its reasoning effort, 5-hour and 7-day usage bars, and the context window. Its colours follow your Herdr theme, in light and dark.

Its icons show in Herdr's terminal; other terminals need a Nerd Font. It also needs `jq`.

```sh
tools/install --statusline
```

This copies the script to `~/.claude/jnao-statusline.sh` (or into `$CLAUDE_CONFIG_DIR` if you set it) and touches nothing else. Add this to Claude Code's `settings.json` by hand:

```json
"statusLine": { "type": "command", "command": "~/.claude/jnao-statusline.sh", "refreshInterval": 5 }
```

`refreshInterval` redraws the line every 5 seconds, so its colours follow a light/dark switch within that time. It runs locally and uses no tokens.

The copy doesn't update itself. After `tools/update` or `git pull`, run `tools/install --statusline` again; a plain `tools/install` prints a reminder when your copy is out of date.

To have it update with the theme instead, link to the script in your clone in place of copying it. Run this from the clone:

```sh
ln -sf "$PWD/tools/claude-statusline" ~/.claude/jnao-statusline.sh
```

The link follows every `tools/update` and `git pull`, so you never re-run the install. It breaks if you move or delete the clone; run the command again from the new place. `tools/install --statusline` leaves a link alone.

To remove it, delete `jnao-statusline.sh` and the `statusLine` setting.

## Working on the theme

Edit the mods in the Herdr home, where Herdr reloads them as you save, then copy them into the repo:

```sh
tools/export
```

`tools/export` mirrors the theme from the Herdr home into the repo: the `jnaO` layout, every cloned mod it uses (directly, or opened by another theme mod), the colour themes its `theme` field names (Herdr's built-in themes excepted) and `keys.json`. It leaves out files Herdr generates (`*.d.ts`, `jsconfig.json`), and a file deleted in the Herdr home is deleted in the repo. It refuses to run when a mod was cloned from a different Herdr version than the one in `upstream/manifest.json`.

`tools/snapshot-upstream` copies the shipped Herdr sources the theme was cloned from into `upstream/`, and records the Herdr version and their file hashes in `upstream/manifest.json`. Those sources are the base the update sync merges against.

`tools/radius <mod dir>...` sets every corner the mods draw to 2px: it rewrites `.rounded(N)` with N of 3 or more to `.rounded(2)`, leaving status dots, rings and the Herdr logo round. Running it again changes nothing.

Each modified Herdr file starts with a line naming the Herdr mod it came from, as the Apache licence asks.

`tools/preview-stage --shots` stages a demo space and four agent spaces (working, blocked, done, idle); while they exist the sidebar, agent panel and status bar show only those. It waits for the toasts to fade, saves `preview-dark.png` and `preview-light.png` in the repo (or in the folder given after `--shots`), then closes the staged spaces and puts the appearance setting back as it was. Without `--shots` it only stages, for a shot of your own; `tools/preview-stage --clean` then brings your own spaces back.

## After a Herdr update

`tools/sync --dry-run` re-merges the theme onto a new Herdr release without touching the Herdr home. It compares the shipped sources' hashes in Herdr's `installed.json` with `upstream/manifest.json` and exits silently when nothing the theme was cloned from changed. Otherwise it builds a staging copy under `${XDG_STATE_HOME:-~/.local/state}/herdr-jnaO-desktop-theme/staging/`:

- each mod and the layout get a 3-way merge of the Herdr version they were cloned from (`upstream/`), the live theme, and the newly shipped Herdr source, after Herdr's own clone renames (`mods/<src>/` paths, self-opening overlay names) and the 2px corners are applied to the Herdr sides;
- JSON files are merged with their keys sorted, because Herdr reorders keys when it clones;
- new upstream files are added, files removed upstream are dropped unless the theme changed them, and the theme's own files are kept;
- `cloned_from.version` is bumped and every staged mod goes through `herdr-app check`.

It writes `report.txt` next to the staging copy, listing merged files, conflicts, failed checks and new upstream code that opens Herdr's own framed menus. It exits 1 on any conflict or failed check. `--theirs <folder>` reads the shipped sources from another Herdr home, for rehearsals.

`tools/sync` without `--dry-run` does the same and then acts on the result. It waits until Herdr has stopped writing its files for 5 seconds, and only one run happens at a time. The outcomes:

| Outcome | What happens |
|---|---|
| nothing the theme was cloned from changed | nothing; no log line, no notification |
| applied | the live theme is backed up, the merged mods and layout are swapped in and checked again, `upstream/` moves to the new Herdr version, `tools/export` runs and a local commit `Sync theme onto Herdr <version>` is made. Nothing is pushed: review and push it yourself. |
| conflict, or check failed | the live theme is untouched; the staging copy and `report.txt` stay for you to look at |
| rolled back | the merged theme failed its checks after going live, so the backup was put back |
| blocked | the repo had uncommitted changes, so nothing was applied |

Each outcome except the first appends a line to `sync.log` and posts a macOS notification. The log, the staging copy and the last five backups live in `${XDG_STATE_HOME:-~/.local/state}/herdr-jnaO-desktop-theme/`.

### Running the sync automatically (macOS)

```sh
tools/install --watch     # install the theme and the launchd agent
tools/install --unwatch   # remove the agent only
```

`--watch` installs a launchd agent that runs `tools/sync` whenever Herdr rewrites `installed.json`, which it does when it starts and when it updates. It fills `tools/launchd/sync.plist.template` with this repo's folder, the Herdr home and a `PATH` that finds `herdr-app`, `git` and `jq`, writes it to `~/Library/LaunchAgents/local.<repo folder>.sync.plist` and loads it. launchd runs it at most every 30 seconds. Run `--watch` again after moving the repo or reinstalling those tools. The agent's own output goes to `launchd.log` in the state folder below.

The first notification may need you to allow notifications for Script Editor in System Settings → Notifications.

### Recovering by hand

To recover by hand after a conflict: resolve the conflict markers in the live mod (the staged file shows both sides), copy the matching Herdr source into `upstream/` with `tools/snapshot-upstream`, and commit. To go back to any earlier theme, copy a folder from `backups/` into the Herdr home's `mods/` and `layouts/`. `HERDR_SYNC_REHEARSE_FAILURE=1` makes a run fail after going live, to rehearse the rollback.

## Privacy gate

The repo is public, so every commit passes `tools/privacy-check`. It fails when a file contains a home-folder path (macOS, Linux or Windows form), the value of `$HOME`, this machine's local hostname or the git user email. It does not look for the login name, because the theme's own `jnao-*` names would match it. The check runs:

- as a pre-commit hook: run `git config core.hooksPath tools/hooks` once after cloning;
- in GitHub Actions on every push and pull request, where only the path forms apply;
- by hand: `tools/privacy-check`.

## Documentation

Agent-facing docs: [`ARCHITECTURE.md`](ARCHITECTURE.md) is the map, and the [wiki](https://github.com/jnaO/herdr-jnaO-desktop-theme/wiki)'s **agent-docs** section has the drill-downs.

## Licence

Apache-2.0. The mods and layout are modified from Herdr's own, which is Apache-2.0; see `NOTICE`.

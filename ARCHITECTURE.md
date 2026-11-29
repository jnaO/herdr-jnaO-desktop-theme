# Architecture

A Herdr desktop theme (layout, mods, colour theme) laid out like the Herdr home, plus bash tooling that copies it in and out of the home and re-merges it onto new Herdr releases.

**Where planning lives:** GitHub issues on this repo — a Story per piece of work, its steps as Task sub-issues.

**Drill-downs live in the wiki**, under the sidebar's **agent-docs** section, not in a local `.agent-docs/` folder:

| Page | Read it before touching |
|---|---|
| [Theme composition](https://github.com/jnaO/herdr-jnaO-desktop-theme/wiki/Theme-composition) | what counts as the theme, export/install/snapshot rules, Herdr constraints (no overrides, flat mods, clone renames) |
| [Sync engine](https://github.com/jnaO/herdr-jnaO-desktop-theme/wiki/Sync-engine) | `tools/sync`: trigger, 3-way merge rules, apply/rollback, state folder, rehearsals |
| [Privacy gate](https://github.com/jnaO/herdr-jnaO-desktop-theme/wiki/Privacy-gate) | `tools/privacy-check`, the hook and CI; anything that could publish a path |
| [Release channel](https://github.com/jnaO/herdr-jnaO-desktop-theme/wiki/Release-channel) | anything that cuts or consumes a release: tag scheme, which paths count, the client updater |

The wiki is its own git repo (`herdr-jnaO-desktop-theme.wiki.git`); edit pages there and keep this map's links in step.

## Tree

```
layouts/jnaO.json          THE theme root; every mod and colour theme is found from it
mods/jnao-*/               cloned Herdr mods (flat: folder name = mod name)
  jnao-spaces/machine.js   machine glyph/tint/header helper; identical copy in jnao-agents/
  jnao-workspace-status/updates.js  tools/update's event file as toasts, once per id via shared(); original file (no header)
  jnao-workspace-status/preview.js  preview.json as shared state `jnao-theme-preview` (staged space ids, or null); jnao-spaces, jnao-agents and the status bar show only those spaces and their agents while it is set; original file (no header)
themes/jnaO.json           the layout's dark colour theme (named like the layout)
themes/jnaO-light.json     the light colour theme; the layout's `theme` maps light to it
keys.json                  reference key bindings; install never overwrites the user's
upstream/                  unmodified Herdr sources the clones were built from = merge base
  manifest.json            Herdr version + installed.json hashes of those sources
RECIPE.md                  herdr.dev share brief (six sections, AGENTS.md order); build-from-scratch spec
preview-dark.png, preview-light.png  README screenshots of the jnaO and jnaO-light themes (`<picture>` by colour scheme)
assets/banner-dark.svg, banner-light.svg  README banner (`<picture>` by colour scheme)
assets/settings-theme-dark.png, settings-theme-light.png  README help images: Settings → Look → Theme with jnaO and jnaO light picked (`<picture>` by colour scheme)
tools/lib.sh               shared paths and theme discovery; sourced by every tool
tools/export               Herdr home → repo (mirror; version-guarded)
tools/install              repo → Herdr home (keeps keys.json and foreign same-named themes); --watch / --unwatch (sync agent, publisher) and --subscribe / --unsubscribe (update agent, client) manage the launchd agents, exclusive per clone; --statusline copies tools/claude-statusline to the Claude Code folder (touches nothing else)
tools/snapshot-upstream    shipped sources → upstream/ (--from <home> for rehearsals)
tools/radius               2px corner rule over mod .js files; idempotent
tools/sync                 re-merge onto a new Herdr release; --dry-run stages only
tools/update               client updater: fetch release tags, fast-forward, install the newest release this Herdr can run; --rollback
tools/launchd/sync.plist.template  launchd agent (WatchPaths installed.json → tools/sync); @PLACEHOLDER@s only, filled by install --watch
tools/launchd/update.plist.template  launchd agent (RunAtLoad, every 6 h, WatchPaths installed.json → tools/update); filled by install --subscribe
tools/next-release         next v<herdr>-r<n> tag for HEAD, or nothing; --notes prints the release notes
tools/palette-sample       log-like lines in each colour theme's ansi colours, 24-bit on that theme's own background (works in either appearance); optional `<theme> ansiN=#rrggbb` trials shown beside current values; ends with the terminal's live palette slots
tools/claude-statusline    Claude Code status line in the active Herdr theme's colours; self-contained (runs from a copy outside the repo), so it restates `HERDR_HOME`'s default from `tools/lib.sh`; theme lookup: layouts/.state pick, then the layout's `theme`, then settings.json `theme` (settings.json `appearance` beats macOS); a preset or missing theme gives the built-in colours
tools/preview-stage       stages a demo space plus four agent spaces (working, blocked, done, idle) and writes `$EVENTS_DIR/preview.json` for screenshots; `--clean` closes them and removes the file; `--shots [dir]` stages, saves preview-dark.png and preview-light.png (forcing settings.json `appearance`, restored on exit) and cleans up
tools/privacy-check        public-repo gate: path forms, $HOME, hostname, git email
tools/hooks/pre-commit     runs privacy-check --staged (core.hooksPath tools/hooks)
.github/workflows/privacy.yml  privacy-check on push and PR
.github/workflows/release.yml  on push to main: privacy-check, then gh release create $(tools/next-release)
LICENSE, NOTICE            Apache-2.0; NOTICE credits Herdr for mods/, layouts/, upstream/
```

## Shared helpers (`tools/lib.sh`)

| Symbol | Gives |
|---|---|
| `HERDR_HOME` | `$HERDR_APP_HOME`, else `~/.config/herdr-app` |
| `REPO_ROOT` | the repo, from the script's own location |
| `STATE_DIR` | `${XDG_STATE_HOME:-~/.local/state}/herdr-jnaO-desktop-theme`: sync.log, update.log, staging, backups, lock, release/held/skip, release-tree, launchd.log |
| `EVENTS_DIR` | `$HERDR_HOME/.jnao-theme`: the files tools write for the mods to read (`update.json`, `preview.json`) |
| `THEME_LAYOUT` | the one place the theme name lives |
| `theme_mods <home>` | every cloned mod reachable from the layout (layout refs, then `mod: "…"` refs inside mods) |
| `theme_colors <home>` | colour themes the layout's `theme` names, minus Herdr presets |
| `cloned_from <json> <field>` | `name` / `version` of a clone, empty when not a clone |
| `RSYNC_EXCLUDES` | Herdr-generated files never copied (`*.d.ts`, `jsconfig.json`) |
| `take_lock` | the one `mkdir` lock in `STATE_DIR` shared by sync and update, released on exit; returns 1 when held |
| `log_outcome <log> <outcome> <subject> <message>` | one timestamped outcome line |
| `notify <log> <outcome> <subject> <message>` | `log_outcome` plus a macOS notification titled `jnaO theme <tool>: <outcome>` (sync only; update writes a toast event) |
| `backup_theme <mods…>` | sets `BACKUP` to a new `backups/<timestamp>/` with those mods, the layout, every colour theme the home's or the repo's layout names, `mods.txt`, `themes.txt` (that union) and `release`; keeps the newest five |
| `restore_theme <backup>` | removes every mod in `mods.txt`, the layout and every theme in `themes.txt` from the home, then copies back what the backup holds; a backup without `themes.txt` covers `themes/$THEME_LAYOUT.json` only |
| `live_check <mods…>` | `herdr-app check` per live mod plus `herdr-app status` `.errors`; prints failures, returns 1 on any |

## Patterns

- **Live home is the editing surface, the repo is the published copy.** Change mods in the Herdr home (hot reload), then `tools/export`. Never edit `mods/` in the repo and expect Herdr to see it without `tools/install`.
- **Discover, don't list.** Mods and colour themes come from the layout; adding a mod means referencing it from the layout or a theme mod, never adding it to a list.
- **No absolute paths in anything committed.** Paths resolve at run time; `tools/privacy-check` enforces it.
- **Every modified Herdr `.js` file carries the `// Modified from Herdr's "<src>" mod` header**, in the live home too.

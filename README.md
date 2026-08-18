# DSH Shortcut

[简体中文](README.zh.md) | English

A customizable keyboard shortcut center for DSH

## Features

- Open the shortcut center with `Command+Shift+K` on macOS or `Ctrl+Shift+K` elsewhere.
- Manage every binding from the native DSH Settings → Shortcuts tab, including search.
- Follow DSH's Chinese/English language setting immediately, including an already-open Shortcut Center and status messages.
- Focus the composer, create a session, open Settings, or move between sessions without reaching for the mouse.
- Click any binding in the shortcut center and press a new key combination to rebind it.
- Clear one override or all overrides to restore the platform defaults.
- Reject duplicate bindings instead of silently shadowing another action.
- Store preferences in the current browser origin; no server data or credentials are added.
- Open the same panel through the native `/shortcuts` command.
- Remove global listeners, styles, and DOM nodes cleanly when the plugin unloads.

## Default shortcuts

| Action | macOS | Windows/Linux |
|---|---|---|
| Open Shortcut Center | `Command+Shift+K` | `Ctrl+Shift+K` |
| Focus composer | `Command+Option+F` | `Ctrl+Alt+F` |
| New session | `Command+Option+N` | `Ctrl+Alt+N` |
| Open Settings | `Command+Option+,` | `Ctrl+Alt+,` |
| Previous session | `Command+Option+Up` | `Ctrl+Alt+Up` |
| Next session | `Command+Option+Down` | `Ctrl+Alt+Down` |

## Development

```sh
pnpm install
pnpm run typecheck
pnpm test
pnpm run build
```

## Install into DSH Web

From this repository:

```sh
dsh plugin --profile web add "link:$(pwd)"
dsh --profile web
```

The plugin is a standalone Cordis bundle. Its host half is intentionally empty; the browser half uses the standard DSH client channel, registers a native `settings.section`, and consumes the `sessions`, `commandUi`, `slots`, and `locale` services.

The New Session and Settings actions delegate to the matching visible native UI controls. If DSH changes those labels, the selectors in `src/shortcut/actions.ts` must be updated.

## License and attribution

MIT. The bundle and lifecycle approach was informed by DSH Spotlight; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

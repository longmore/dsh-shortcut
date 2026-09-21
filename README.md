<div align="center">

# ⌨️ DSH Shortcut

**A customizable keyboard shortcut center for DeepSeek Harness Web — navigate, act, and switch sessions without leaving the keyboard.**

[![Language: English](https://img.shields.io/badge/language-English-0b84d8?style=for-the-badge)](README.md)
[![语言：简体中文](https://img.shields.io/badge/语言-简体中文-0b84d8?style=for-the-badge)](README.zh.md)

![Version](https://img.shields.io/badge/version-v0.1.0-f26b38?style=for-the-badge)
[![License: MIT](https://img.shields.io/badge/license-MIT-e6c700?style=for-the-badge)](LICENSE)
![Node.js](https://img.shields.io/badge/node.js-%3E%3D22.19-339933?style=for-the-badge&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?style=for-the-badge&logo=typescript&logoColor=white)
![DSH Web Plugin](https://img.shields.io/badge/DSH-Web_Plugin-6c5ce7?style=for-the-badge)

[✨ Features](#features) · [🖼️ Screenshot](#screenshot) · [⌨️ Default shortcuts](#default-shortcuts) · [🚀 Install](#install-into-dsh-web) · [🛠️ Development](#development) · [📄 License](#license-and-attribution)

</div>

> **Six everyday actions, one native DSH panel** — discover, customize, and restore keyboard shortcuts while keeping every preference local to your browser.

## Features

- Default bindings use `Mod+Key`: Command on macOS and Ctrl on Windows/Linux. Custom bindings may use any modifier combination.
- Open the shortcut center with `Command+K` on macOS or `Ctrl+K` elsewhere.
- Manage every binding from the native DSH Settings → Shortcuts tab, including search.
- Follow DSH's Chinese/English language setting immediately, including an already-open Shortcut Center and status messages.
- Focus the composer, create a session, open Settings, or move between sessions without reaching for the mouse.
- Click any binding in the shortcut center and press a new key combination to rebind it.
- Clear one override or all overrides to restore the platform defaults.
- Reject duplicate bindings instead of silently shadowing another action.
- Store preferences in the current browser origin; no server data or credentials are added.
- Open the same panel through the native `/shortcuts` command.
- Remove global listeners, styles, and DOM nodes cleanly when the plugin unloads.

## Screenshot

![DSH Shortcut settings example](docs/images/dsh-shortcut-settings.png)

## Default shortcuts

| Action | macOS | Windows/Linux |
|---|---|---|
| Open Shortcut Center | `Command+K` | `Ctrl+K` |
| Focus composer | `Command+F` | `Ctrl+F` |
| New session | `Command+N` | `Ctrl+N` |
| Open Settings | `Command+,` | `Ctrl+,` |
| Previous session | `Command+Up` | `Ctrl+Up` |
| Next session | `Command+Down` | `Ctrl+Down` |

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

Version 0.2.0 targets DSH 0.1.6 and later. It injects the individual session controller, command UI, renderer, settings, primitives, and locale modules instead of the removed `@deepseek-ai/dsh-client-runtime` aggregate.

The New Session and Settings actions delegate to the matching visible native UI controls. If DSH changes those labels, the selectors in `src/shortcut/actions.ts` must be updated.

## License and attribution

MIT. The bundle and lifecycle approach was informed by DSH Spotlight; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

import { describe, expect, it } from 'vitest'
import {
  defaultShortcuts,
  findConflict,
  formatShortcut,
  matchesShortcut,
  parseShortcutMap,
  parseShortcutOverrides,
  resolveShortcuts,
  shortcutFromEvent,
} from '../src/shortcut/keyboard.ts'

describe('shortcut keyboard policy', () => {
  it('uses only the platform primary modifier plus one key', () => {
    expect(defaultShortcuts(true).panel).toEqual({
      key: 'k', metaKey: true, ctrlKey: false, altKey: false, shiftKey: false,
    })
    expect(defaultShortcuts(false).panel).toEqual({
      key: 'k', metaKey: false, ctrlKey: true, altKey: false, shiftKey: false,
    })
    for (const binding of Object.values(defaultShortcuts(true))) {
      expect(binding).toMatchObject({ metaKey: true, ctrlKey: false, altKey: false, shiftKey: false })
    }
    for (const binding of Object.values(defaultShortcuts(false))) {
      expect(binding).toMatchObject({ metaKey: false, ctrlKey: true, altKey: false, shiftKey: false })
    }
  })

  it('accepts any modifier combination plus a non-modifier key', () => {
    expect(shortcutFromEvent({ key: 'f', metaKey: false, ctrlKey: false, altKey: false, shiftKey: false })).toBeUndefined()
    expect(shortcutFromEvent({ key: 'Meta', metaKey: true, ctrlKey: false, altKey: false, shiftKey: false })).toBeUndefined()
    expect(shortcutFromEvent({ key: 'F', metaKey: true, ctrlKey: false, altKey: false, shiftKey: false })).toEqual({
      key: 'f', metaKey: true, ctrlKey: false, altKey: false, shiftKey: false,
    })
    expect(shortcutFromEvent({ key: 'f', metaKey: true, ctrlKey: true, altKey: true, shiftKey: true })).toEqual({
      key: 'f', metaKey: true, ctrlKey: true, altKey: true, shiftKey: true,
    })
    expect(shortcutFromEvent({ key: 'F', metaKey: false, ctrlKey: false, altKey: false, shiftKey: true })).toEqual({
      key: 'f', metaKey: false, ctrlKey: false, altKey: false, shiftKey: true,
    })
  })

  it('merges only valid persisted bindings over defaults', () => {
    const defaults = defaultShortcuts(true)
    const parsed = parseShortcutMap({
      panel: { key: 'p', metaKey: true, ctrlKey: false, altKey: false, shiftKey: false },
      settings: { key: 'x' },
    }, defaults)
    expect(parsed.panel.key).toBe('p')
    expect(parsed.settings).toEqual(defaults.settings)
  })

  it('normalizes persisted full maps into sparse user overrides', () => {
    const defaults = defaultShortcuts(true)
    const stored = { ...defaults, panel: { ...defaults.panel, key: 'p' } }
    const overrides = parseShortcutOverrides(stored, defaults)
    expect(Object.keys(overrides)).toEqual(['panel'])
    expect(resolveShortcuts(defaults, overrides).panel.key).toBe('p')
    expect(resolveShortcuts(defaults, overrides).settings).toEqual(defaults.settings)
  })

  it('matches exactly and reports conflicts', () => {
    const bindings = defaultShortcuts(true)
    const proposed = bindings.settings
    expect(matchesShortcut(proposed, bindings.settings)).toBe(true)
    expect(findConflict(bindings, 'panel', proposed)).toBe('settings')
  })

  it('formats platform labels', () => {
    expect(formatShortcut(defaultShortcuts(true).panel, true)).toBe('⌘K')
    expect(formatShortcut(defaultShortcuts(false).panel, false)).toBe('Ctrl+K')
    expect(formatShortcut(defaultShortcuts(true)['previous-session'], true)).toBe('⌘↑')
    expect(formatShortcut(defaultShortcuts(true)['next-session'], true)).toBe('⌘↓')
  })
})

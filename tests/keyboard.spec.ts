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
  it('uses a palette binding that does not collide with Spotlight', () => {
    expect(defaultShortcuts(true).panel).toEqual({
      key: 'k', metaKey: true, ctrlKey: false, altKey: false, shiftKey: true,
    })
    expect(defaultShortcuts(false).panel).toEqual({
      key: 'k', metaKey: false, ctrlKey: true, altKey: false, shiftKey: true,
    })
  })

  it('requires a modifier and a non-modifier key', () => {
    expect(shortcutFromEvent({ key: 'f', metaKey: false, ctrlKey: false, altKey: false, shiftKey: true })).toBeUndefined()
    expect(shortcutFromEvent({ key: 'Meta', metaKey: true, ctrlKey: false, altKey: false, shiftKey: false })).toBeUndefined()
    expect(shortcutFromEvent({ key: 'F', metaKey: true, ctrlKey: false, altKey: true, shiftKey: false })).toEqual({
      key: 'f', metaKey: true, ctrlKey: false, altKey: true, shiftKey: false,
    })
  })

  it('merges only valid persisted bindings over defaults', () => {
    const defaults = defaultShortcuts(true)
    const parsed = parseShortcutMap({
      panel: { key: 'p', metaKey: true, ctrlKey: false, altKey: false, shiftKey: true },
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
    expect(formatShortcut(defaultShortcuts(true).panel, true)).toBe('⇧⌘K')
    expect(formatShortcut(defaultShortcuts(false).panel, false)).toBe('Ctrl+Shift+K')
  })
})

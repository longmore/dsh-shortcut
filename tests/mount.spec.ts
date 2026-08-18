// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mountShortcutCenter } from '../src/shortcut/mount.ts'
import { SHORTCUT_COPY, type ShortcutTranslate } from '../src/shortcut/copy.ts'
import type { ShortcutHost } from '../src/shortcut/host.ts'

describe('shortcut center lifecycle', () => {
  let language: 'zh' | 'en' = 'zh'
  const localeListeners = new Set<() => void>()
  const t: ShortcutTranslate = (key, params) => {
    const dictionary = SHORTCUT_COPY[language] as Record<string, string>
    const template = dictionary[key] ?? key
    return template.replace(/\{(\w+)\}/g, (match: string, name: string) => String(params?.[name] ?? match))
  }
  const mount = () => mountShortcutCenter(host, document, window, t, listener => {
    localeListeners.add(listener)
    return () => { localeListeners.delete(listener) }
  })
  const host: ShortcutHost = {
    sessions: {
      list: { getSnapshot: () => ({ ids: ['a', 'b'], byId: {}, current: 'a' }) },
      open: vi.fn(),
    },
  }

  beforeEach(() => {
    language = 'zh'
    localeListeners.clear()
    document.head.innerHTML = ''
    document.body.innerHTML = ''
    const values = new Map<string, string>()
    const storage: Storage = {
      get length() { return values.size },
      clear: () => { values.clear() },
      getItem: key => values.get(key) ?? null,
      key: index => [...values.keys()][index] ?? null,
      removeItem: key => { values.delete(key) },
      setItem: (key, value) => { values.set(key, value) },
    }
    Object.defineProperty(window, 'localStorage', { value: storage, configurable: true })
    Object.defineProperty(window.navigator, 'platform', { value: 'MacIntel', configurable: true })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('opens from Command-K and disposes all owned DOM', () => {
    const center = mount()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))
    expect(document.querySelector('[data-dsh-shortcut-root]')).not.toBeNull()
    expect(document.getElementById('dsh-shortcut-style')).not.toBeNull()
    center.dispose()
    expect(document.querySelector('[data-dsh-shortcut-root]')).toBeNull()
    expect(document.getElementById('dsh-shortcut-style')).toBeNull()
  })

  it('persists a non-conflicting replacement binding', () => {
    const center = mount()
    center.open()
    document.querySelector<HTMLButtonElement>('[data-dsh-shortcut-binding="focus-composer"]')?.click()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'g', metaKey: true }))
    const stored = JSON.parse(window.localStorage.getItem('dsh.shortcut.bindings.v1') ?? '{}') as {
      'focus-composer'?: { key: string }
    }
    expect(stored['focus-composer']?.key).toBe('g')
    center.dispose()
  })

  it('clears one override and restores its default binding', () => {
    const center = mount()
    center.beginRecording('focus-composer')
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'g', metaKey: true }))
    expect(center.getSnapshot().overridden.has('focus-composer')).toBe(true)

    center.clearOverride('focus-composer')

    expect(center.getSnapshot().overridden.has('focus-composer')).toBe(false)
    expect(center.getSnapshot().bindings['focus-composer'].key).toBe('f')
    expect(window.localStorage.getItem('dsh.shortcut.bindings.v1')).toBeNull()
    center.dispose()
  })

  it('cancels recording with Escape without closing native Settings', () => {
    const center = mount()
    center.open()
    center.beginRecording('settings')
    expect(document.querySelector('[data-dsh-shortcut-status]')?.textContent).toContain('Esc')
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(center.getSnapshot().recording).toBeUndefined()
    expect(center.getSnapshot().message.key).toBe('messageCanceled')
    expect(document.querySelector('[data-dsh-shortcut-root]')).not.toBeNull()
    center.dispose()
  })

  it('keeps the Escape hint after an invalid shortcut attempt', () => {
    const center = mount()
    center.open()
    center.beginRecording('settings')
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }))
    expect(document.querySelector('[data-dsh-shortcut-status]')?.textContent).toContain('Esc')
    expect(center.getSnapshot().recording).toBe('settings')
    center.dispose()
  })

  it('rejects a binding already owned by another action', () => {
    const center = mount()
    center.open()
    document.querySelector<HTMLButtonElement>('[data-dsh-shortcut-binding="focus-composer"]')?.click()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))
    expect(document.querySelector('[data-dsh-shortcut-status]')?.textContent).toContain('冲突')
    expect(window.localStorage.getItem('dsh.shortcut.bindings.v1')).toBeNull()
    center.dispose()
  })

  it('updates an open center immediately when the DSH locale changes', () => {
    const center = mount()
    center.open()
    expect(document.querySelector('[data-dsh-shortcut-modal-title]')?.textContent).toBe('DSH 快捷键中心')

    language = 'en'
    for (const listener of [...localeListeners]) listener()

    expect(document.querySelector('[data-dsh-shortcut-modal-title]')?.textContent).toBe('DSH Shortcut Center')
    expect(document.querySelector('[data-dsh-shortcut-run]')?.textContent).toBe('Run')
    expect(document.querySelector('[data-dsh-shortcut-status]')?.textContent).toContain('Click a shortcut')
    center.dispose()
  })
})

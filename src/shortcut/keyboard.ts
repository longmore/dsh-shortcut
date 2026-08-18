/** Keyboard fields used by shortcut parsing and matching. */
export interface ShortcutEvent {
  key: string
  metaKey: boolean
  ctrlKey: boolean
  altKey: boolean
  shiftKey: boolean
}

/** A persistable exact keyboard shortcut. */
export interface Shortcut extends ShortcutEvent {}

/** Operations owned by the shortcut center. */
export const ACTION_IDS = [
  'panel',
  'focus-composer',
  'new-session',
  'settings',
  'previous-session',
  'next-session',
] as const

/** Stable operation identifier used in browser preferences. */
export type ShortcutActionId = typeof ACTION_IDS[number]

/** Complete shortcut assignment. */
export type ShortcutMap = Record<ShortcutActionId, Shortcut>

/** Browser-persisted user choices; missing actions continue to use defaults. */
export type ShortcutOverrides = Partial<ShortcutMap>

const MODIFIER_KEYS = new Set(['alt', 'control', 'meta', 'shift'])

function normalizedKey(key: string): string {
  return key.length === 1 ? key.toLocaleLowerCase() : key
}

function shortcut(key: string, modifiers: Partial<Omit<Shortcut, 'key'>>): Shortcut {
  return {
    key,
    metaKey: modifiers.metaKey ?? false,
    ctrlKey: modifiers.ctrlKey ?? false,
    altKey: modifiers.altKey ?? false,
    shiftKey: modifiers.shiftKey ?? false,
  }
}

/** Platform defaults avoid Spotlight's Command/Control-K binding. */
export function defaultShortcuts(applePlatform: boolean): ShortcutMap {
  const mod = applePlatform ? { metaKey: true } : { ctrlKey: true }
  return {
    panel: shortcut('k', { ...mod, shiftKey: true }),
    'focus-composer': shortcut('f', { ...mod, altKey: true }),
    'new-session': shortcut('n', { ...mod, altKey: true }),
    settings: shortcut(',', { ...mod, altKey: true }),
    'previous-session': shortcut('ArrowUp', { ...mod, altKey: true }),
    'next-session': shortcut('ArrowDown', { ...mod, altKey: true }),
  }
}

/** Admit a shortcut only when a non-modifier key is combined with a modifier. */
export function shortcutFromEvent(event: ShortcutEvent): Shortcut | undefined {
  const key = normalizedKey(event.key)
  if (key === '' || MODIFIER_KEYS.has(key.toLocaleLowerCase())) return undefined
  if (!event.metaKey && !event.ctrlKey && !event.altKey) return undefined
  return { key, metaKey: event.metaKey, ctrlKey: event.ctrlKey, altKey: event.altKey, shiftKey: event.shiftKey }
}

/** Parse one unknown persisted shortcut. */
export function parseShortcut(value: unknown): Shortcut | undefined {
  if (typeof value !== 'object' || value === null) return undefined
  const candidate = value as Partial<Shortcut>
  if (typeof candidate.key !== 'string'
    || typeof candidate.metaKey !== 'boolean'
    || typeof candidate.ctrlKey !== 'boolean'
    || typeof candidate.altKey !== 'boolean'
    || typeof candidate.shiftKey !== 'boolean') return undefined
  return shortcutFromEvent(candidate as ShortcutEvent)
}

/** Merge valid persisted assignments over the current platform defaults. */
export function parseShortcutMap(value: unknown, defaults: ShortcutMap): ShortcutMap {
  if (typeof value !== 'object' || value === null) return { ...defaults }
  const record = value as Record<string, unknown>
  return Object.fromEntries(ACTION_IDS.map(id => [id, parseShortcut(record[id]) ?? defaults[id]])) as ShortcutMap
}

/** Compare two normalized shortcut assignments. */
export function equalShortcuts(left: Shortcut, right: Shortcut): boolean {
  return matchesShortcut(left, right)
}

/** Keep only valid persisted values that differ from the current platform default. */
export function parseShortcutOverrides(value: unknown, defaults: ShortcutMap): ShortcutOverrides {
  if (typeof value !== 'object' || value === null) return {}
  const record = value as Record<string, unknown>
  return Object.fromEntries(ACTION_IDS.flatMap((id) => {
    const binding = parseShortcut(record[id])
    return binding === undefined || equalShortcuts(binding, defaults[id]) ? [] : [[id, binding]]
  })) as ShortcutOverrides
}

/** Resolve sparse user overrides over the platform defaults. */
export function resolveShortcuts(defaults: ShortcutMap, overrides: ShortcutOverrides): ShortcutMap {
  return Object.fromEntries(ACTION_IDS.map(id => [id, overrides[id] ?? defaults[id]])) as ShortcutMap
}

/** Match an event against one exact assignment. */
export function matchesShortcut(event: ShortcutEvent, binding: Shortcut): boolean {
  return normalizedKey(event.key) === normalizedKey(binding.key)
    && event.metaKey === binding.metaKey
    && event.ctrlKey === binding.ctrlKey
    && event.altKey === binding.altKey
    && event.shiftKey === binding.shiftKey
}

/** Find another operation already using a proposed assignment. */
export function findConflict(
  bindings: ShortcutMap,
  owner: ShortcutActionId,
  proposed: Shortcut,
): ShortcutActionId | undefined {
  return ACTION_IDS.find(id => id !== owner && matchesShortcut(proposed, bindings[id]))
}

/** Compact user-facing label for Apple and non-Apple platforms. */
export function formatShortcut(binding: Shortcut, applePlatform: boolean): string {
  const parts: string[] = []
  if (binding.ctrlKey) parts.push(applePlatform ? '⌃' : 'Ctrl+')
  if (binding.altKey) parts.push(applePlatform ? '⌥' : 'Alt+')
  if (binding.shiftKey) parts.push(applePlatform ? '⇧' : 'Shift+')
  if (binding.metaKey) parts.push(applePlatform ? '⌘' : 'Meta+')
  const key = binding.key === ' '
    ? 'Space'
    : binding.key.length === 1 ? binding.key.toLocaleUpperCase() : binding.key.replace('Arrow', '')
  return `${parts.join('')}${key}`
}

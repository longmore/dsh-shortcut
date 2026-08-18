/** One session row used for keyboard navigation. */
export interface ShortcutSessionSummary {
  id: string
  displayTitle: string
}

/** Current session-list snapshot consumed by the plugin. */
export interface ShortcutSessionList {
  ids: string[]
  byId: Record<string, ShortcutSessionSummary>
  current: string | undefined
}

/** Narrow subset of the DSH client session service. */
export interface ShortcutSessions {
  list: { getSnapshot(): ShortcutSessionList }
  open(id: string): void
}

/** One popup option accepted by the DSH command UI. */
export interface ShortcutSelectOption {
  id: string
  label: string
  detail?: string
}

/** Slash-command contribution accepted by the DSH command UI. */
export interface ShortcutCommandContribution {
  name: string
  description: string
  available(session: unknown): boolean
  ui: {
    kind: 'popupSelect'
    options(session: unknown, signal: AbortSignal): Promise<readonly ShortcutSelectOption[]>
    onSelect(option: ShortcutSelectOption, session: unknown): void
  }
}

/** Narrow subset of the DSH command UI registry. */
export interface ShortcutCommandUi {
  register(contribution: ShortcutCommandContribution): () => void
}

/** Narrow settings-slot registry used to add the native Shortcuts page. */
export interface ShortcutSlots {
  inject(name: 'settings.section', register: () => () => void): void
  register(
    options: {
      name: 'settings.section'
      id: string
      order: number
      label(): string
      locale?: string
      inject(): Record<string, unknown>
    },
    component: (props: never) => unknown,
  ): () => void
}

/** Narrow locale registry used by the settings contribution. */
export interface ShortcutLocale {
  register(namespace: string, dictionaries: Record<'zh' | 'en', Record<string, string>>): () => void
  bind(namespace: string): (key: string, params?: Record<string, string | number>) => string
  subscribe(listener: () => void): () => void
}

/** Host services consumed by browser shortcuts. */
export interface ShortcutHost {
  sessions: ShortcutSessions
}

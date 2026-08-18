import { ACTION_IDS, formatShortcut, type ShortcutActionId } from './keyboard.ts'
import type { ShortcutCenter, ShortcutCenterSnapshot } from './mount.ts'
import { actionCopy, translateMessage, type ShortcutTranslate } from './copy.ts'

declare const require: (id: string) => unknown

interface ReactRuntime {
  createElement(type: unknown, props?: Record<string, unknown> | null, ...children: unknown[]): unknown
  useState<T>(initial: T): [T, (value: T) => void]
  useSyncExternalStore(
    subscribe: (listener: () => void) => () => void,
    getSnapshot: () => ShortcutCenterSnapshot,
  ): ShortcutCenterSnapshot
}

interface PrimitiveRuntime {
  IconEditOutline16: (props: Record<string, unknown>) => unknown
  IconSearchOutline16: (props: Record<string, unknown>) => unknown
  IconTrashOutline16: (props: Record<string, unknown>) => unknown
}

export interface ShortcutSettingsProps {
  center: ShortcutCenter
  applePlatform: boolean
  t: ShortcutTranslate
}

/** Filter the stable action catalog for the Settings search field. */
export function filterShortcutActions(query: string, t: ShortcutTranslate): ShortcutActionId[] {
  const normalized = query.trim().toLocaleLowerCase()
  if (normalized === '') return [...ACTION_IDS]
  return ACTION_IDS.filter(id => {
    const copy = actionCopy(id, t)
    return `${copy.title} ${copy.detail} ${id}`.toLocaleLowerCase().includes(normalized)
  })
}

/** Native DSH Settings section registered through the settings.section slot. */
export function ShortcutSettingsSection(props: ShortcutSettingsProps): unknown {
  const React = require('react') as ReactRuntime
  const icons = require('@deepseek-ai/dsh-client-ui-primitives') as PrimitiveRuntime
  const h = React.createElement
  const [query, setQuery] = React.useState('')
  const state = React.useSyncExternalStore(props.center.subscribe, props.center.getSnapshot)
  const actions = filterShortcutActions(query, props.t)
  const hasOverrides = state.overridden.size > 0

  const rows = actions.map((id) => {
    const copy = actionCopy(id, props.t)
    const recording = state.recording === id
    const overridden = state.overridden.has(id)
    return h('div', { key: id, 'data-dsh-shortcut-settings-row': '', 'data-shortcut-id': id },
      h('div', null,
        h('span', { 'data-dsh-shortcut-title': '' }, copy.title),
        h('span', { 'data-dsh-shortcut-detail': '' }, copy.detail),
      ),
      h('button', {
        type: 'button',
        'data-dsh-shortcut-settings-binding': id,
        'data-recording': String(recording),
        'aria-label': `${props.t('edit')} ${copy.title}`,
        onClick: () => { props.center.beginRecording(id) },
      }, recording ? props.t('recording') : formatShortcut(state.bindings[id], props.applePlatform)),
      h('button', {
        type: 'button',
        'data-dsh-shortcut-icon-button': '',
        'aria-label': `${props.t('edit')} ${copy.title}`,
        title: props.t('edit'),
        onClick: () => { props.center.beginRecording(id) },
      }, h(icons.IconEditOutline16, { size: 16, 'aria-hidden': 'true' })),
      overridden
        ? h('button', {
            type: 'button',
            'data-dsh-shortcut-icon-button': '',
            'data-dsh-shortcut-clear': id,
            'aria-label': `${props.t('clear')} ${copy.title}`,
            title: props.t('clear'),
            onClick: () => { props.center.clearOverride(id) },
          }, h(icons.IconTrashOutline16, { size: 16, 'aria-hidden': 'true' }))
        : h('span', { 'data-dsh-shortcut-icon-placeholder': '', 'aria-hidden': 'true' }),
    )
  })

  return h('section', { 'data-dsh-shortcut-settings': '' },
    h('div', { 'data-dsh-shortcut-settings-toolbar': '' },
      h('label', { 'data-dsh-shortcut-search': '' },
        h(icons.IconSearchOutline16, { size: 16, 'aria-hidden': 'true' }),
        h('span', { 'data-dsh-shortcut-visually-hidden': '' }, props.t('search')),
        h('input', {
          type: 'search',
          value: query,
          placeholder: props.t('search'),
          'aria-label': props.t('search'),
          onChange: (event: { currentTarget: { value: string } }) => { setQuery(event.currentTarget.value) },
        }),
      ),
      h('button', {
        type: 'button',
        'data-dsh-shortcut-clear-all': '',
        disabled: !hasOverrides,
        onClick: () => { props.center.clearAllOverrides() },
      }, props.t('clearAll')),
    ),
    h('div', { 'data-dsh-shortcut-settings-list': '' },
      rows.length > 0 ? rows : h('div', { 'data-dsh-shortcut-settings-empty': '' }, props.t('empty')),
    ),
    h('p', {
      'data-dsh-shortcut-settings-status': '',
      'data-error': String(state.error),
      role: state.error ? 'alert' : 'status',
    }, translateMessage(state.message, props.t)),
  )
}

import { runShortcutAction } from './actions.ts'
import {
  ACTION_IDS,
  defaultShortcuts,
  findConflict,
  formatShortcut,
  matchesShortcut,
  parseShortcutOverrides,
  resolveShortcuts,
  shortcutFromEvent,
  type ShortcutActionId,
  type ShortcutMap,
  type ShortcutOverrides,
} from './keyboard.ts'
import type { ShortcutHost } from './host.ts'
import {
  actionCopy,
  translateMessage,
  type ShortcutMessage,
  type ShortcutTranslate,
} from './copy.ts'

const STYLE_ID = 'dsh-shortcut-style'
const ROOT_ATTRIBUTE = 'data-dsh-shortcut-root'
const STORAGE_KEY = 'dsh.shortcut.bindings.v1'

/** Read-only state consumed by the native Settings page. */
export interface ShortcutCenterSnapshot {
  bindings: ShortcutMap
  overridden: ReadonlySet<ShortcutActionId>
  recording: ShortcutActionId | undefined
  message: ShortcutMessage
  error: boolean
}

/** Shared shortcut controller used by the dispatcher, popup, and Settings tab. */
export interface ShortcutCenter {
  dispose(): void
  open(): void
  getSnapshot(): ShortcutCenterSnapshot
  subscribe(listener: () => void): () => void
  beginRecording(id: ShortcutActionId): void
  clearOverride(id: ShortcutActionId): void
  clearAllOverrides(): void
}

const CSS = `
[data-dsh-shortcut-root] { position: fixed; inset: 0; z-index: 2147483001; display: grid; place-items: center; padding: 20px; background: rgba(8, 10, 16, .48); backdrop-filter: blur(6px); font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; }
[data-dsh-shortcut-panel] { width: min(620px, calc(100vw - 28px)); max-height: min(680px, calc(100vh - 40px)); overflow: hidden; border: 1px solid var(--dsw-alias-border-l1, rgba(255,255,255,.12)); border-radius: 18px; background: var(--dsw-alias-bg-overlay, #17191f); color: var(--dsw-alias-label-primary, #f5f7fb); box-shadow: 0 24px 80px rgba(0,0,0,.42); }
[data-dsh-shortcut-header] { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 18px 20px; border-bottom: 1px solid var(--dsw-alias-border-l1, rgba(255,255,255,.1)); }
[data-dsh-shortcut-header] h2 { margin: 0; font-size: 17px; font-weight: 650; }
[data-dsh-shortcut-header] p { margin: 4px 0 0; color: var(--dsw-alias-label-secondary, #969dab); font-size: 12px; }
[data-dsh-shortcut-close], [data-dsh-shortcut-reset] { border: 0; background: transparent; color: var(--dsw-alias-label-secondary, #a1a7b3); cursor: pointer; font: inherit; }
[data-dsh-shortcut-close] { width: 32px; height: 32px; border-radius: 8px; font-size: 20px; }
[data-dsh-shortcut-close]:hover { background: rgba(255,255,255,.07); color: inherit; }
[data-dsh-shortcut-list] { overflow: auto; max-height: min(500px, calc(100vh - 190px)); padding: 8px; }
[data-dsh-shortcut-row] { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; align-items: center; gap: 10px; min-height: 58px; padding: 8px 10px 8px 12px; border-radius: 11px; }
[data-dsh-shortcut-row]:hover { background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4d6bfe) 10%, transparent); }
[data-dsh-shortcut-title] { display: block; font-size: 14px; font-weight: 620; }
[data-dsh-shortcut-detail] { display: block; margin-top: 3px; color: var(--dsw-alias-label-secondary, #969dab); font-size: 12px; }
[data-dsh-shortcut-run], [data-dsh-shortcut-binding] { border: 1px solid var(--dsw-alias-border-l1, rgba(255,255,255,.14)); border-radius: 8px; background: rgba(255,255,255,.04); color: inherit; cursor: pointer; font: inherit; font-size: 12px; }
[data-dsh-shortcut-run] { padding: 7px 9px; }
[data-dsh-shortcut-binding] { min-width: 92px; padding: 7px 10px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
[data-dsh-shortcut-binding][data-recording="true"] { border-color: var(--dsw-alias-brand-primary, #4d6bfe); color: var(--dsw-alias-brand-primary, #8da2ff); }
[data-dsh-shortcut-footer] { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 43px; padding: 8px 18px; border-top: 1px solid var(--dsw-alias-border-l1, rgba(255,255,255,.08)); color: var(--dsw-alias-label-secondary, #969dab); font-size: 11px; }
[data-dsh-shortcut-status][data-error="true"] { color: var(--dsw-alias-status-danger, #ff7b72); }
[data-dsh-shortcut-reset]:hover { color: inherit; }
[data-dsh-shortcut-settings] { box-sizing: border-box; width: 100%; color: var(--dsw-alias-label-primary, #f5f7fb); }
[data-dsh-shortcut-settings-toolbar] { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
[data-dsh-shortcut-search] { position: relative; flex: 1; color: var(--dsw-alias-label-tertiary, #7f8794); }
[data-dsh-shortcut-search] > svg { pointer-events: none; position: absolute; top: 50%; left: 12px; transform: translateY(-50%); }
[data-dsh-shortcut-search] input { box-sizing: border-box; width: 100%; height: 38px; padding: 0 34px 0 36px; border: 1px solid var(--dsw-alias-border-l2, rgba(255,255,255,.12)); border-radius: 9px; outline: none; background: var(--dsw-alias-bg-layer-1, rgba(255,255,255,.035)); color: inherit; font: inherit; font-size: 13px; }
[data-dsh-shortcut-search] input::placeholder { color: var(--dsw-alias-label-tertiary, #7f8794); }
[data-dsh-shortcut-search] input:focus-visible { border-color: var(--dsw-alias-state-business-primary, #4d6bfe); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary, #4d6bfe) 18%, transparent); }
[data-dsh-shortcut-clear-all] { flex: none; height: 34px; padding: 0 11px; border: 1px solid var(--dsw-alias-border-l2, rgba(255,255,255,.12)); border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary, #a1a7b3); cursor: pointer; font: inherit; font-size: 12px; }
[data-dsh-shortcut-clear-all]:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, rgba(255,255,255,.06)); color: inherit; }
[data-dsh-shortcut-clear-all]:disabled { cursor: default; opacity: .42; }
[data-dsh-shortcut-settings-list] { overflow: hidden; border-top: 1px solid var(--dsw-alias-border-l2, rgba(255,255,255,.1)); border-bottom: 1px solid var(--dsw-alias-border-l2, rgba(255,255,255,.1)); }
[data-dsh-shortcut-settings-row] { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr) auto auto auto; align-items: center; gap: 10px; min-height: 76px; padding: 11px 2px 11px 0; border-bottom: 1px solid var(--dsw-alias-border-l2, rgba(255,255,255,.09)); }
[data-dsh-shortcut-settings-row]:last-child { border-bottom: none; }
[data-dsh-shortcut-settings-row]:hover { background: color-mix(in srgb, var(--dsw-alias-interactive-bg-hover, rgba(255,255,255,.04)) 72%, transparent); }
[data-dsh-shortcut-settings-row] [data-dsh-shortcut-title] { font-size: 14px; font-weight: 620; line-height: 21px; }
[data-dsh-shortcut-settings-row] [data-dsh-shortcut-detail] { margin-top: 1px; font-size: 12px; line-height: 18px; }
[data-dsh-shortcut-settings-binding] { min-width: 0; height: 30px; padding: 0 12px; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 8%, transparent); color: var(--dsw-alias-label-secondary, #b7bbc3); cursor: pointer; font: inherit; font-size: 14px; line-height: 1; letter-spacing: 0; }
[data-dsh-shortcut-settings-binding]:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(255,255,255,.1)); color: var(--dsw-alias-label-primary, #f5f7fb); }
[data-dsh-shortcut-settings-binding][data-recording="true"] { box-shadow: inset 0 0 0 1px var(--dsw-alias-state-business-primary, #4d6bfe); color: var(--dsw-alias-state-business-primary, #8da2ff); }
[data-dsh-shortcut-icon-button] { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 7px; background: transparent; color: var(--dsw-alias-label-tertiary, #8c919a); cursor: pointer; }
[data-dsh-shortcut-icon-button]:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, rgba(255,255,255,.06)); color: var(--dsw-alias-label-primary, #f5f7fb); }
[data-dsh-shortcut-icon-button][data-dsh-shortcut-clear] { margin-left: clamp(48px, 9vw, 220px); }
[data-dsh-shortcut-icon-button]:disabled { cursor: default; opacity: .52; }
[data-dsh-shortcut-settings-status] { min-height: 20px; margin: 10px 4px 0; color: var(--dsw-alias-label-tertiary, #8c919a); font-size: 12px; line-height: 20px; }
[data-dsh-shortcut-settings-status][data-recording="true"] { color: var(--dsw-alias-state-business-primary, #6c8cff); }
[data-dsh-shortcut-settings-status][data-error="true"] { color: var(--dsw-alias-state-error-primary, #ff7b72); }
[data-dsh-shortcut-settings-empty] { padding: 40px 16px; color: var(--dsw-alias-label-tertiary, #8c919a); text-align: center; font-size: 13px; }
[data-dsh-shortcut-visually-hidden] { clip: rect(0 0 0 0); clip-path: inset(50%); position: absolute; width: 1px; height: 1px; overflow: hidden; white-space: nowrap; }
@media (max-width: 720px) { [data-dsh-shortcut-icon-button][data-dsh-shortcut-clear] { margin-left: 18px; } }
@media (max-width: 560px) { [data-dsh-shortcut-row] { grid-template-columns: minmax(0, 1fr) auto; } [data-dsh-shortcut-run] { display: none; } [data-dsh-shortcut-settings-row] { min-height: 72px; } }
@media (prefers-reduced-motion: no-preference) { [data-dsh-shortcut-panel] { animation: dsh-shortcut-in .12s ease-out; } @keyframes dsh-shortcut-in { from { opacity: 0; transform: translateY(-7px) scale(.985); } } }
`

function applePlatform(window: Window): boolean {
  return /Mac|iPhone|iPad/i.test(window.navigator.platform)
}

/** Mount the shortcut center and global keyboard dispatcher. */
export function mountShortcutCenter(
  host: ShortcutHost,
  document: Document,
  window: Window,
  t: ShortcutTranslate,
  subscribeLocale?: (listener: () => void) => () => void,
): ShortcutCenter {
  const isApplePlatform = applePlatform(window)
  const defaults = defaultShortcuts(isApplePlatform)
  let overrides: ShortcutOverrides = {}
  try {
    overrides = parseShortcutOverrides(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null'), defaults)
  } catch {}
  let bindings = resolveShortcuts(defaults, overrides)

  let ownsStyle = false
  if (document.getElementById(STYLE_ID) === null) {
    const style = document.createElement('style')
    style.id = STYLE_ID
    style.textContent = CSS
    document.head.appendChild(style)
    ownsStyle = true
  }

  let root: HTMLElement | undefined
  let previousFocus: HTMLElement | undefined
  let recording: ShortcutActionId | undefined
  let message: ShortcutMessage = { key: 'messageHelp' }
  let error = false
  const listeners = new Set<() => void>()
  let snapshot: ShortcutCenterSnapshot = {
    bindings,
    overridden: new Set(Object.keys(overrides) as ShortcutActionId[]),
    recording,
    message,
    error,
  }

  const publish = (): void => {
    snapshot = {
      bindings,
      overridden: new Set(Object.keys(overrides) as ShortcutActionId[]),
      recording,
      message,
      error,
    }
    for (const listener of [...listeners]) listener()
  }

  const save = (): void => {
    try {
      if (Object.keys(overrides).length === 0) window.localStorage.removeItem(STORAGE_KEY)
      else window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides))
    } catch {}
  }

  const close = (): void => {
    root?.remove()
    root = undefined
    recording = undefined
    if (previousFocus?.isConnected === true) previousFocus.focus({ preventScroll: true })
    previousFocus = undefined
    publish()
  }

  const run = (id: Exclude<ShortcutActionId, 'panel'>): boolean => {
    const succeeded = runShortcutAction(id, host, document)
    if (!succeeded) console.warn(`[dsh-shortcut] action unavailable: ${id}`)
    return succeeded
  }

  const render = (): void => {
    if (root === undefined) return
    const list = root.querySelector<HTMLElement>('[data-dsh-shortcut-list]')
    const status = root.querySelector<HTMLElement>('[data-dsh-shortcut-status]')
    if (list === null || status === null) return
    root.setAttribute('aria-label', t('modalTitle'))
    const modalTitle = root.querySelector<HTMLElement>('[data-dsh-shortcut-modal-title]')
    const modalSubtitle = root.querySelector<HTMLElement>('[data-dsh-shortcut-modal-subtitle]')
    const closeButton = root.querySelector<HTMLElement>('[data-dsh-shortcut-close]')
    const resetButton = root.querySelector<HTMLElement>('[data-dsh-shortcut-reset]')
    if (modalTitle !== null) modalTitle.textContent = t('modalTitle')
    if (modalSubtitle !== null) modalSubtitle.textContent = t('modalSubtitle')
    closeButton?.setAttribute('aria-label', t('modalClose'))
    if (resetButton !== null) resetButton.textContent = t('reset')
    list.textContent = ''
    for (const id of ACTION_IDS) {
      const row = document.createElement('div')
      row.setAttribute('data-dsh-shortcut-row', '')
      const copy = document.createElement('span')
      const title = document.createElement('span')
      title.setAttribute('data-dsh-shortcut-title', '')
      const action = actionCopy(id, t)
      title.textContent = action.title
      const detail = document.createElement('span')
      detail.setAttribute('data-dsh-shortcut-detail', '')
      detail.textContent = action.detail
      copy.append(title, detail)

      const runButton = document.createElement('button')
      runButton.type = 'button'
      runButton.setAttribute('data-dsh-shortcut-run', '')
      runButton.textContent = t('run')
      runButton.addEventListener('click', () => {
        if (id === 'panel') close()
        else {
          close()
          run(id)
        }
      })

      const bindingButton = document.createElement('button')
      bindingButton.type = 'button'
      bindingButton.setAttribute('data-dsh-shortcut-binding', id)
      bindingButton.setAttribute('data-recording', String(recording === id))
      bindingButton.setAttribute('aria-label', `${t('edit')} ${action.title}`)
      bindingButton.textContent = recording === id
        ? t('recording')
        : formatShortcut(bindings[id], applePlatform(window))
      bindingButton.addEventListener('click', () => {
        beginRecording(id)
        root?.querySelector<HTMLElement>(`[data-dsh-shortcut-binding="${id}"]`)?.focus()
      })
      row.append(copy, runButton, bindingButton)
      list.appendChild(row)
    }
    status.textContent = translateMessage(message, t)
    status.setAttribute('data-error', String(error))
  }

  const refresh = (): void => {
    render()
    publish()
  }

  const beginRecording = (id: ShortcutActionId): void => {
    recording = id
    message = { key: 'messageRecording', action: id }
    error = false
    refresh()
  }

  const clearOverride = (id: ShortcutActionId): void => {
    if (overrides[id] === undefined) return
    const next = { ...overrides }
    delete next[id]
    overrides = next
    bindings = resolveShortcuts(defaults, overrides)
    recording = undefined
    message = { key: 'messageCleared', action: id }
    error = false
    save()
    refresh()
  }

  const clearAllOverrides = (): void => {
    overrides = {}
    bindings = resolveShortcuts(defaults, overrides)
    recording = undefined
    message = { key: 'messageClearedAll' }
    error = false
    save()
    refresh()
  }

  const open = (): void => {
    if (root !== undefined) return
    document.querySelector<HTMLElement>(`[${ROOT_ATTRIBUTE}]`)?.remove()
    previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : undefined
    message = { key: 'messageHelp' }
    error = false

    const overlay = document.createElement('div')
    overlay.setAttribute(ROOT_ATTRIBUTE, '')
    overlay.setAttribute('role', 'dialog')
    overlay.setAttribute('aria-modal', 'true')
    overlay.setAttribute('aria-label', t('modalTitle'))
    const panel = document.createElement('section')
    panel.setAttribute('data-dsh-shortcut-panel', '')
    const header = document.createElement('header')
    header.setAttribute('data-dsh-shortcut-header', '')
    const heading = document.createElement('div')
    const title = document.createElement('h2')
    title.setAttribute('data-dsh-shortcut-modal-title', '')
    title.textContent = t('modalTitle')
    const subtitle = document.createElement('p')
    subtitle.setAttribute('data-dsh-shortcut-modal-subtitle', '')
    subtitle.textContent = t('modalSubtitle')
    heading.append(title, subtitle)
    const closeButton = document.createElement('button')
    closeButton.type = 'button'
    closeButton.setAttribute('data-dsh-shortcut-close', '')
    closeButton.setAttribute('aria-label', t('modalClose'))
    closeButton.textContent = '×'
    closeButton.addEventListener('click', close)
    header.append(heading, closeButton)
    const list = document.createElement('div')
    list.setAttribute('data-dsh-shortcut-list', '')
    const footer = document.createElement('footer')
    footer.setAttribute('data-dsh-shortcut-footer', '')
    const status = document.createElement('span')
    status.setAttribute('data-dsh-shortcut-status', '')
    const reset = document.createElement('button')
    reset.type = 'button'
    reset.setAttribute('data-dsh-shortcut-reset', '')
    reset.textContent = t('reset')
    reset.addEventListener('click', clearAllOverrides)
    footer.append(status, reset)
    panel.append(header, list, footer)
    overlay.appendChild(panel)
    overlay.addEventListener('mousedown', event => { if (event.target === overlay) close() })
    document.body.appendChild(overlay)
    root = overlay
    render()
    closeButton.focus({ preventScroll: true })
  }

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && recording !== undefined) {
      event.preventDefault()
      event.stopPropagation()
      recording = undefined
      message = { key: 'messageCanceled' }
      error = false
      refresh()
      return
    }
    if (event.key === 'Escape' && root !== undefined) {
      event.preventDefault()
      event.stopPropagation()
      close()
      return
    }
    if (recording !== undefined) {
      event.preventDefault()
      event.stopPropagation()
      const next = shortcutFromEvent(event)
      if (next === undefined) {
        message = { key: 'messageModifierRequired' }
        error = true
        refresh()
        return
      }
      const conflict = findConflict(bindings, recording, next)
      if (conflict !== undefined) {
        message = { key: 'messageConflict', conflict }
        error = true
        refresh()
        return
      }
      overrides = { ...overrides, [recording]: next }
      bindings = resolveShortcuts(defaults, overrides)
      message = { key: 'messageUpdated', action: recording }
      recording = undefined
      error = false
      save()
      refresh()
      return
    }
    const matched = ACTION_IDS.find(id => matchesShortcut(event, bindings[id]))
    if (matched === undefined) return
    event.preventDefault()
    event.stopPropagation()
    if (matched === 'panel') {
      if (root === undefined) open()
      else close()
      return
    }
    close()
    run(matched)
  }

  window.addEventListener('keydown', onKeyDown, true)
  const disposeLocale = subscribeLocale?.(() => { refresh() })

  return {
    open,
    getSnapshot: () => snapshot,
    subscribe: (listener) => {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    beginRecording,
    clearOverride,
    clearAllOverrides,
    dispose: () => {
      window.removeEventListener('keydown', onKeyDown, true)
      disposeLocale?.()
      close()
      listeners.clear()
      if (ownsStyle) document.getElementById(STYLE_ID)?.remove()
    },
  }
}

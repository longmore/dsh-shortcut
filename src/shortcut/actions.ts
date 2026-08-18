import type { ShortcutActionId } from './keyboard.ts'
import type { ShortcutHost } from './host.ts'

const ACTIONABLE_SELECTOR = 'a[href], button, [role="button"], [role="menuitem"], [role="tab"]'
const NEW_SESSION = /^(?:new (?:chat|session|conversation)|新建(?:会话|对话|聊天))$/i
const SETTINGS = /^(?:settings?|设置)$/i

function labelOf(element: HTMLElement): string {
  return (element.getAttribute('aria-label')
    ?? element.getAttribute('title')
    ?? element.textContent
    ?? '').replace(/\s+/g, ' ').trim()
}

function visible(element: HTMLElement): boolean {
  return element.getAttribute('aria-hidden') !== 'true' && element.getClientRects().length > 0
}

function actionElement(document: Document, pattern: RegExp): HTMLElement | undefined {
  return [...document.querySelectorAll<HTMLElement>(ACTIONABLE_SELECTOR)]
    .find(element => visible(element) && pattern.test(labelOf(element)))
}

function focusComposer(document: Document): boolean {
  const composer = [...document.querySelectorAll<HTMLElement>('textarea, [contenteditable="true"], [role="textbox"]')]
    .find(visible)
  if (composer === undefined) return false
  composer.focus({ preventScroll: true })
  return true
}

function clickAction(document: Document, pattern: RegExp): boolean {
  const element = actionElement(document, pattern)
  if (element === undefined) return false
  element.click()
  return true
}

function moveSession(host: ShortcutHost, delta: -1 | 1): boolean {
  const snapshot = host.sessions.list.getSnapshot()
  if (snapshot.ids.length === 0) return false
  const current = snapshot.current === undefined ? -1 : snapshot.ids.indexOf(snapshot.current)
  const base = current < 0 ? (delta > 0 ? -1 : 0) : current
  const next = (base + delta + snapshot.ids.length) % snapshot.ids.length
  const id = snapshot.ids[next]
  if (id === undefined) return false
  host.sessions.open(id)
  return true
}

/** Execute one shortcut operation against current DSH state. */
export function runShortcutAction(
  id: Exclude<ShortcutActionId, 'panel'>,
  host: ShortcutHost,
  document: Document,
): boolean {
  switch (id) {
    case 'focus-composer': return focusComposer(document)
    case 'new-session': return clickAction(document, NEW_SESSION)
    case 'settings': return clickAction(document, SETTINGS)
    case 'previous-session': return moveSession(host, -1)
    case 'next-session': return moveSession(host, 1)
  }
}

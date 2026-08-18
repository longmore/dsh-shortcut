// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { runShortcutAction } from '../src/shortcut/actions.ts'
import type { ShortcutHost } from '../src/shortcut/host.ts'

function visible(element: Element): void {
  vi.spyOn(element, 'getClientRects').mockReturnValue([{ width: 1, height: 1 }] as unknown as DOMRectList)
}

describe('shortcut actions', () => {
  const open = vi.fn()
  const host: ShortcutHost = {
    sessions: {
      list: { getSnapshot: () => ({ ids: ['a', 'b', 'c'], byId: {}, current: 'b' }) },
      open,
    },
  }

  beforeEach(() => {
    document.body.innerHTML = ''
    open.mockClear()
  })

  it('focuses the visible composer', () => {
    const textarea = document.createElement('textarea')
    visible(textarea)
    document.body.appendChild(textarea)
    expect(runShortcutAction('focus-composer', host, document)).toBe(true)
    expect(document.activeElement).toBe(textarea)
  })

  it('delegates new-session and settings actions to native controls', () => {
    const newSession = document.createElement('button')
    newSession.setAttribute('aria-label', '新建会话')
    const settings = document.createElement('button')
    settings.textContent = 'Settings'
    visible(newSession)
    visible(settings)
    const create = vi.fn()
    const configure = vi.fn()
    newSession.addEventListener('click', create)
    settings.addEventListener('click', configure)
    document.body.append(newSession, settings)
    expect(runShortcutAction('new-session', host, document)).toBe(true)
    expect(runShortcutAction('settings', host, document)).toBe(true)
    expect(create).toHaveBeenCalledOnce()
    expect(configure).toHaveBeenCalledOnce()
  })

  it('cycles sessions in both directions', () => {
    expect(runShortcutAction('previous-session', host, document)).toBe(true)
    expect(runShortcutAction('next-session', host, document)).toBe(true)
    expect(open.mock.calls).toEqual([['a'], ['c']])
  })
})

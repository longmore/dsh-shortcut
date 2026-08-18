// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'
import { Context } from 'cordis'
import * as client from '../src/client/index.ts'

const flush = async (): Promise<void> => {
  await new Promise(resolve => { setTimeout(resolve, 0) })
  await new Promise(resolve => { setTimeout(resolve, 0) })
}

describe('dsh-shortcut client entry', () => {
  it('waits for DSH services, registers /shortcuts, and disposes', async () => {
    const ctx = new Context()
    const fiber = await ctx.plugin(client)
    expect(document.getElementById('dsh-shortcut-style')).toBeNull()

    const sessions = { list: { getSnapshot: () => ({ ids: [], byId: {}, current: undefined }) }, open: vi.fn() }
    const register = vi.fn<(contribution: unknown) => () => void>(() => vi.fn())
    const registerSlot = vi.fn<(options: unknown, component: unknown) => () => void>(() => vi.fn())
    const injectSlot = vi.fn((_name: string, callback: () => () => void) => { callback() })
    const registerLocale = vi.fn(() => vi.fn())
    const bindLocale = vi.fn(() => (key: string) => key === 'nav' ? '快捷键' : key)
    const subscribeLocale = vi.fn(() => vi.fn())
    const removeSessions = ctx.provide('sessions', sessions)
    const removeCommandUi = ctx.provide('commandUi', { register })
    const removeSlots = ctx.provide('slots', { inject: injectSlot, register: registerSlot })
    const removeLocale = ctx.provide('locale', {
      register: registerLocale,
      bind: bindLocale,
      subscribe: subscribeLocale,
    })
    await flush()

    expect(client.name).toBe('dsh-shortcut-client')
    expect(client.inject).toEqual(['sessions', 'commandUi', 'slots', 'locale'])
    expect(document.getElementById('dsh-shortcut-style')).not.toBeNull()
    expect(register).toHaveBeenCalledOnce()
    expect(injectSlot).toHaveBeenCalledWith('settings.section', expect.any(Function))
    expect(registerSlot).toHaveBeenCalledOnce()
    expect(registerSlot.mock.calls[0]?.[0]).toMatchObject({
      name: 'settings.section', id: 'shortcuts', order: 40,
    })

    const contribution = register.mock.calls[0]?.[0] as { name: string, ui: { onSelect(): void } }
    expect(contribution.name).toBe('shortcuts')
    contribution.ui.onSelect()
    expect(document.querySelector('[data-dsh-shortcut-root]')).not.toBeNull()

    await fiber.dispose()
    expect(document.getElementById('dsh-shortcut-style')).toBeNull()
    removeSessions()
    removeCommandUi()
    removeSlots()
    removeLocale()
  })
})

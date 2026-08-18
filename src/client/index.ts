/** DSH Web client entry for the shortcut center. */
import type { Context } from 'cordis'
import { mountShortcutCenter } from '../shortcut/mount.ts'
import { ShortcutSettingsSection } from '../shortcut/settings.ts'
import type {
  ShortcutCommandUi,
  ShortcutHost,
  ShortcutLocale,
  ShortcutSessions,
  ShortcutSlots,
} from '../shortcut/host.ts'
import { SHORTCUT_COPY } from '../shortcut/copy.ts'

/** Cordis client plugin name. */
export const name = 'dsh-shortcut-client'

/** Services required before shortcut handling is mounted. */
export const inject = ['sessions', 'commandUi', 'slots', 'locale']

const LOCALE_NAMESPACE = 'settings.shortcuts'
/** Mount keyboard handling and contribute the `/shortcuts` command. */
export function apply(ctx: Context): void {
  ctx.effect(() => {
    const host: ShortcutHost = { sessions: ctx.get('sessions') as ShortcutSessions }
    const commandUi = ctx.get('commandUi') as ShortcutCommandUi
    const slots = ctx.get('slots') as ShortcutSlots
    const locale = ctx.get('locale') as ShortcutLocale
    const disposeLocale = locale.register(LOCALE_NAMESPACE, SHORTCUT_COPY)
    const t = locale.bind(LOCALE_NAMESPACE)
    const center = mountShortcutCenter(host, document, window, t, locale.subscribe.bind(locale))
    slots.inject('settings.section', () => slots.register({
      name: 'settings.section',
      id: 'shortcuts',
      order: 40,
      label: () => t('nav'),
      locale: LOCALE_NAMESPACE,
      inject: () => ({
        center,
        applePlatform: /Mac|iPhone|iPad/i.test(window.navigator.platform),
        t,
      }),
    }, ShortcutSettingsSection as (props: never) => unknown))
    const disposeCommand = commandUi.register({
      name: 'shortcuts',
      description: '打开快捷键中心 · Open Shortcut Center',
      available: () => true,
      ui: {
        kind: 'popupSelect',
        options: async () => [{ id: 'open', label: t('commandDescription') }],
        onSelect: () => { center.open() },
      },
    })
    return () => {
      disposeCommand()
      disposeLocale()
      center.dispose()
    }
  })
}

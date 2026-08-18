import type { ShortcutActionId } from './keyboard.ts'

export type ShortcutTranslate = (key: string, params?: Record<string, string | number>) => string

export interface ShortcutMessage {
  key: string
  params?: Record<string, string | number>
  action?: ShortcutActionId
  conflict?: ShortcutActionId
}

/** Complete copy catalog owned by the shortcut feature. */
export const SHORTCUT_COPY = {
  zh: {
    nav: '快捷键',
    search: '搜索快捷键',
    edit: '修改',
    clear: '清空覆盖',
    clearAll: '清空全部覆盖',
    recording: '请按快捷键…',
    empty: '没有匹配的快捷键',
    run: '执行',
    reset: '恢复全部默认值',
    modalTitle: 'DSH 快捷键中心',
    modalSubtitle: '快速导航与常用操作，配置保存在当前浏览器',
    modalClose: '关闭快捷键中心',
    messageHelp: '点击快捷键即可重新绑定；Esc 关闭',
    messageRecording: '正在编辑“{action}”：请按新的快捷键，按 Esc 退出',
    messageCleared: '已清空“{action}”的覆盖值',
    messageClearedAll: '已清空全部覆盖值',
    messageCanceled: '已取消快捷键修改',
    messageModifierRequired: '快捷键必须包含至少一个修饰键；按 Esc 退出',
    messageConflict: '与“{conflict}”冲突，请换一个组合；按 Esc 退出',
    messageUpdated: '已更新“{action}”',
    commandDescription: '打开快捷键中心',
    panelTitle: '快捷键中心',
    panelDetail: '打开或关闭快捷键中心',
    focusComposerTitle: '聚焦输入框',
    focusComposerDetail: '把键盘焦点移动到当前会话输入框',
    newSessionTitle: '新建会话',
    newSessionDetail: '触发当前界面的新建会话操作',
    settingsTitle: '打开设置',
    settingsDetail: '打开 DSH 设置面板',
    previousSessionTitle: '上一个会话',
    previousSessionDetail: '按侧栏顺序切换到上一个会话',
    nextSessionTitle: '下一个会话',
    nextSessionDetail: '按侧栏顺序切换到下一个会话',
  },
  en: {
    nav: 'Shortcuts',
    search: 'Search shortcuts',
    edit: 'Edit',
    clear: 'Clear override',
    clearAll: 'Clear all overrides',
    recording: 'Press shortcut…',
    empty: 'No matching shortcuts',
    run: 'Run',
    reset: 'Restore all defaults',
    modalTitle: 'DSH Shortcut Center',
    modalSubtitle: 'Quick navigation and common actions; settings are saved in this browser',
    modalClose: 'Close Shortcut Center',
    messageHelp: 'Click a shortcut to rebind it; press Esc to close',
    messageRecording: 'Editing “{action}”: press a new shortcut or Esc to exit',
    messageCleared: 'Cleared the override for “{action}”',
    messageClearedAll: 'Cleared all overrides',
    messageCanceled: 'Shortcut change canceled',
    messageModifierRequired: 'Shortcuts must include at least one modifier key; press Esc to exit',
    messageConflict: 'Conflicts with “{conflict}”; choose another combination or press Esc to exit',
    messageUpdated: 'Updated “{action}”',
    commandDescription: 'Open Shortcut Center',
    panelTitle: 'Shortcut Center',
    panelDetail: 'Open or close the Shortcut Center',
    focusComposerTitle: 'Focus composer',
    focusComposerDetail: 'Move keyboard focus to the current session composer',
    newSessionTitle: 'New session',
    newSessionDetail: 'Trigger the new-session action in the current interface',
    settingsTitle: 'Open Settings',
    settingsDetail: 'Open DSH Settings',
    previousSessionTitle: 'Previous session',
    previousSessionDetail: 'Switch to the previous session in sidebar order',
    nextSessionTitle: 'Next session',
    nextSessionDetail: 'Switch to the next session in sidebar order',
  },
} satisfies Record<'zh' | 'en', Record<string, string>>

const ACTION_KEYS: Record<ShortcutActionId, { title: string, detail: string }> = {
  panel: { title: 'panelTitle', detail: 'panelDetail' },
  'focus-composer': { title: 'focusComposerTitle', detail: 'focusComposerDetail' },
  'new-session': { title: 'newSessionTitle', detail: 'newSessionDetail' },
  settings: { title: 'settingsTitle', detail: 'settingsDetail' },
  'previous-session': { title: 'previousSessionTitle', detail: 'previousSessionDetail' },
  'next-session': { title: 'nextSessionTitle', detail: 'nextSessionDetail' },
}

export function actionCopy(id: ShortcutActionId, t: ShortcutTranslate): { title: string, detail: string } {
  const keys = ACTION_KEYS[id]
  return { title: t(keys.title), detail: t(keys.detail) }
}

export function translateMessage(message: ShortcutMessage, t: ShortcutTranslate): string {
  const params = { ...message.params }
  if (message.action !== undefined) params.action = actionCopy(message.action, t).title
  if (message.conflict !== undefined) params.conflict = actionCopy(message.conflict, t).title
  return t(message.key, params)
}

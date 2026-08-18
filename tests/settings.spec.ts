import { describe, expect, it } from 'vitest'
import { filterShortcutActions } from '../src/shortcut/settings.ts'
import { SHORTCUT_COPY, type ShortcutTranslate } from '../src/shortcut/copy.ts'

describe('shortcut settings catalog', () => {
  const translate = (language: 'zh' | 'en'): ShortcutTranslate => key => {
    const dictionary = SHORTCUT_COPY[language] as Record<string, string>
    return dictionary[key] ?? key
  }

  it('lists all actions by default and filters by Chinese copy or stable id', () => {
    expect(filterShortcutActions('', translate('zh'))).toHaveLength(6)
    expect(filterShortcutActions('设置', translate('zh'))).toEqual(['settings'])
    expect(filterShortcutActions('previous-session', translate('zh'))).toEqual(['previous-session'])
    expect(filterShortcutActions('不存在', translate('zh'))).toEqual([])
  })

  it('filters against the active English copy', () => {
    expect(filterShortcutActions('settings', translate('en'))).toEqual(['settings'])
    expect(filterShortcutActions('composer', translate('en'))).toEqual(['focus-composer'])
  })
})

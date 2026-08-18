/** Host-side Cordis activation for the browser-only shortcut plugin. */
import type { Context } from 'cordis'
import type { Config } from './config.ts'

/** Apply the host half; all behavior is contributed through the DSH client channel. */
export function apply(_ctx: Context, _config: Config): void {}

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

interface PackageManifest {
  version: string
  dsh?: {
    client?: {
      platform?: string
      inject?: string[]
    }
  }
}

const manifest = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
) as PackageManifest

describe('DSH 0.1.6 client manifest', () => {
  it('uses the current fine-grained client providers', () => {
    expect(manifest.version).toBe('0.2.0')
    expect(manifest.dsh?.client?.platform).toBe('web')
    expect(manifest.dsh?.client?.inject).toEqual(expect.arrayContaining([
      '@deepseek-ai/dsh-api-session-controller',
      '@deepseek-ai/dsh-client-ui-commands',
      '@deepseek-ai/dsh-client-ui-renderer',
      '@deepseek-ai/dsh-client-ui-settings',
      '@deepseek-ai/dsh-client-ui-primitives',
      '@deepseek-ai/dsh-client-locale',
    ]))
  })

  it('does not depend on the removed aggregate client runtime', () => {
    expect(manifest.dsh?.client?.inject).not.toContain('@deepseek-ai/dsh-client-runtime')
  })
})

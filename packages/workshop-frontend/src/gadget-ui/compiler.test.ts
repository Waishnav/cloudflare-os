import { describe, expect, it } from 'vitest'
import { gadgetUiCompilerInternals } from './compiler'

describe('Gadget UI compiler module resolution', () => {
  it('normalizes relative paths without allowing a separate filesystem root', () => {
    expect(gadgetUiCompilerInternals.normalizePath('client/components/../App.tsx'))
      .toBe('client/App.tsx')
  })

  it('resolves source extensions and index modules from the in-memory graph', () => {
    const files = new Map([
      ['client/components/Card.tsx', ''],
      ['client/lib/index.ts', ''],
    ])
    expect(gadgetUiCompilerInternals.resolveSourceImport(
      'client/App.tsx', './components/Card', files,
    )).toBe('client/components/Card.tsx')
    expect(gadgetUiCompilerInternals.resolveSourceImport(
      'client/App.tsx', './lib', files,
    )).toBe('client/lib/index.ts')
  })
})

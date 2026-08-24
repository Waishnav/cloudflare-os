import { describe, expect, it } from 'vitest'
import { GADGET_UI_BASE_CSS, GADGET_UI_MODULE_SOURCE } from '@gadgets/ui/runtime-source'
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

  it('ships platform UI source and styles as local build inputs', () => {
    expect(GADGET_UI_MODULE_SOURCE).toContain('export function Button')
    expect(GADGET_UI_BASE_CSS).toContain('var(--primary)')
    expect(GADGET_UI_BASE_CSS).not.toContain('https://')
  })
})

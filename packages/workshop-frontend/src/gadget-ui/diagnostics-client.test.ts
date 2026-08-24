import { describe, expect, it } from 'vitest'
import { formatTypeDiagnostic } from './diagnostics-client'

describe('Gadget UI diagnostics client', () => {
  it('formats source locations for agent-visible diagnostics', () => {
    expect(formatTypeDiagnostic({
      code: 2322,
      text: 'Type string is not assignable to number.',
      file: 'client/App.tsx',
      line: 4,
      column: 9,
    })).toBe('client/App.tsx:4:9: TS2322: Type string is not assignable to number.')
  })
})

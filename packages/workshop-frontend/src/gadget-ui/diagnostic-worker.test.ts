import { afterEach, describe, expect, it, vi } from 'vitest'
import type { SourceUiBundle } from '@gadgets/workshop-shared/api'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.resetModules()
})

describe('Gadget UI diagnostic worker', () => {
  it('reports semantic TypeScript errors against original Gadget source locations', async () => {
    const posted: any[] = []
    const workerScope: {
      onmessage?: (event: MessageEvent) => void
      postMessage: (message: unknown) => void
    } = {
      postMessage(message) { posted.push(message) },
    }
    vi.stubGlobal('self', workerScope)
    await import('./diagnostic-worker')

    const bundle: SourceUiBundle = {
      kind: 'source-v1',
      runtime: 'react-v1',
      entrypoint: 'client/App.tsx',
      files: [{
        path: 'client/App.tsx',
        content: 'const count: number = "wrong"; export default function App() { return <div>{count}</div>; }',
      }],
      themePolicy: {mode: 'inherit'},
      sourceHash: 'semantic-error',
    }

    workerScope.onmessage?.({data: {id: 7, bundle}} as MessageEvent)
    expect(posted).toHaveLength(1)
    expect(posted[0].ok).toBe(true)
    expect(posted[0].diagnostics).toEqual(expect.arrayContaining([
      expect.objectContaining({
        code: 2322,
        file: 'client/App.tsx',
        line: 1,
      }),
    ]))
  })
})


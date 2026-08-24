import { afterEach, describe, expect, it, vi } from 'vitest'
import type { SourceUiBundle } from '@gadgets/workshop-shared/api'
import {
  compileGadgetUi,
  gadgetUiBuildKey,
  gadgetUiCompilerClientInternals,
} from './compiler-client'

const bundle: SourceUiBundle = {
  kind: 'source-v1',
  runtime: 'react-v1',
  entrypoint: 'client/App.tsx',
  files: [{path: 'client/App.tsx', content: 'export default function App() { return null }'}],
  themePolicy: {mode: 'inherit'},
  sourceHash: 'abc123',
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Gadget UI compiler client', () => {
  it('derives a deterministic build key from source and runtime versions', async () => {
    expect(await gadgetUiBuildKey(bundle)).toBe(await gadgetUiBuildKey(bundle))
    expect(await gadgetUiBuildKey({...bundle, sourceHash: 'different'}))
      .not.toBe(await gadgetUiBuildKey(bundle))
  })

  it('rejects excessively deep relative import graphs before starting a worker', () => {
    const files = Array.from({length: 34}, (_, index) => ({
      path: `client/${index}.ts`,
      content: index < 33 ? `export * from './${index + 1}'` : 'export const end = true',
    }))
    expect(() => gadgetUiCompilerClientInternals.assertImportDepth({
      ...bundle,
      entrypoint: 'client/0.ts',
      files,
    })).toThrow(/import graph exceeds/)
  })

  it('reuses a cached build for unchanged source', async () => {
    const stored = new Map<string, string>()
    vi.stubGlobal('caches', {
      async open() {
        return {
          async match(url: string) {
            const body = stored.get(url)
            return body === undefined
              ? undefined
              : new Response(body, {headers: {'content-type': 'application/json'}})
          },
          async put(url: string, response: Response) {
            stored.set(url, await response.text())
          },
        }
      },
    })

    let postCount = 0
    class FakeWorker {
      onmessage?: (event: MessageEvent) => void
      onerror?: () => void
      postMessage(request: {id: number}) {
        postCount++
        queueMicrotask(() => this.onmessage?.({
          data: {
            id: request.id,
            ok: true,
            result: {jsCode: 'compiled', cssCode: 'styles', diagnostics: []},
          },
        } as MessageEvent))
      }
      terminate() {}
    }
    vi.stubGlobal('Worker', FakeWorker)

    expect((await compileGadgetUi(bundle)).jsCode).toBe('compiled')
    expect((await compileGadgetUi(bundle)).jsCode).toBe('compiled')
    expect(postCount).toBe(1)
  })
})


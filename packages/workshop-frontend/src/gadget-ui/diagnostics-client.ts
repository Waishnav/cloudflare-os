import type { SourceUiBundle } from '@gadgets/workshop-shared/api'
import type { TypeDiagnostic } from './diagnostic-worker'

const TYPECHECK_TIMEOUT_MS = 15_000
const MAX_TYPE_DIAGNOSTICS = 100

type WorkerResponse =
  | {id: number; ok: true; diagnostics: TypeDiagnostic[]}
  | {id: number; ok: false; error: string}

let worker: Worker | undefined
let nextId = 1
const pending = new Map<number, {
  resolve: (diagnostics: TypeDiagnostic[]) => void
  reject: (error: Error) => void
  timer: ReturnType<typeof setTimeout>
}>()

function ensureWorker(): Worker {
  if (worker) return worker
  worker = new Worker(new URL('./diagnostic-worker.ts', import.meta.url), {type: 'module'})
  worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
    const response = event.data
    const request = pending.get(response.id)
    if (!request) return
    pending.delete(response.id)
    clearTimeout(request.timer)
    if (response.ok) request.resolve(response.diagnostics.slice(0, MAX_TYPE_DIAGNOSTICS))
    else request.reject(new Error(response.error))
  }
  worker.onerror = () => {
    const failed = worker
    worker = undefined
    failed?.terminate()
    for (const request of pending.values()) {
      clearTimeout(request.timer)
      request.reject(new Error('Gadget UI diagnostic worker failed.'))
    }
    pending.clear()
  }
  return worker
}

function resetWorker(error: Error): void {
  const failed = worker
  worker = undefined
  failed?.terminate()
  for (const request of pending.values()) {
    clearTimeout(request.timer)
    request.reject(error)
  }
  pending.clear()
}

/** Run TypeScript diagnostics separately from preview compilation so rendering never waits on it. */
export function checkGadgetUiTypes(bundle: SourceUiBundle): Promise<TypeDiagnostic[]> {
  const id = nextId++
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      resetWorker(new Error(`Gadget UI type checking exceeded ${TYPECHECK_TIMEOUT_MS}ms.`))
    }, TYPECHECK_TIMEOUT_MS)
    pending.set(id, {resolve, reject, timer})
    ensureWorker().postMessage({id, bundle})
  })
}

export function formatTypeDiagnostic(diagnostic: TypeDiagnostic): string {
  const location = diagnostic.file
    ? `${diagnostic.file}${diagnostic.line ? `:${diagnostic.line}:${diagnostic.column ?? 1}` : ''}: `
    : ''
  return `${location}TS${diagnostic.code}: ${diagnostic.text}`
}


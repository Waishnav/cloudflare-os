import type { SourceUiBundle } from '@gadgets/workshop-shared/api'
import type { CompiledGadgetUi } from './compiler'

const BUILD_CACHE_NAME = 'gadget-ui-builds-v1'
const BUILD_CACHE_ORIGIN = 'https://gadget-ui-build.invalid/'
const COMPILER_VERSION = 'browser-esbuild-v1'
const UI_RUNTIME_VERSION = 'gadget-ui-v1'
const STYLE_ENGINE_VERSION = 'tailwind-browser-v1'

const MAX_SOURCE_FILES = 128
const MAX_SOURCE_BYTES = 2 * 1024 * 1024
const MAX_IMPORT_DEPTH = 32
const MAX_OUTPUT_BYTES = 4 * 1024 * 1024
const MAX_DIAGNOSTICS = 100
const COMPILE_TIMEOUT_MS = 10_000

type WorkerResponse =
  | { id: number; ok: true; result: CompiledGadgetUi }
  | { id: number; ok: false; error: string }

let worker: Worker | undefined
let nextRequestId = 1
const pending = new Map<number, {
  resolve: (result: CompiledGadgetUi) => void
  reject: (error: Error) => void
  timer: ReturnType<typeof setTimeout>
}>()

function utf8Bytes(value: string): number {
  return new TextEncoder().encode(value).byteLength
}

function normalizePath(path: string): string {
  const parts: string[] = []
  for (const part of path.split('/')) {
    if (!part || part === '.') continue
    if (part === '..') parts.pop()
    else parts.push(part)
  }
  return parts.join('/')
}

function dirname(path: string): string {
  const index = path.lastIndexOf('/')
  return index < 0 ? '' : path.slice(0, index)
}

const SOURCE_EXTENSIONS = ['', '.tsx', '.ts', '.jsx', '.js', '.css', '.json']

function resolveRelativeImport(importer: string, specifier: string, paths: ReadonlySet<string>) {
  const base = normalizePath(`${dirname(importer)}/${specifier}`)
  for (const extension of SOURCE_EXTENSIONS) {
    const path = `${base}${extension}`
    if (paths.has(path)) return path
  }
  for (const extension of SOURCE_EXTENSIONS.slice(1)) {
    const path = `${base}/index${extension}`
    if (paths.has(path)) return path
  }
}

function relativeImports(source: string): string[] {
  const found: string[] = []
  const pattern = /(?:import|export)\s+(?:[^'";]*?\s+from\s+)?['"](\.[^'"]+)['"]|import\(\s*['"](\.[^'"]+)['"]\s*\)/g
  for (const match of source.matchAll(pattern)) found.push(match[1] ?? match[2])
  return found
}

function assertImportDepth(bundle: SourceUiBundle): void {
  const files = new Map(bundle.files.map(file => [file.path, file.content]))
  const paths = new Set(files.keys())
  const visiting = new Set<string>()
  const memo = new Map<string, number>()

  const depth = (path: string): number => {
    const cached = memo.get(path)
    if (cached !== undefined) return cached
    if (visiting.has(path)) return 1
    visiting.add(path)
    let result = 1
    const source = files.get(path) ?? ''
    for (const specifier of relativeImports(source)) {
      const resolved = resolveRelativeImport(path, specifier, paths)
      if (resolved) result = Math.max(result, 1 + depth(resolved))
      if (result > MAX_IMPORT_DEPTH) break
    }
    visiting.delete(path)
    memo.set(path, result)
    return result
  }

  if (depth(bundle.entrypoint) > MAX_IMPORT_DEPTH) {
    throw new Error(`Gadget UI import graph exceeds ${MAX_IMPORT_DEPTH} modules of depth.`)
  }
}

function assertSourceLimits(bundle: SourceUiBundle): void {
  if (bundle.files.length > MAX_SOURCE_FILES) {
    throw new Error(`Gadget UI has too many source files (max ${MAX_SOURCE_FILES}).`)
  }
  const bytes = bundle.files.reduce((sum, file) => sum + utf8Bytes(file.content), 0)
  if (bytes > MAX_SOURCE_BYTES) {
    throw new Error(`Gadget UI source exceeds ${MAX_SOURCE_BYTES} bytes.`)
  }
  assertImportDepth(bundle)
}

function assertOutputLimits(result: CompiledGadgetUi): CompiledGadgetUi {
  const bytes = utf8Bytes(result.jsCode) + utf8Bytes(result.cssCode)
  if (bytes > MAX_OUTPUT_BYTES) {
    throw new Error(`Compiled Gadget UI exceeds ${MAX_OUTPUT_BYTES} bytes.`)
  }
  if (result.diagnostics.length > MAX_DIAGNOSTICS) {
    return {...result, diagnostics: result.diagnostics.slice(0, MAX_DIAGNOSTICS)}
  }
  return result
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
}

export async function gadgetUiBuildKey(bundle: SourceUiBundle): Promise<string> {
  return sha256Hex([
    bundle.sourceHash,
    bundle.runtime,
    COMPILER_VERSION,
    UI_RUNTIME_VERSION,
    STYLE_ENGINE_VERSION,
  ].join(':'))
}

async function readCachedBuild(key: string): Promise<CompiledGadgetUi | undefined> {
  if (!('caches' in globalThis)) return
  try {
    const cache = await caches.open(BUILD_CACHE_NAME)
    const response = await cache.match(`${BUILD_CACHE_ORIGIN}${key}`)
    if (!response) return
    return await response.json() as CompiledGadgetUi
  } catch {
    return
  }
}

async function writeCachedBuild(key: string, result: CompiledGadgetUi): Promise<void> {
  if (!('caches' in globalThis)) return
  try {
    const cache = await caches.open(BUILD_CACHE_NAME)
    await cache.put(
      `${BUILD_CACHE_ORIGIN}${key}`,
      new Response(JSON.stringify(result), {headers: {'content-type': 'application/json'}}),
    )
  } catch {
    // Cache is an optimization. A storage failure must never break preview compilation.
  }
}

function rejectAllPending(error: Error): void {
  for (const request of pending.values()) {
    clearTimeout(request.timer)
    request.reject(error)
  }
  pending.clear()
}

function ensureWorker(): Worker {
  if (worker) return worker
  worker = new Worker(new URL('./compiler-worker.ts', import.meta.url), {type: 'module'})
  worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
    const response = event.data
    const request = pending.get(response.id)
    if (!request) return
    pending.delete(response.id)
    clearTimeout(request.timer)
    if (response.ok) {
      try {
        request.resolve(assertOutputLimits(response.result))
      } catch (error) {
        request.reject(error instanceof Error ? error : new Error(String(error)))
      }
    } else {
      request.reject(new Error(response.error))
    }
  }
  worker.onerror = () => {
    const failed = worker
    worker = undefined
    failed?.terminate()
    rejectAllPending(new Error('Gadget UI compiler worker failed.'))
  }
  return worker
}

function compileInWorker(bundle: SourceUiBundle): Promise<CompiledGadgetUi> {
  const id = nextRequestId++
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      const timedOut = worker
      worker = undefined
      timedOut?.terminate()
      rejectAllPending(new Error(`Gadget UI compilation exceeded ${COMPILE_TIMEOUT_MS}ms.`))
    }, COMPILE_TIMEOUT_MS)
    pending.set(id, {resolve, reject, timer})
    ensureWorker().postMessage({id, bundle})
  })
}

/** Compile a source Gadget in a bounded Worker, reusing a content-addressed browser cache. */
export async function compileGadgetUi(bundle: SourceUiBundle): Promise<CompiledGadgetUi> {
  assertSourceLimits(bundle)
  const key = await gadgetUiBuildKey(bundle)
  const cached = await readCachedBuild(key)
  if (cached) return assertOutputLimits(cached)
  const result = await compileInWorker(bundle)
  await writeCachedBuild(key, result)
  return result
}

export const gadgetUiCompilerClientInternals = {
  assertImportDepth,
  assertSourceLimits,
  gadgetUiBuildKey,
}


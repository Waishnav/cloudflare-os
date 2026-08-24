/// <reference lib="webworker" />

import type { SourceUiBundle } from '@gadgets/workshop-shared/api'
import { compileGadgetUi } from './compiler'

type CompileRequest = {
  id: number
  bundle: SourceUiBundle
}

type CompileResponse =
  | { id: number; ok: true; result: Awaited<ReturnType<typeof compileGadgetUi>> }
  | { id: number; ok: false; error: string }

self.onmessage = async (event: MessageEvent<CompileRequest>) => {
  const { id, bundle } = event.data
  let response: CompileResponse
  try {
    response = {id, ok: true, result: await compileGadgetUi(bundle)}
  } catch (error) {
    response = {
      id,
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    }
  }
  self.postMessage(response)
}


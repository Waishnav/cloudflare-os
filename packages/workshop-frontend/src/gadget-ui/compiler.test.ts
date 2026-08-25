import { describe, expect, it } from 'vitest'
import { build } from 'esbuild'
import { GADGET_UI_BASE_CSS, GADGET_UI_MODULE_SOURCE } from '@gadgets/ui/runtime-source'
import type { SourceUiBundle } from '@gadgets/workshop-shared/api'
import { GADGET_SHADCN_SOURCE_FILES } from '../generated/gadget-shadcn-source'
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

  it('ships vendored shadcn source and Gadget-native styles as local build inputs', () => {
    expect(GADGET_UI_MODULE_SOURCE).toContain('export * from "shadcn/button.tsx"')
    expect(GADGET_SHADCN_SOURCE_FILES['shadcn/button.tsx'])
      .toContain('const buttonVariants = cva(')
    expect(GADGET_SHADCN_SOURCE_FILES['shadcn/button.tsx'])
      .toContain('const Comp = asChild ? Slot.Root : "button"')
    expect(GADGET_SHADCN_SOURCE_FILES['shadcn/dialog.tsx'])
      .toContain('DialogPrimitive.Root data-slot="dialog"')
    expect(GADGET_UI_BASE_CSS).toContain('.g-page')
    expect(GADGET_UI_BASE_CSS).not.toContain('.g-button')
    expect(GADGET_UI_BASE_CSS).not.toContain('https://')
  })

  it('links the complete shadcn module graph with the same virtual compiler plugin', async () => {
    const bundle: SourceUiBundle = {
      kind: 'source-v1',
      runtime: 'react-v1',
      entrypoint: 'client/App.tsx',
      themePolicy: {mode: 'inherit'},
      sourceHash: 'shadcn-link-test',
      files: [{
        path: 'client/App.tsx',
        content: `
          import * as UI from "@gadgets/ui";
          export default function App() {
            return <UI.TooltipProvider><UI.Tooltip><UI.TooltipTrigger asChild>
              <UI.Button>Open</UI.Button>
            </UI.TooltipTrigger><UI.TooltipContent>Ready</UI.TooltipContent></UI.Tooltip></UI.TooltipProvider>;
          }
        `,
      }],
    }
    const files = new Map(bundle.files.map(file => [file.path, file.content]))
    const result = await build({
      entryPoints: ['gadget:bootstrap'],
      bundle: true,
      define: {'process.env.NODE_ENV': '"production"'},
      format: 'iife',
      jsx: 'automatic',
      jsxImportSource: 'react',
      logLevel: 'silent',
      outdir: '/out',
      platform: 'browser',
      target: 'es2022',
      write: false,
      plugins: [gadgetUiCompilerInternals.createGadgetUiPlugin(bundle, files)],
    })
    expect(result.outputFiles.some(file => file.path.endsWith('.js'))).toBe(true)
  })

})

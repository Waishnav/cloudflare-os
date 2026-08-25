import * as esbuild from 'esbuild-wasm'
import ESBUILD_WASM_URL from 'esbuild-wasm/esbuild.wasm?url'
import {
  GADGET_ICONS_MODULE_SOURCE,
  GADGET_NATIVE_UI_MODULE_SOURCE,
  GADGET_UI_BASE_CSS,
  GADGET_UI_MODULE_SOURCE,
} from '@gadgets/ui/runtime-source'
import type { SourceUiBundle } from '@gadgets/workshop-shared/api'
import { GADGET_SHADCN_SOURCE_FILES } from '../generated/gadget-shadcn-source'

export interface GadgetUiDiagnostic {
  text: string
  file?: string
  line?: number
  column?: number
}

export interface CompiledGadgetUi {
  jsCode: string
  cssCode: string
  diagnostics: GadgetUiDiagnostic[]
}

let initializePromise: Promise<void> | undefined

function ensureInitialized(): Promise<void> {
  initializePromise ??= esbuild.initialize({wasmURL: ESBUILD_WASM_URL, worker: false})
  return initializePromise
}

const sourceExtensions = ['', '.tsx', '.ts', '.jsx', '.js', '.css', '.json']

function dirname(path: string): string {
  const index = path.lastIndexOf('/')
  return index < 0 ? '' : path.slice(0, index)
}

function normalizePath(path: string): string {
  const output: string[] = []
  for (const part of path.split('/')) {
    if (!part || part === '.') continue
    if (part === '..') output.pop()
    else output.push(part)
  }
  return output.join('/')
}

function resolveSourceImport(
  importer: string,
  specifier: string,
  files: ReadonlyMap<string, string>,
): string | undefined {
  const base = normalizePath(`${dirname(importer)}/${specifier}`)
  for (const extension of sourceExtensions) {
    const candidate = `${base}${extension}`
    if (files.has(candidate)) return candidate
  }
  for (const extension of sourceExtensions.slice(1)) {
    const candidate = `${base}/index${extension}`
    if (files.has(candidate)) return candidate
  }
}

function loaderFor(path: string): esbuild.Loader {
  if (path.endsWith('.tsx')) return 'tsx'
  if (path.endsWith('.ts')) return 'ts'
  if (path.endsWith('.jsx')) return 'jsx'
  if (path.endsWith('.css')) return 'css'
  if (path.endsWith('.json')) return 'json'
  return 'js'
}

const reactExports = [
  'Children', 'Component', 'Fragment', 'Profiler', 'PureComponent', 'StrictMode', 'Suspense',
  'cloneElement', 'createContext', 'createElement', 'createRef', 'forwardRef', 'isValidElement',
  'lazy', 'memo', 'startTransition', 'use', 'useActionState', 'useCallback', 'useContext',
  'useDebugValue', 'useDeferredValue', 'useEffect', 'useId', 'useImperativeHandle',
  'useInsertionEffect', 'useLayoutEffect', 'useMemo', 'useOptimistic', 'useReducer', 'useRef',
  'useState', 'useSyncExternalStore', 'useTransition', 'version',
] as const

const reactModule = `
const React = globalThis.__gadgetReact.React;
export default React;
${reactExports.map(name => `export const ${name} = React.${name};`).join('\n')}
`

const jsxRuntimeModule = `
const runtime = globalThis.__gadgetReact;
export const Fragment = runtime.Fragment;
export const jsx = runtime.jsx;
export const jsxs = runtime.jsxs;
export const jsxDEV = runtime.jsx;
`

const gadgetRuntimeModule = `
const runtime = globalThis.__gadgetRuntime;
export const gadget = runtime.gadget;
export const RpcTarget = runtime.RpcTarget;
export const RpcStub = runtime.RpcStub;
`

const radixModule = `
const radix = globalThis.__gadgetShadcn.radix;
export const Checkbox = radix.Checkbox;
export const Dialog = radix.Dialog;
export const DropdownMenu = radix.DropdownMenu;
export const Label = radix.Label;
export const Popover = radix.Popover;
export const Progress = radix.Progress;
export const ScrollArea = radix.ScrollArea;
export const Select = radix.Select;
export const Separator = radix.Separator;
export const Slot = radix.Slot;
export const Switch = radix.Switch;
export const Tabs = radix.Tabs;
export const Tooltip = radix.Tooltip;
`

const cvaModule = `export const cva = globalThis.__gadgetShadcn.cva;`
const clsxModule = `export const clsx = globalThis.__gadgetShadcn.clsx;`
const tailwindMergeModule = `export const twMerge = globalThis.__gadgetShadcn.twMerge;`
const lucideModule = `
const icons = globalThis.__gadgetShadcn.icons;
export const CheckIcon = icons.CheckIcon;
export const ChevronDownIcon = icons.ChevronDownIcon;
export const ChevronRight = icons.ChevronRight;
export const ChevronRightIcon = icons.ChevronRightIcon;
export const ChevronUpIcon = icons.ChevronUpIcon;
export const CircleIcon = icons.CircleIcon;
export const MoreHorizontal = icons.MoreHorizontal;
export const XIcon = icons.XIcon;
`

function diagnostics(messages: readonly esbuild.Message[]): GadgetUiDiagnostic[] {
  return messages.map(message => ({
    text: message.text,
    ...(message.location?.file ? {file: message.location.file} : {}),
    ...(message.location?.line !== undefined ? {line: message.location.line} : {}),
    ...(message.location?.column !== undefined ? {column: message.location.column} : {}),
  }))
}

function createGadgetUiPlugin(
  bundle: SourceUiBundle,
  files: ReadonlyMap<string, string>,
): esbuild.Plugin {
  return {
    name: 'gadget-ui-modules',
    setup(build) {
      build.onResolve({filter: /^gadget:bootstrap$/}, () => ({
        path: 'bootstrap',
        namespace: 'platform',
      }))
      build.onResolve({filter: /^gadget:entry$/, namespace: 'platform'}, () => ({
        path: bundle.entrypoint,
        namespace: 'gadget',
      }))
      build.onResolve({filter: /^react$/}, () => ({path: 'react', namespace: 'platform'}))
      build.onResolve({filter: /^react\/(jsx-runtime|jsx-dev-runtime)$/}, args => ({
        path: args.path,
        namespace: 'platform',
      }))
      build.onResolve({filter: /^@gadgets\/runtime$/}, () => ({
        path: '@gadgets/runtime',
        namespace: 'platform',
      }))
      build.onResolve({filter: /^@gadgets\/ui$/}, () => ({
        path: '@gadgets/ui',
        namespace: 'platform',
      }))
      build.onResolve({filter: /^@gadgets\/icons$/}, () => ({
        path: '@gadgets/icons',
        namespace: 'platform',
      }))
      build.onResolve({filter: /^gadget:native-ui$/}, () => ({
        path: 'gadget:native-ui',
        namespace: 'platform',
      }))
      build.onResolve({filter: /^shadcn\//}, args => ({
        path: args.path,
        namespace: 'shadcn',
      }))
      build.onResolve({filter: /^@\/lib\/utils$/}, () => ({
        path: 'shadcn-lib/utils.ts',
        namespace: 'shadcn',
      }))
      build.onResolve({filter: /^@\/registry\/new-york-v4\/ui\/button$/}, () => ({
        path: 'shadcn/button.tsx',
        namespace: 'shadcn',
      }))
      for (const dependency of [
        'radix-ui',
        'class-variance-authority',
        'clsx',
        'tailwind-merge',
        'lucide-react',
      ]) {
        build.onResolve({filter: new RegExp(`^${dependency}$`)}, () => ({
          path: dependency,
          namespace: 'platform-dependency',
        }))
      }
      build.onResolve({filter: /^\./, namespace: 'gadget'}, args => {
        const path = resolveSourceImport(args.importer, args.path, files)
        if (!path) throw new Error(`Cannot resolve ${args.path} from ${args.importer}`)
        return {path, namespace: 'gadget'}
      })
      build.onResolve({filter: /.*/, namespace: 'gadget'}, args => {
        throw new Error(`Unknown Gadget UI dependency: ${args.path}`)
      })

      build.onLoad({filter: /^bootstrap$/, namespace: 'platform'}, () => ({
        contents: `
          import App from "gadget:entry";
          const runtime = globalThis.__gadgetReact;
          const root = document.getElementById("__gadget-root");
          if (!root) throw new Error("Gadget React root is missing.");
          runtime.createRoot(root).render(runtime.React.createElement(App));
        `,
        loader: 'js',
      }))
      build.onLoad({filter: /^react$/, namespace: 'platform'}, () => ({
        contents: reactModule,
        loader: 'js',
      }))
      build.onLoad({filter: /^react\/(jsx-runtime|jsx-dev-runtime)$/, namespace: 'platform'}, () => ({
        contents: jsxRuntimeModule,
        loader: 'js',
      }))
      build.onLoad({filter: /^@gadgets\/runtime$/, namespace: 'platform'}, () => ({
        contents: gadgetRuntimeModule,
        loader: 'js',
      }))
      build.onLoad({filter: /^@gadgets\/ui$/, namespace: 'platform'}, () => ({
        contents: GADGET_UI_MODULE_SOURCE,
        loader: 'js',
      }))
      build.onLoad({filter: /^@gadgets\/icons$/, namespace: 'platform'}, () => ({
        contents: GADGET_ICONS_MODULE_SOURCE,
        loader: 'tsx',
      }))
      build.onLoad({filter: /^gadget:native-ui$/, namespace: 'platform'}, () => ({
        contents: GADGET_NATIVE_UI_MODULE_SOURCE,
        loader: 'tsx',
      }))
      build.onLoad({filter: /.*/, namespace: 'shadcn'}, args => {
        const contents = GADGET_SHADCN_SOURCE_FILES[args.path]
        if (contents === undefined) throw new Error(`Missing vendored shadcn source: ${args.path}`)
        return {contents, loader: loaderFor(args.path)}
      })
      build.onLoad({filter: /^radix-ui$/, namespace: 'platform-dependency'}, () => ({contents: radixModule, loader: 'js'}))
      build.onLoad({filter: /^class-variance-authority$/, namespace: 'platform-dependency'}, () => ({contents: cvaModule, loader: 'js'}))
      build.onLoad({filter: /^clsx$/, namespace: 'platform-dependency'}, () => ({contents: clsxModule, loader: 'js'}))
      build.onLoad({filter: /^tailwind-merge$/, namespace: 'platform-dependency'}, () => ({contents: tailwindMergeModule, loader: 'js'}))
      build.onLoad({filter: /^lucide-react$/, namespace: 'platform-dependency'}, () => ({contents: lucideModule, loader: 'js'}))
      build.onLoad({filter: /.*/, namespace: 'gadget'}, args => {
        const contents = files.get(args.path)
        if (contents === undefined) throw new Error(`Missing Gadget UI source: ${args.path}`)
        return {contents, loader: loaderFor(args.path)}
      })
    },
  }
}

/** Compile one validated source-based Gadget UI entirely in the Workshop browser. */
export async function compileGadgetUi(bundle: SourceUiBundle): Promise<CompiledGadgetUi> {
  await ensureInitialized()

  const files = new Map(bundle.files.map(file => [file.path, file.content]))
  const result = await esbuild.build({
    entryPoints: ['gadget:bootstrap'],
    bundle: true,
    define: {'process.env.NODE_ENV': '"production"'},
    format: 'iife',
    jsx: 'automatic',
    jsxImportSource: 'react',
    logLevel: 'silent',
    outdir: '/out',
    platform: 'browser',
    sourcemap: 'inline',
    target: 'es2022',
    write: false,
    plugins: [createGadgetUiPlugin(bundle, files)],
  })

  const js = result.outputFiles.find(file => file.path.endsWith('.js'))
  const css = result.outputFiles.find(file => file.path.endsWith('.css'))
  if (!js) throw new Error('Gadget UI compiler produced no JavaScript output.')
  return {
    jsCode: js.text,
    cssCode: `${GADGET_UI_BASE_CSS}\n${css?.text ?? ''}`,
    diagnostics: diagnostics(result.warnings),
  }
}

export const gadgetUiCompilerInternals = {createGadgetUiPlugin, normalizePath, resolveSourceImport}

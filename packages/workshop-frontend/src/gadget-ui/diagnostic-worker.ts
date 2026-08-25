/// <reference lib="webworker" />

import ts from 'typescript6'
import type { SourceUiBundle } from '@gadgets/workshop-shared/api'
import { GADGET_TYPESCRIPT_LIBS } from '../generated/gadget-typescript-libs'

type DiagnosticRequest = { id: number; bundle: SourceUiBundle }

export type TypeDiagnostic = {
  text: string
  file?: string
  line?: number
  column?: number
  code: number
}

type DiagnosticResponse =
  | {id: number; ok: true; diagnostics: TypeDiagnostic[]}
  | {id: number; ok: false; error: string}

const PLATFORM_DECLARATIONS = String.raw`
declare module "react" {
  export type ReactNode = any;
  export type ComponentType<P = any> = (props: P) => any;
  export type Dispatch<T> = (value: T) => void;
  export type SetStateAction<T> = T | ((previous: T) => T);
  export function useState<T>(initial: T | (() => T)): [T, Dispatch<SetStateAction<T>>];
  export function useEffect(effect: () => void | (() => void), deps?: readonly unknown[]): void;
  export function useLayoutEffect(effect: () => void | (() => void), deps?: readonly unknown[]): void;
  export function useMemo<T>(factory: () => T, deps: readonly unknown[]): T;
  export function useCallback<T extends (...args: any[]) => any>(callback: T, deps: readonly unknown[]): T;
  export function useRef<T>(initial: T): { current: T };
  export function useId(): string;
  export function createContext<T>(defaultValue: T): any;
  export function useContext<T>(context: any): T;
  export function createElement(...args: any[]): any;
  export const Fragment: any;
  const React: { createElement: typeof createElement; Fragment: any };
  export default React;
}
declare module "react/jsx-runtime" {
  export namespace JSX {
    interface Element {}
    interface IntrinsicElements { [name: string]: any }
  }
  export const Fragment: any;
  export const jsx: any;
  export const jsxs: any;
}
declare module "react/jsx-dev-runtime" {
  export * from "react/jsx-runtime";
  export const jsxDEV: any;
}
declare module "@gadgets/runtime" {
  export const gadget: any;
  export class RpcTarget { [Symbol.dispose]?(): void }
  export type RpcStub<T = any> = T;
}
declare module "@gadgets/ui" {
  export const Page: any;
  export const AppShell: any;
  export const PageHeader: any;
  export const Stack: any;
  export const Grid: any;
  export const Button: any;
  export const buttonVariants: any;
  export const Card: any;
  export const CardHeader: any;
  export const CardTitle: any;
  export const CardAction: any;
  export const CardDescription: any;
  export const CardContent: any;
  export const CardFooter: any;
  export const Badge: any;
  export const badgeVariants: any;
  export const Alert: any;
  export const AlertTitle: any;
  export const AlertDescription: any;
  export const Breadcrumb: any;
  export const BreadcrumbList: any;
  export const BreadcrumbItem: any;
  export const BreadcrumbLink: any;
  export const BreadcrumbPage: any;
  export const BreadcrumbSeparator: any;
  export const BreadcrumbEllipsis: any;
  export const Input: any;
  export const Textarea: any;
  export const Label: any;
  export const Select: any;
  export const SelectContent: any;
  export const SelectGroup: any;
  export const SelectItem: any;
  export const SelectLabel: any;
  export const SelectScrollDownButton: any;
  export const SelectScrollUpButton: any;
  export const SelectSeparator: any;
  export const SelectTrigger: any;
  export const SelectValue: any;
  export const Checkbox: any;
  export const Switch: any;
  export const Dialog: any;
  export const DialogClose: any;
  export const DialogContent: any;
  export const DialogDescription: any;
  export const DialogFooter: any;
  export const DialogHeader: any;
  export const DialogOverlay: any;
  export const DialogPortal: any;
  export const DialogTitle: any;
  export const DialogTrigger: any;
  export const DropdownMenu: any;
  export const DropdownMenuPortal: any;
  export const DropdownMenuTrigger: any;
  export const DropdownMenuContent: any;
  export const DropdownMenuGroup: any;
  export const DropdownMenuLabel: any;
  export const DropdownMenuItem: any;
  export const DropdownMenuCheckboxItem: any;
  export const DropdownMenuRadioGroup: any;
  export const DropdownMenuRadioItem: any;
  export const DropdownMenuSeparator: any;
  export const DropdownMenuShortcut: any;
  export const DropdownMenuSub: any;
  export const DropdownMenuSubTrigger: any;
  export const DropdownMenuSubContent: any;
  export const Popover: any;
  export const PopoverTrigger: any;
  export const PopoverContent: any;
  export const PopoverAnchor: any;
  export const PopoverHeader: any;
  export const PopoverTitle: any;
  export const PopoverDescription: any;
  export const Sheet: any;
  export const SheetTrigger: any;
  export const SheetClose: any;
  export const SheetContent: any;
  export const SheetHeader: any;
  export const SheetFooter: any;
  export const SheetTitle: any;
  export const SheetDescription: any;
  export const Tabs: any;
  export const TabsList: any;
  export const TabsTrigger: any;
  export const TabsContent: any;
  export const tabsListVariants: any;
  export const Tooltip: any;
  export const TooltipTrigger: any;
  export const TooltipContent: any;
  export const TooltipProvider: any;
  export const Separator: any;
  export const ScrollArea: any;
  export const ScrollBar: any;
  export const Table: any;
  export const TableHeader: any;
  export const TableBody: any;
  export const TableFooter: any;
  export const TableHead: any;
  export const TableRow: any;
  export const TableCell: any;
  export const TableCaption: any;
  export const DataTable: any;
  export const EmptyState: any;
  export const Skeleton: any;
  export const Progress: any;
}
declare module "@gadgets/icons" {
  export const Plus: any;
  export const Search: any;
  export const Settings: any;
  export const ChevronRight: any;
  export const X: any;
  export const Check: any;
}
declare module "*.css" { const stylesheet: string; export default stylesheet; }
`;

function normalized(path: string): string {
  return path.startsWith('/') ? path : `/${path}`
}

function createVirtualHost(bundle: SourceUiBundle, options: ts.CompilerOptions): {
  host: ts.CompilerHost
  roots: string[]
} {
  const files = new Map<string, string>()
  for (const file of bundle.files) files.set(normalized(file.path), file.content)
  files.set('/__gadget-platform.d.ts', PLATFORM_DECLARATIONS)
  for (const [name, source] of Object.entries(GADGET_TYPESCRIPT_LIBS)) {
    files.set(`/${name}`, source)
  }

  const host = ts.createCompilerHost(options, true)
  host.getCurrentDirectory = () => '/'
  host.getDefaultLibFileName = () => '/lib.es2022.full.d.ts'
  host.fileExists = fileName => files.has(normalized(fileName))
  host.readFile = fileName => files.get(normalized(fileName))
  host.realpath = fileName => normalized(fileName)
  host.directoryExists = directory => {
    const prefix = `${normalized(directory).replace(/\/$/, '')}/`
    return [...files.keys()].some(path => path.startsWith(prefix))
  }
  host.getDirectories = directory => {
    const prefix = `${normalized(directory).replace(/\/$/, '')}/`
    const found = new Set<string>()
    for (const path of files.keys()) {
      if (!path.startsWith(prefix)) continue
      const rest = path.slice(prefix.length)
      const slash = rest.indexOf('/')
      if (slash > 0) found.add(rest.slice(0, slash))
    }
    return [...found]
  }
  host.getSourceFile = (fileName, languageVersion) => {
    const source = files.get(normalized(fileName))
    if (source === undefined) return undefined
    return ts.createSourceFile(fileName, source, languageVersion, true)
  }
  host.writeFile = () => {}

  const roots = bundle.files
    .filter(file => /\.(?:tsx?|jsx?|json)$/.test(file.path))
    .map(file => normalized(file.path))
  roots.push('/__gadget-platform.d.ts')
  return {host, roots}
}

function serializeDiagnostic(diagnostic: ts.Diagnostic): TypeDiagnostic {
  const result: TypeDiagnostic = {
    text: ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'),
    code: diagnostic.code,
  }
  if (diagnostic.file && diagnostic.start !== undefined) {
    const location = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start)
    result.file = diagnostic.file.fileName.replace(/^\//, '')
    result.line = location.line + 1
    result.column = location.character + 1
  }
  return result
}

function check(bundle: SourceUiBundle): TypeDiagnostic[] {
  const options: ts.CompilerOptions = {
    allowJs: true,
    checkJs: false,
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    noEmit: true,
    resolveJsonModule: true,
    skipLibCheck: true,
    strict: true,
    target: ts.ScriptTarget.ES2022,
  }
  const {host, roots} = createVirtualHost(bundle, options)
  const program = ts.createProgram(roots, options, host)
  return ts.getPreEmitDiagnostics(program)
    .filter(diagnostic => !diagnostic.file || diagnostic.file.fileName.startsWith('/client/'))
    .map(serializeDiagnostic)
}

self.onmessage = (event: MessageEvent<DiagnosticRequest>) => {
  const {id, bundle} = event.data
  let response: DiagnosticResponse
  try {
    response = {id, ok: true, diagnostics: check(bundle)}
  } catch (error) {
    response = {id, ok: false, error: error instanceof Error ? error.message : String(error)}
  }
  self.postMessage(response)
}

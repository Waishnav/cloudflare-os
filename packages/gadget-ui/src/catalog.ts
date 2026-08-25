/** Whether a UI catalog entry is a stable platform primitive or copy-owned application block. */
export type GadgetUiCatalogKind = "primitive" | "block";

/** Searchable agent-facing description of one generated-app UI capability. */
export interface GadgetUiCatalogEntry {
  /** Stable identifier used by `describeUi`. */
  id: string;
  /** Primitive imports stay platform-owned; block examples are copied into Gadget source. */
  kind: GadgetUiCatalogKind;
  /** Human/model-readable one-line purpose. */
  summary: string;
  /** Terms used for lightweight catalog search. */
  tags: string[];
  /** Concise usage example or copyable block source. */
  example: string;
  /** Provenance for stable primitives exposed by the platform. */
  source?: "shadcn/new-york-v4" | "gadget-native";
}

/** Curated UI vocabulary exposed to agents on demand. */
export const GADGET_UI_CATALOG: readonly GadgetUiCatalogEntry[] = [
  {id: "Page", kind: "primitive", source: "gadget-native", summary: "Full-page application surface with theme-aware defaults.", tags: ["layout", "page", "screen"], example: `import {Page, PageHeader} from "@gadgets/ui";\n<Page><PageHeader title="Customers" /></Page>`},
  {id: "AppShell", kind: "primitive", source: "gadget-native", summary: "Responsive sidebar + main-content application shell.", tags: ["layout", "sidebar", "admin", "navigation"], example: `import {AppShell} from "@gadgets/ui";\n<AppShell sidebar={<nav>...</nav>}>...</AppShell>`},
  {id: "Button", kind: "primitive", source: "shadcn/new-york-v4", summary: "Official shadcn Button with CVA variants and Radix Slot composition.", tags: ["button", "action", "form", "shadcn"], example: `import {Button} from "@gadgets/ui";\n<Button variant="outline" size="sm" onClick={save}>Save</Button>`},
  {id: "Card", kind: "primitive", source: "shadcn/new-york-v4", summary: "Official shadcn Card composition including CardAction, CardHeader, CardTitle, CardDescription, CardContent, and CardFooter.", tags: ["card", "panel", "metric", "dashboard", "shadcn"], example: `import {Card, CardHeader, CardTitle, CardContent} from "@gadgets/ui";\n<Card><CardHeader><CardTitle>ARR</CardTitle></CardHeader><CardContent>$2.4M</CardContent></Card>`},
  {id: "DataTable", kind: "primitive", summary: "Responsive semantic table driven by columns and row objects.", tags: ["table", "data", "crud", "admin", "list"], example: `import {DataTable} from "@gadgets/ui";\n<DataTable columns={[{key:"name",label:"Name"}]} data={rows} onRowClick={setSelected} />`},
  {id: "Dialog", kind: "primitive", source: "shadcn/new-york-v4", summary: "Official shadcn/Radix Dialog composition with trigger, portal, overlay, content, header/footer, title, description, and close primitives.", tags: ["dialog", "modal", "overlay", "form", "shadcn", "radix"], example: `import {Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle} from "@gadgets/ui";\n<Dialog><DialogTrigger asChild><Button>Edit</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Edit customer</DialogTitle></DialogHeader>...</DialogContent></Dialog>`},
  {id: "Select", kind: "primitive", source: "shadcn/new-york-v4", summary: "Official shadcn/Radix Select composition; use SelectTrigger, SelectValue, SelectContent, and SelectItem rather than a native select element.", tags: ["form", "select", "dropdown", "shadcn", "radix"], example: `import {Select, SelectTrigger, SelectValue, SelectContent, SelectItem} from "@gadgets/ui";\n<Select value={value} onValueChange={setValue}><SelectTrigger><SelectValue placeholder="Choose" /></SelectTrigger><SelectContent><SelectItem value="one">One</SelectItem></SelectContent></Select>`},
  {id: "Sheet", kind: "primitive", source: "shadcn/new-york-v4", summary: "Official shadcn Sheet built on Radix Dialog with top/right/bottom/left side panels.", tags: ["sheet", "drawer", "panel", "overlay", "mobile", "shadcn", "radix"], example: `import {Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle} from "@gadgets/ui";\n<Sheet><SheetTrigger asChild><Button>Open</Button></SheetTrigger><SheetContent side="right"><SheetHeader><SheetTitle>Details</SheetTitle></SheetHeader>...</SheetContent></Sheet>`},
  {id: "Tabs", kind: "primitive", source: "shadcn/new-york-v4", summary: "Official shadcn/Radix Tabs with default and line list variants and horizontal/vertical orientation.", tags: ["tabs", "navigation", "sections", "shadcn", "radix"], example: `import {Tabs, TabsList, TabsTrigger, TabsContent} from "@gadgets/ui";\n<Tabs defaultValue="details"><TabsList><TabsTrigger value="details">Details</TabsTrigger></TabsList><TabsContent value="details">...</TabsContent></Tabs>`},
  {id: "DropdownMenu", kind: "primitive", source: "shadcn/new-york-v4", summary: "Official shadcn/Radix DropdownMenu with items, checkbox/radio items, groups, submenus, labels, separators, and shortcuts.", tags: ["menu", "dropdown", "actions", "context", "shadcn", "radix"], example: `import {DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem} from "@gadgets/ui";\n<DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline">Actions</Button></DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem onSelect={edit}>Edit</DropdownMenuItem></DropdownMenuContent></DropdownMenu>`},
  {id: "Popover", kind: "primitive", source: "shadcn/new-york-v4", summary: "Official shadcn/Radix Popover with trigger, anchor, content, title, and description helpers.", tags: ["popover", "overlay", "picker", "floating", "shadcn", "radix"], example: `import {Popover, PopoverTrigger, PopoverContent} from "@gadgets/ui";\n<Popover><PopoverTrigger asChild><Button variant="outline">Open</Button></PopoverTrigger><PopoverContent>...</PopoverContent></Popover>`},
  {id: "Tooltip", kind: "primitive", source: "shadcn/new-york-v4", summary: "Official shadcn/Radix Tooltip composition with provider, trigger, content, and arrow.", tags: ["tooltip", "hint", "help", "hover", "shadcn", "radix"], example: `import {Tooltip, TooltipTrigger, TooltipContent, TooltipProvider} from "@gadgets/ui";\n<TooltipProvider><Tooltip><TooltipTrigger asChild><Button size="icon">?</Button></TooltipTrigger><TooltipContent>Help</TooltipContent></Tooltip></TooltipProvider>`},
  {id: "Breadcrumb", kind: "primitive", source: "shadcn/new-york-v4", summary: "Official shadcn Breadcrumb composition with list, item, link, page, separator, and ellipsis primitives.", tags: ["breadcrumb", "navigation", "hierarchy", "shadcn"], example: `import {Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator} from "@gadgets/ui";`},
  {id: "ScrollArea", kind: "primitive", source: "shadcn/new-york-v4", summary: "Official shadcn/Radix ScrollArea with themed vertical or horizontal scrollbars.", tags: ["scroll", "overflow", "list", "panel", "shadcn", "radix"], example: `import {ScrollArea} from "@gadgets/ui";\n<ScrollArea className="h-72">...</ScrollArea>`},
  {id: "Separator", kind: "primitive", source: "shadcn/new-york-v4", summary: "Official shadcn/Radix horizontal or vertical Separator.", tags: ["separator", "divider", "layout", "shadcn", "radix"], example: `import {Separator} from "@gadgets/ui";\n<Separator />`},
  {id: "Alert", kind: "primitive", source: "shadcn/new-york-v4", summary: "Official shadcn Alert with default/destructive variants, title, and description.", tags: ["alert", "warning", "error", "notice", "feedback", "shadcn"], example: `import {Alert, AlertTitle, AlertDescription} from "@gadgets/ui";\n<Alert><AlertTitle>Heads up</AlertTitle><AlertDescription>...</AlertDescription></Alert>`},
  {id: "FormControls", kind: "primitive", source: "shadcn/new-york-v4", summary: "Official shadcn Input, Textarea, Label, Checkbox, Switch, and Select primitives.", tags: ["form", "input", "label", "select", "checkbox", "switch", "shadcn"], example: `import {Input, Textarea, Label, Checkbox, Switch} from "@gadgets/ui";`},
  {id: "Feedback", kind: "primitive", source: "shadcn/new-york-v4", summary: "Official shadcn Badge, Skeleton, and Progress plus the Gadget-native EmptyState helper.", tags: ["status", "loading", "empty", "badge", "progress", "shadcn"], example: `import {Badge, EmptyState, Skeleton, Progress} from "@gadgets/ui";`},
  {id: "admin-shell", kind: "block", summary: "Starter shell for internal CRUD/admin applications with sidebar navigation and a page header.", tags: ["admin", "internal", "sidebar", "crud"], example: `import {AppShell, PageHeader, Stack} from "@gadgets/ui";\nexport function AdminShell({children}) {\n  return <AppShell sidebar={<nav><strong>Operations</strong><p>Dashboard</p><p>Records</p></nav>}>\n    <PageHeader title="Operations" description="Internal workspace" />\n    <Stack>{children}</Stack>\n  </AppShell>;\n}`},
  {id: "analytics-dashboard", kind: "block", summary: "Responsive KPI-card and data-table dashboard starting point.", tags: ["dashboard", "analytics", "metrics", "chart", "table"], example: `import {Page, PageHeader, Grid, Card, CardHeader, CardTitle, CardContent, DataTable} from "@gadgets/ui";\nexport function Dashboard({metrics, rows, columns}) {\n  return <Page><PageHeader title="Dashboard" /><Grid>{metrics.map(m => <Card key={m.label}><CardHeader><CardTitle>{m.label}</CardTitle></CardHeader><CardContent>{m.value}</CardContent></Card>)}</Grid><DataTable columns={columns} data={rows} /></Page>;\n}`},
  {id: "crud-management", kind: "block", summary: "List + create/edit dialog pattern for internal records.", tags: ["crud", "table", "form", "dialog", "internal"], example: `Use PageHeader actions with Button, a DataTable for records, and a controlled Dialog containing Input/Select fields. Keep server mutations behind gadget RPC methods.`},
  {id: "master-detail", kind: "block", summary: "Selectable list/table with a detail panel for the active record.", tags: ["master", "detail", "inbox", "crm", "table"], example: `Use AppShell or Grid: DataTable on the left, Card detail content on the right. Store only selected row id in client state; load durable data through gadget RPC.`},
  {id: "form-page", kind: "block", summary: "Single-record edit/create page with grouped fields and explicit save/cancel actions.", tags: ["form", "edit", "create", "settings"], example: `Compose Page + PageHeader + Card + Stack + Input/Select/Textarea + Button. Keep validation messages next to their fields.`},
  {id: "inbox", kind: "block", summary: "Inbox/queue layout with a compact item list and reading/action pane.", tags: ["inbox", "queue", "email", "tickets", "master-detail"], example: `Compose AppShell with a scrollable list in the sidebar and Card-based detail pane. Use Badge for unread/status state.`},
];

/** Find catalog entries using a bounded token match over ids, summaries, and tags. */
export function searchGadgetUiCatalog(query: string, limit = 8): GadgetUiCatalogEntry[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 8);
  return GADGET_UI_CATALOG
    .map(entry => {
      const haystack = `${entry.id} ${entry.summary} ${entry.tags.join(" ")}`.toLowerCase();
      return {entry, score: terms.reduce((score, term) => score + (haystack.includes(term) ? 1 : 0), 0)};
    })
    .filter(result => terms.length === 0 || result.score > 0)
    .sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id))
    .slice(0, Math.max(1, Math.min(20, limit)))
    .map(result => result.entry);
}

/** Get one UI catalog entry by stable id, case-insensitively. */
export function getGadgetUiCatalogEntry(id: string): GadgetUiCatalogEntry | undefined {
  const normalized = id.toLowerCase();
  return GADGET_UI_CATALOG.find(entry => entry.id.toLowerCase() === normalized);
}

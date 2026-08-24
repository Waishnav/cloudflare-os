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
}

/** Curated UI vocabulary exposed to agents on demand. */
export const GADGET_UI_CATALOG: readonly GadgetUiCatalogEntry[] = [
  {id: "Page", kind: "primitive", summary: "Full-page application surface with theme-aware defaults.", tags: ["layout", "page", "screen"], example: `import {Page, PageHeader} from "@gadgets/ui";\n<Page><PageHeader title="Customers" /></Page>`},
  {id: "AppShell", kind: "primitive", summary: "Responsive sidebar + main-content application shell.", tags: ["layout", "sidebar", "admin", "navigation"], example: `import {AppShell} from "@gadgets/ui";\n<AppShell sidebar={<nav>...</nav>}>...</AppShell>`},
  {id: "Button", kind: "primitive", summary: "Accessible themed action button with default, secondary, outline, ghost, and destructive variants.", tags: ["button", "action", "form"], example: `import {Button} from "@gadgets/ui";\n<Button variant="default" onClick={save}>Save</Button>`},
  {id: "Card", kind: "primitive", summary: "Theme-aware content container with header/title/content/footer helpers.", tags: ["card", "panel", "metric", "dashboard"], example: `import {Card, CardHeader, CardTitle, CardContent} from "@gadgets/ui";\n<Card><CardHeader><CardTitle>ARR</CardTitle></CardHeader><CardContent>$2.4M</CardContent></Card>`},
  {id: "DataTable", kind: "primitive", summary: "Responsive semantic table driven by columns and row objects.", tags: ["table", "data", "crud", "admin", "list"], example: `import {DataTable} from "@gadgets/ui";\n<DataTable columns={[{key:"name",label:"Name"}]} data={rows} onRowClick={setSelected} />`},
  {id: "Dialog", kind: "primitive", summary: "Controlled modal dialog using the browser's native dialog behavior.", tags: ["dialog", "modal", "overlay", "form"], example: `import {Dialog} from "@gadgets/ui";\n<Dialog open={open} onOpenChange={setOpen} title="Edit customer">...</Dialog>`},
  {id: "FormControls", kind: "primitive", summary: "Theme-aware Input, Textarea, Select, Checkbox, and Switch controls.", tags: ["form", "input", "select", "checkbox", "switch"], example: `import {Input, Select, Switch} from "@gadgets/ui";`},
  {id: "Feedback", kind: "primitive", summary: "Badge, EmptyState, Skeleton, and Progress primitives for statuses/loading.", tags: ["status", "loading", "empty", "badge", "progress"], example: `import {Badge, EmptyState, Skeleton, Progress} from "@gadgets/ui";`},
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

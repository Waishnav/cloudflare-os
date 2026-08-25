/**
 * Entry module exposed to generated Gadgets as `@gadgets/ui`.
 *
 * Core primitives are the vendored official shadcn/new-york-v4 sources. Gadget-native helpers
 * remain separate so they can evolve without pretending to be upstream shadcn components.
 */
export const GADGET_UI_MODULE_SOURCE = String.raw`
export * from "shadcn/alert.tsx";
export * from "shadcn/button.tsx";
export * from "shadcn/card.tsx";
export * from "shadcn/badge.tsx";
export * from "shadcn/breadcrumb.tsx";
export * from "shadcn/input.tsx";
export * from "shadcn/textarea.tsx";
export * from "shadcn/label.tsx";
export * from "shadcn/checkbox.tsx";
export * from "shadcn/switch.tsx";
export * from "shadcn/select.tsx";
export * from "shadcn/dialog.tsx";
export * from "shadcn/dropdown-menu.tsx";
export * from "shadcn/popover.tsx";
export * from "shadcn/sheet.tsx";
export * from "shadcn/tabs.tsx";
export * from "shadcn/tooltip.tsx";
export * from "shadcn/separator.tsx";
export * from "shadcn/scroll-area.tsx";
export * from "shadcn/table.tsx";
export * from "shadcn/skeleton.tsx";
export * from "shadcn/progress.tsx";
export * from "gadget:native-ui";
`;

/** Gadget-specific application helpers; these are intentionally not presented as shadcn source. */
export const GADGET_NATIVE_UI_MODULE_SOURCE = String.raw`
import React from "react";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "shadcn/table.tsx";

const cx = (...values) => values.filter(Boolean).join(" ");

export function Page({className = "", children, ...props}) {
  return <main className={cx("g-page", className)} {...props}>{children}</main>;
}

export function AppShell({sidebar, children, className = ""}) {
  return <div className={cx("g-app-shell", className)}>
    {sidebar ? <aside className="g-sidebar">{sidebar}</aside> : null}
    <main className="g-app-main">{children}</main>
  </div>;
}

export function PageHeader({title, description, actions, className = ""}) {
  return <header className={cx("g-page-header", className)}>
    <div><h1>{title}</h1>{description ? <p>{description}</p> : null}</div>
    {actions ? <div className="g-page-actions">{actions}</div> : null}
  </header>;
}

export function Stack({gap = 3, className = "", children, ...props}) {
  return <div className={cx("g-stack", className)} style={{"--g-gap": gap}} {...props}>{children}</div>;
}

export function Grid({min = 240, gap = 3, className = "", children, ...props}) {
  return <div className={cx("g-grid", className)}
    style={{"--g-grid-min": min + "px", "--g-gap": gap}} {...props}>{children}</div>;
}

export function DataTable({columns, data, empty = "No results", onRowClick}) {
  return <Table>
    <TableHeader><TableRow>{columns.map(column => <TableHead key={column.key}>{column.label}</TableHead>)}</TableRow></TableHeader>
    <TableBody>{data.length === 0
      ? <TableRow><TableCell colSpan={columns.length}><EmptyState>{empty}</EmptyState></TableCell></TableRow>
      : data.map((row, index) => <TableRow key={row.id ?? index}
          className={onRowClick ? "cursor-pointer" : ""}
          onClick={() => onRowClick?.(row)}>
          {columns.map(column => <TableCell key={column.key}>
            {column.render ? column.render(row) : row[column.key]}
          </TableCell>)}
        </TableRow>)}</TableBody>
  </Table>;
}

export function EmptyState({className = "", ...props}) {
  return <div className={cx("g-empty", className)} {...props} />;
}
`;

/** Base styles only for Gadget-native helpers; shadcn primitives are styled by Tailwind classes. */
export const GADGET_UI_BASE_CSS = String.raw`
*{box-sizing:border-box}html,body,#__gadget-root{min-height:100%;margin:0}
body{background:var(--background);color:var(--foreground);font:calc(14px * var(--density,1))/1.5 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
button,input,textarea,select{font:inherit}button{color:inherit}
.g-page{min-height:100vh;padding:24px;background:var(--background);color:var(--foreground)}
.g-app-shell{min-height:100vh;display:grid;grid-template-columns:minmax(180px,240px) 1fr}.g-sidebar{padding:16px;border-right:1px solid var(--sidebar-border);background:var(--sidebar);color:var(--sidebar-foreground)}.g-app-main{min-width:0;padding:24px}
.g-page-header{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:24px}.g-page-header h1{margin:0;font-size:24px;line-height:1.2}.g-page-header p{margin:6px 0 0;color:var(--muted-foreground)}.g-page-actions{display:flex;gap:8px;align-items:center}
.g-stack{display:flex;flex-direction:column;gap:calc(var(--g-gap,3) * 4px)}.g-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,var(--g-grid-min,240px)),1fr));gap:calc(var(--g-gap,3) * 4px)}
.g-empty{padding:28px;text-align:center;color:var(--muted-foreground)}
@media(max-width:720px){.g-page,.g-app-main{padding:16px}.g-app-shell{grid-template-columns:1fr}.g-sidebar{border-right:0;border-bottom:1px solid var(--sidebar-border)}.g-page-header{flex-direction:column}.g-page-actions{width:100%}}
`;

/** Small platform-owned icon module for Gadget-specific examples; shadcn uses its own Lucide icons. */
export const GADGET_ICONS_MODULE_SOURCE = String.raw`
import React from "react";
const Icon = ({children, size=18, ...props}) => <svg viewBox="0 0 24 24" width={size} height={size}
  fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
  aria-hidden="true" {...props}>{children}</svg>;
export const Plus = (props) => <Icon {...props}><path d="M12 5v14M5 12h14" /></Icon>;
export const Search = (props) => <Icon {...props}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" /></Icon>;
export const Settings = (props) => <Icon {...props}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6 1.7 1.7 0 0 0 10 3V2.8h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" /></Icon>;
export const ChevronRight = (props) => <Icon {...props}><path d="m9 18 6-6-6-6" /></Icon>;
export const X = (props) => <Icon {...props}><path d="M18 6 6 18M6 6l12 12" /></Icon>;
export const Check = (props) => <Icon {...props}><path d="m5 12 4 4L19 6" /></Icon>;
`;

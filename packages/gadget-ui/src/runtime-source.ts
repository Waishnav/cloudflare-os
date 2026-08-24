/**
 * Platform-owned source for the `@gadgets/ui` module compiled into source-based Gadget UIs.
 * Keeping this as source lets the browser compiler tree-shake unused primitives.
 */
export const GADGET_UI_MODULE_SOURCE = String.raw`
import React, {useEffect, useRef} from "react";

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

export function Button({variant = "default", size = "md", className = "", ...props}) {
  return <button className={cx("g-button", "g-button--" + variant, "g-button--" + size, className)} {...props} />;
}

export function Card({className = "", ...props}) {
  return <section className={cx("g-card", className)} {...props} />;
}
export function CardHeader({className = "", ...props}) {
  return <div className={cx("g-card-header", className)} {...props} />;
}
export function CardTitle({className = "", ...props}) {
  return <h2 className={cx("g-card-title", className)} {...props} />;
}
export function CardDescription({className = "", ...props}) {
  return <p className={cx("g-card-description", className)} {...props} />;
}
export function CardContent({className = "", ...props}) {
  return <div className={cx("g-card-content", className)} {...props} />;
}
export function CardFooter({className = "", ...props}) {
  return <div className={cx("g-card-footer", className)} {...props} />;
}

export function Badge({variant = "secondary", className = "", ...props}) {
  return <span className={cx("g-badge", "g-badge--" + variant, className)} {...props} />;
}

export function Input({className = "", ...props}) {
  return <input className={cx("g-input", className)} {...props} />;
}
export function Textarea({className = "", ...props}) {
  return <textarea className={cx("g-input", "g-textarea", className)} {...props} />;
}
export function Select({className = "", ...props}) {
  return <select className={cx("g-input", "g-select", className)} {...props} />;
}
export function Checkbox({className = "", ...props}) {
  return <input type="checkbox" className={cx("g-checkbox", className)} {...props} />;
}

export function Switch({checked, onChange, className = "", ...props}) {
  return <button type="button" role="switch" aria-checked={!!checked}
    className={cx("g-switch", checked && "g-switch--checked", className)}
    onClick={(event) => onChange?.(!checked, event)} {...props}><span /></button>;
}

export function Dialog({open, onOpenChange, title, description, children}) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return <dialog ref={ref} className="g-dialog" onClose={() => onOpenChange?.(false)}>
    <div className="g-dialog-head">
      <div><h2>{title}</h2>{description ? <p>{description}</p> : null}</div>
      <Button variant="ghost" size="sm" aria-label="Close" onClick={() => onOpenChange?.(false)}>×</Button>
    </div>
    <div className="g-dialog-content">{children}</div>
  </dialog>;
}

export function Table({className = "", ...props}) {
  return <div className="g-table-wrap"><table className={cx("g-table", className)} {...props} /></div>;
}

export function DataTable({columns, data, empty = "No results", onRowClick}) {
  return <Table>
    <thead><tr>{columns.map(column => <th key={column.key}>{column.label}</th>)}</tr></thead>
    <tbody>{data.length === 0
      ? <tr><td colSpan={columns.length}><EmptyState>{empty}</EmptyState></td></tr>
      : data.map((row, index) => <tr key={row.id ?? index}
          className={onRowClick ? "g-table-row--clickable" : ""}
          onClick={() => onRowClick?.(row)}>
          {columns.map(column => <td key={column.key}>
            {column.render ? column.render(row) : row[column.key]}
          </td>)}
        </tr>)}</tbody>
  </Table>;
}

export function EmptyState({className = "", ...props}) {
  return <div className={cx("g-empty", className)} {...props} />;
}

export function Skeleton({className = "", ...props}) {
  return <div className={cx("g-skeleton", className)} aria-hidden="true" {...props} />;
}

export function Progress({value = 0, max = 100, className = "", ...props}) {
  const percentage = Math.max(0, Math.min(100, max ? value / max * 100 : 0));
  return <div className={cx("g-progress", className)} role="progressbar"
    aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} {...props}>
    <span style={{width: percentage + "%"}} />
  </div>;
}
`;

/** Base styles for `@gadgets/ui`; colors are exclusively semantic Gadget theme variables. */
export const GADGET_UI_BASE_CSS = String.raw`
*{box-sizing:border-box}html,body,#__gadget-root{min-height:100%;margin:0}
body{background:var(--background);color:var(--foreground);font:calc(14px * var(--density,1))/1.5 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
button,input,textarea,select{font:inherit}button{color:inherit}.g-page{min-height:100vh;padding:24px;background:var(--background);color:var(--foreground)}
.g-app-shell{min-height:100vh;display:grid;grid-template-columns:minmax(180px,240px) 1fr}.g-sidebar{padding:16px;border-right:1px solid var(--sidebar-border);background:var(--sidebar);color:var(--sidebar-foreground)}.g-app-main{min-width:0;padding:24px}
.g-page-header{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:24px}.g-page-header h1{margin:0;font-size:24px;line-height:1.2}.g-page-header p,.g-card-description,.g-dialog-head p{margin:6px 0 0;color:var(--muted-foreground)}.g-page-actions{display:flex;gap:8px;align-items:center}
.g-stack{display:flex;flex-direction:column;gap:calc(var(--g-gap,3) * 4px)}.g-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,var(--g-grid-min,240px)),1fr));gap:calc(var(--g-gap,3) * 4px)}
.g-button{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1px solid transparent;border-radius:var(--radius);font-weight:600;cursor:pointer;transition:background .15s,border-color .15s,opacity .15s}.g-button:disabled{opacity:.5;cursor:not-allowed}.g-button--md{height:38px;padding:0 14px}.g-button--sm{height:32px;padding:0 10px;font-size:12px}.g-button--lg{height:44px;padding:0 18px}.g-button--default{background:var(--primary);color:var(--primary-foreground)}.g-button--secondary{background:var(--secondary);color:var(--secondary-foreground)}.g-button--outline{background:transparent;border-color:var(--border)}.g-button--ghost{background:transparent}.g-button--destructive{background:var(--destructive);color:#fff}.g-button:hover:not(:disabled){filter:brightness(.96)}
.g-card{border:1px solid var(--border);background:var(--card);color:var(--card-foreground);border-radius:calc(var(--radius) + 2px);overflow:hidden}.g-card-header,.g-card-content,.g-card-footer{padding:16px 18px}.g-card-header{padding-bottom:8px}.g-card-title{margin:0;font-size:16px}.g-card-footer{border-top:1px solid var(--border);display:flex;gap:8px}.g-badge{display:inline-flex;align-items:center;border-radius:999px;padding:2px 8px;font-size:12px;font-weight:600}.g-badge--secondary{background:var(--secondary);color:var(--secondary-foreground)}.g-badge--default{background:var(--primary);color:var(--primary-foreground)}.g-badge--destructive{background:var(--destructive);color:#fff}
.g-input{width:100%;min-height:38px;border:1px solid var(--input);border-radius:var(--radius);background:var(--background);color:var(--foreground);padding:8px 11px;outline:none}.g-input:focus{border-color:var(--ring);box-shadow:0 0 0 2px color-mix(in srgb,var(--ring) 22%,transparent)}.g-textarea{min-height:88px;resize:vertical}.g-checkbox{accent-color:var(--primary)}
.g-switch{position:relative;width:38px;height:22px;padding:2px;border:0;border-radius:999px;background:var(--muted);cursor:pointer}.g-switch span{display:block;width:18px;height:18px;border-radius:50%;background:var(--background);transition:transform .15s}.g-switch--checked{background:var(--primary)}.g-switch--checked span{transform:translateX(16px)}
.g-dialog{width:min(520px,calc(100vw - 32px));padding:0;border:1px solid var(--border);border-radius:calc(var(--radius) + 4px);background:var(--popover);color:var(--popover-foreground);box-shadow:0 24px 60px #0004}.g-dialog::backdrop{background:#0008}.g-dialog-head{display:flex;justify-content:space-between;gap:16px;padding:18px;border-bottom:1px solid var(--border)}.g-dialog-head h2{margin:0;font-size:18px}.g-dialog-content{padding:18px}
.g-table-wrap{width:100%;overflow:auto;border:1px solid var(--border);border-radius:var(--radius)}.g-table{width:100%;border-collapse:collapse;background:var(--card)}.g-table th,.g-table td{padding:10px 12px;text-align:left;border-bottom:1px solid var(--border);white-space:nowrap}.g-table th{font-size:12px;color:var(--muted-foreground);background:var(--muted);font-weight:600}.g-table tbody tr:last-child td{border-bottom:0}.g-table-row--clickable{cursor:pointer}.g-table-row--clickable:hover{background:var(--accent)}
.g-empty{padding:28px;text-align:center;color:var(--muted-foreground)}.g-skeleton{height:18px;border-radius:var(--radius);background:linear-gradient(90deg,var(--muted),var(--secondary),var(--muted));background-size:200% 100%;animation:g-shimmer 1.2s infinite}.g-progress{height:8px;overflow:hidden;border-radius:999px;background:var(--muted)}.g-progress span{display:block;height:100%;background:var(--primary)}@keyframes g-shimmer{to{background-position:-200% 0}}
@media(max-width:720px){.g-page,.g-app-main{padding:16px}.g-app-shell{grid-template-columns:1fr}.g-sidebar{border-right:0;border-bottom:1px solid var(--sidebar-border)}.g-page-header{flex-direction:column}.g-page-actions{width:100%}}
`;

/** Small platform-owned icon module; icons inherit current text color. */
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

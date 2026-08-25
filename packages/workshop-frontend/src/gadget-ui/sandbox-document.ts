import CAPNWEB_BUNDLE from 'capnweb?raw'
import {
  gadgetAppearanceCssVariables,
  type GadgetAppearance,
} from '@gadgets/workshop-shared/theme'
import GADGET_REACT_RUNTIME from '../generated/gadget-react-runtime'
import { GADGET_SHADCN_ANIMATION_CSS } from '../generated/gadget-shadcn-source'
import TAILWIND_BROWSER from '@tailwindcss/browser?raw'

const CAPNWEB_BUNDLE_ANNOTATED = `//# sourceURL=jsrpc.js\n${CAPNWEB_BUNDLE}`

const INJECTED_CODE_PREFIX = String.raw`//# sourceURL=client.js
import { RpcTarget, RpcStub, newMessagePortRpcSession } from "data:text/javascript;charset=utf-8;base64,${btoa(CAPNWEB_BUNDLE_ANNOTATED)}";

let gadget;
{
  let {port1, port2} = new MessageChannel();
  window.parent.postMessage("handshake", "*", [port2]);
  gadget = newMessagePortRpcSession(port1);
}
globalThis.__gadgetRuntime = { gadget, RpcTarget, RpcStub };

for (let level of ['debug', 'info', 'log', 'warn', 'error']) {
  let original = console[level];
  console[level] = (...args) => {
    original.apply(console, args);
    try {
      let message = args.map(arg => {
        if (typeof arg === 'string') return arg;
        try { return JSON.stringify(arg); }
        catch { return String(arg); }
      });
      window.parent.postMessage({ type: 'console', level, message }, '*');
    } catch {}
  };
}

const blockedOpen = () => {
  console.error('window.open() is disabled in Gadget UIs. Use a link with target="_blank" instead.');
  return null;
};
window.open = blockedOpen;
globalThis.open = blockedOpen;
try {
  Window.prototype.open = blockedOpen;
} catch {}

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    window.parent.postMessage({ type: 'escape' }, '*');
  }
}, true);

window.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const anchor = event.target.closest('a[href][target]');
  if (!anchor || anchor.target.toLowerCase() !== '_blank') return;
  const rel = new Set((anchor.getAttribute('rel') || '').split(/\s+/).filter(Boolean));
  rel.add('noopener');
  anchor.setAttribute('rel', Array.from(rel).join(' '));
}, true);

window.addEventListener('error', (event) => {
  window.parent.postMessage({
    type: 'console',
    level: 'error',
    message: ['Uncaught', event.error?.stack || event.message],
  }, '*');
});
window.addEventListener('unhandledrejection', (event) => {
  let reason = event.reason;
  window.parent.postMessage({
    type: 'console',
    level: 'error',
    message: ['Unhandled promise rejection:', reason?.stack || String(reason)],
  }, '*');
});

window.addEventListener('message', (event) => {
  if (event.source !== window.parent || event.data?.type !== 'gadget-theme') return;
  const variables = event.data.variables;
  if (!variables || typeof variables !== 'object') return;
  document.documentElement.dataset.mode = event.data.mode === 'dark' ? 'dark' : 'light';
  document.documentElement.style.colorScheme = event.data.mode === 'dark' ? 'dark' : 'light';
  for (const [name, value] of Object.entries(variables)) {
    if (/^--[a-z0-9-]+$/.test(name) && typeof value === 'string') {
      document.documentElement.style.setProperty(name, value);
    }
  }
});
`;

export interface GadgetSandboxDocument {
  jsCode: string
  cssCode?: string
  react?: boolean
  tailwind?: boolean
  appearance?: GadgetAppearance
}

const TAILWIND_THEME_CSS = String.raw`
@import "tailwindcss";
${GADGET_SHADCN_ANIMATION_CSS}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4);
  --color-chart-5: var(--chart-5);
  --color-sidebar: var(--sidebar);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-ring: var(--sidebar-ring);
  --radius-sm: calc(var(--radius) * 0.6);
  --radius-md: calc(var(--radius) * 0.8);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) * 1.4);
}

@layer base {
  * { @apply border-border outline-ring/50; }
  body { @apply bg-background text-foreground; }
}
`;

/** Build the opaque-origin HTML document used by both legacy and compiled Gadget UIs. */
export function createGadgetSandboxDocument(input: GadgetSandboxDocument): string {
  const appCode = `${INJECTED_CODE_PREFIX}\n${input.react ? GADGET_REACT_RUNTIME : ''}\n${input.jsCode}`
  const root = input.react ? '<div id="__gadget-root"></div>' : ''
  const style = input.cssCode ? `<style>${input.cssCode.replaceAll('</style', '<\\/style')}</style>` : ''
  const tailwindStyle = input.tailwind
    ? `<style type="text/tailwindcss">${TAILWIND_THEME_CSS}</style>`
    : ''
  const tailwindScript = input.tailwind
    ? `<script src="data:text/javascript;charset=utf-8,${encodeURIComponent(TAILWIND_BROWSER)}"></script>`
    : ''
  const variables = input.appearance ? gadgetAppearanceCssVariables(input.appearance) : {}
  const themeStyle = Object.entries(variables).map(([name, value]) => `${name}:${value}`).join(';')
  const mode = input.appearance?.mode ?? 'light'
  return `<!DOCTYPE html>
<html data-mode="${mode}" style="color-scheme:${mode};${themeStyle}">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; frame-src 'none'; script-src data: 'unsafe-inline'; style-src data: 'unsafe-inline'; img-src data:; media-src data:; object-src 'none'; base-uri 'none'; form-action 'none'; connect-src 'none';">
  ${style}
  ${tailwindStyle}
  ${tailwindScript}
</head>
<body>
  ${root}
  <script type="module" src="data:text/javascript;charset=utf-8,${encodeURIComponent(appCode)}"></script>
</body>
</html>`.trim()
}

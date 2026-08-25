# Vendored shadcn/ui source

The files under `src/shadcn/` and `src/shadcn-lib/` are copied from the official
`shadcn-ui/ui` repository's `apps/v4/registry/new-york-v4` registry.

- Upstream repository: https://github.com/shadcn-ui/ui
- Upstream commit: `ee628d75dea87325735fafa7c54f5d7d7edb8774`
- Style: `new-york-v4`
- License: MIT

Vendored component files in this snapshot:

`alert`, `badge`, `breadcrumb`, `button`, `card`, `checkbox`, `dialog`, `dropdown-menu`, `input`,
`label`, `popover`, `progress`, `scroll-area`, `select`, `separator`, `sheet`, `skeleton`, `switch`,
`table`, `tabs`, `textarea`, and `tooltip`, plus the upstream `lib/utils.ts` implementation of
`cn()`.

The corresponding platform support runtime pins the dependencies used by these sources:
`radix-ui@1.4.3`, `class-variance-authority@0.7.1`, `lucide-react@0.474.0`, `clsx@2.1.1`,
`tailwind-merge@3.6.0`, and `tw-animate-css@1.4.0`.

These files intentionally preserve the upstream component source and imports. The Workshop
compiler resolves their dependencies from pinned platform support code; Gadgets do not receive
arbitrary npm/install authority.

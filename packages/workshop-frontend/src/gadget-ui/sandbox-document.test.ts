import { describe, expect, it } from 'vitest'
import { DEFAULT_GADGET_THEME } from '@gadgets/workshop-shared/theme'
import { createGadgetSandboxDocument } from './sandbox-document'

describe('Gadget sandbox document', () => {
  it('keeps the legacy network-denying CSP', () => {
    const html = createGadgetSandboxDocument({jsCode: 'document.body.textContent = "ok"'})
    expect(html).toContain("connect-src 'none'")
    expect(html).toContain("frame-src 'none'")
  })

  it('injects the platform React runtime and root only for React UIs', () => {
    const legacy = createGadgetSandboxDocument({jsCode: 'void 0'})
    const react = createGadgetSandboxDocument({jsCode: 'void 0', cssCode: '.x{}', react: true})
    expect(legacy).not.toContain('__gadget-root')
    expect(react).toContain('id="__gadget-root"')
    expect(react).toContain('.x{}')
    expect(react).toContain('__gadgetReact')
  })

  it('injects semantic theme variables without changing the sandbox CSP', () => {
    const html = createGadgetSandboxDocument({
      jsCode: 'void 0',
      react: true,
      appearance: {mode: 'dark', theme: DEFAULT_GADGET_THEME},
    })
    expect(html).toContain('data-mode="dark"')
    expect(html).toContain(`--background:${DEFAULT_GADGET_THEME.dark.background}`)
    expect(html).toContain("connect-src 'none'")
  })

  it('injects the pinned Tailwind browser engine without allowing remote scripts', () => {
    const html = createGadgetSandboxDocument({
      jsCode: 'void 0',
      react: true,
      tailwind: true,
      appearance: {mode: 'light', theme: DEFAULT_GADGET_THEME},
    })
    expect(html).toContain('type="text/tailwindcss"')
    expect(html).toContain('--color-background: var(--background)')
    expect(html).toContain('data:text/javascript;charset=utf-8,')
    expect(html).not.toContain('https://cdn.tailwindcss.com')
    expect(html).toContain("script-src data: 'unsafe-inline'")
    expect(html).toContain("connect-src 'none'")
  })
})

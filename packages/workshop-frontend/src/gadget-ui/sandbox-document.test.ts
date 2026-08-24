import { describe, expect, it } from 'vitest'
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
})

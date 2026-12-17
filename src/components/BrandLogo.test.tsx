// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { Mark } from './BrandLogo'

let container: HTMLDivElement
let root: Root
beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  container = document.createElement('div'); document.body.append(container); root = createRoot(container)
})
afterEach(async () => { await act(async () => root.unmount()); container.remove() })

describe('Brand logo variants', () => {
  it('adaptive logo carries a dark-on-light and a white-on-dark artwork', async () => {
    await act(async () => root.render(<Mark variant="adaptive" />))
    const onLight = container.querySelector<HTMLImageElement>('.brand-logo-on-light')!
    const onDark = container.querySelector<HTMLImageElement>('.brand-logo-on-dark')!
    expect(onLight.src).toContain('/loggggooooo-nobg.svg')
    expect(onLight.alt).toBe('Ophanim')
    expect(onDark.src).toContain('/logo-white-nobg.svg')
    expect(onDark.alt).toBe('')
    expect(onDark.getAttribute('aria-hidden')).toBe('true')
  })
  it('onDark logo is the white-text artwork only', async () => {
    await act(async () => root.render(<Mark variant="onDark" />))
    const images = container.querySelectorAll('img')
    expect(images).toHaveLength(1)
    expect(images[0].src).toContain('/logo-white-nobg.svg')
    expect(images[0].alt).toBe('Ophanim')
  })
  it('default logo stays the single dark artwork', async () => {
    await act(async () => root.render(<Mark />))
    const images = container.querySelectorAll('img')
    expect(images).toHaveLength(1)
    expect(images[0].src).toContain('/loggggooooo-nobg.svg')
  })
})

// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppShell } from '../components/PortalShell'
import { ThemeProvider } from '../components/ThemeProvider'
import { demoWorkspace } from '../data/demo'
import { PORTAL_THEME_KEY } from '../lib/theme'

let container: HTMLDivElement
let root: Root
beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  localStorage.clear()
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })))
  container = document.createElement('div'); document.body.append(container); root = createRoot(container)
})
afterEach(async () => { await act(async () => root.unmount()); container.remove(); vi.unstubAllGlobals(); document.body.style.overflow = ''; delete document.documentElement.dataset.theme })
async function renderShell() {
  await act(async () => root.render(<ThemeProvider><MemoryRouter><AppShell mode="demo" workspace={demoWorkspace} onSignOut={() => {}} onRefresh={() => {}} busy={false}><p>Review workspace</p></AppShell></MemoryRouter></ThemeProvider>))
}
function control(label: string) { return container.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)! }

describe('Portal appearance and navigation', () => {
  it('persists the chosen appearance after reopening the workspace', async () => {
    await renderShell()
    await act(async () => control('Switch to dark theme').click())
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem(PORTAL_THEME_KEY)).toBe('dark')
    await act(async () => root.unmount()); root = createRoot(container); await renderShell()
    expect(control('Switch to light theme')).toBeTruthy()
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
  it('moves focus into notifications and restores the trigger on Escape', async () => {
    await renderShell()
    const trigger = container.querySelector<HTMLButtonElement>('.notification-button')!
    await act(async () => trigger.click())
    expect(container.querySelector('.notification-popover')?.contains(document.activeElement)).toBe(true)
    await act(async () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })))
    expect(container.querySelector('.notification-popover')).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })
  it('signs out without forwarding the click event as the exit message', async () => {
    const onSignOut = vi.fn()
    await act(async () => root.render(<ThemeProvider><MemoryRouter><AppShell mode="live" workspace={demoWorkspace} onSignOut={onSignOut} onRefresh={() => {}} busy={false}><p>Review workspace</p></AppShell></MemoryRouter></ThemeProvider>))
    await act(async () => control('Sign out').click())
    expect(onSignOut).toHaveBeenCalledTimes(1)
    expect(onSignOut.mock.calls[0][0]).toBeUndefined()
  })
  it('isolates the mobile drawer and restores scrolling and focus when dismissed', async () => {
    await renderShell()
    await act(async () => control('Open all navigation').click())
    expect(container.querySelector('main')?.hasAttribute('inert')).toBe(true)
    expect(container.querySelector('[role="dialog"][aria-modal="true"]')).toBeTruthy()
    expect(document.body.style.overflow).toBe('hidden')
    await act(async () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })))
    expect(container.querySelector('main')?.hasAttribute('inert')).toBe(false)
    expect(document.body.style.overflow).toBe('')
    expect(document.activeElement).toBe(control('Open navigation'))
  })
})

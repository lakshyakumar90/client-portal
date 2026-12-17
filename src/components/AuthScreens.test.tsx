// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AuthScreen } from './AuthScreens'

let container: HTMLDivElement
let root: Root
beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  localStorage.clear()
  container = document.createElement('div'); document.body.append(container); root = createRoot(container)
})
afterEach(async () => { await act(async () => root.unmount()); container.remove() })

describe('Sign-in screen', () => {
  it('has no demo entry point and no private-workspace pill', async () => {
    await act(async () => root.render(<AuthScreen onLive={() => {}} />))
    expect(container.textContent).not.toContain('Open interactive demo')
    expect(container.textContent).not.toContain('Or preview a sample workspace')
    expect(container.textContent).not.toContain('Private client workspace')
    expect(container.querySelector('.portal-sign-in')).toBeTruthy()
  })
  it('renders a plain string auth error without crashing', async () => {
    await act(async () => root.render(<AuthScreen onLive={() => {}} initialError="Email or password is incorrect." />))
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('Email or password is incorrect.')
  })
})

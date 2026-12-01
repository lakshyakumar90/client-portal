import { createContext, useContext } from 'react'

export type PortalTheme = 'system' | 'light' | 'dark'
export const PORTAL_THEME_KEY = 'ophanim-portal-theme'
export const PortalThemeContext = createContext<{
  theme: PortalTheme
  resolvedTheme: 'light' | 'dark'
  setTheme: (theme: PortalTheme) => void
} | null>(null)

export function usePortalTheme() {
  const context = useContext(PortalThemeContext)
  if (!context) throw new Error('Portal theme provider is missing.')
  return context
}

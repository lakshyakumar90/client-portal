import { useEffect, useState, type ReactNode } from 'react'
import { PORTAL_THEME_KEY, PortalThemeContext, type PortalTheme } from '../lib/theme'

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<PortalTheme>(() => {
    try {
      const saved = localStorage.getItem(PORTAL_THEME_KEY)
      return saved === 'light' || saved === 'dark' ? saved : 'system'
    } catch { return 'system' }
  })
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  const resolvedTheme = theme === 'system' ? systemDark ? 'dark' : 'light' : theme

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const update = () => setSystemDark(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme
    document.documentElement.style.colorScheme = resolvedTheme
    try { localStorage.setItem(PORTAL_THEME_KEY, theme) } catch { /* Appearance works when storage is unavailable. */ }
  }, [resolvedTheme, theme])

  return <PortalThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>{children}</PortalThemeContext.Provider>
}

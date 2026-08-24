import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  applyThemeMode,
  readGadgetTheme,
  readThemeMode,
  resolveThemeMode,
  writeGadgetTheme,
  writeThemeMode,
  type ResolvedThemeMode,
  type ThemeMode,
} from './theme'
import type { GadgetThemeDefinition } from '@gadgets/workshop-shared/theme'

interface ThemeContextValue {
  themeMode: ThemeMode
  resolvedThemeMode: ResolvedThemeMode
  gadgetTheme: GadgetThemeDefinition
  setThemeMode: (mode: ThemeMode) => void
  setGadgetTheme: (theme: GadgetThemeDefinition | null) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

function getInitialThemeState() {
  const themeMode = readThemeMode()
  return {
    themeMode,
    resolvedThemeMode: resolveThemeMode(themeMode),
    gadgetTheme: readGadgetTheme(),
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeState, setThemeState] = useState(getInitialThemeState)
  const { themeMode, resolvedThemeMode, gadgetTheme } = themeState

  useEffect(() => {
    if (themeMode !== 'system') {
      applyThemeMode(themeMode)
      return
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = () => {
      const nextResolved = applyThemeMode('system')
      setThemeState((prev) => prev.resolvedThemeMode === nextResolved
        ? prev
        : { ...prev, resolvedThemeMode: nextResolved })
    }
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [themeMode])

  const value = useMemo<ThemeContextValue>(() => ({
    themeMode,
    resolvedThemeMode,
    gadgetTheme,
    setThemeMode: (mode) => {
      writeThemeMode(mode)
      setThemeState(prev => ({...prev, themeMode: mode, resolvedThemeMode: applyThemeMode(mode)}))
    },
    setGadgetTheme: (theme) => {
      writeGadgetTheme(theme)
      setThemeState(prev => ({...prev, gadgetTheme: theme ?? readGadgetTheme()}))
    },
  }), [themeMode, resolvedThemeMode, gadgetTheme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used within ThemeProvider')
  return context
}

/** Read the active theme when a caller also has a meaningful standalone/default behavior. */
export function useOptionalTheme() {
  return useContext(ThemeContext)
}

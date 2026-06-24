import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'

const STORAGE_KEY = 'tcc-prefs-v1'

const DEFAULTS = {
  mode: 'system',     // 'light' | 'dark' | 'system'
  saturation: 100,     // 0 - 160 (%)
  fontScale: 1,         // 0.9 - 1.25
  reducedMotion: false,
}

const ThemeContext = createContext(null)

function lerPreferenciasSalvas() {
  try {
    const bruto = localStorage.getItem(STORAGE_KEY)
    if (!bruto) return DEFAULTS
    return { ...DEFAULTS, ...JSON.parse(bruto) }
  } catch {
    return DEFAULTS
  }
}

export function ThemeProvider({ children }) {
  const [prefs, setPrefs] = useState(lerPreferenciasSalvas)
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
  )

  // Acompanha a preferência do sistema operacional quando mode === 'system'
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = (e) => setSystemDark(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  const resolvedMode = prefs.mode === 'system' ? (systemDark ? 'dark' : 'light') : prefs.mode

  // Aplica tudo como atributos/variáveis no <html>, para que o CSS global reaja.
  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-theme', resolvedMode)
    root.style.setProperty('--app-saturation', `${prefs.saturation}%`)
    root.style.setProperty('--app-font-scale', String(prefs.fontScale))
    root.classList.toggle('reduce-motion', prefs.reducedMotion)
    root.style.colorScheme = resolvedMode
  }, [resolvedMode, prefs.saturation, prefs.fontScale, prefs.reducedMotion])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
  }, [prefs])

  const setMode = useCallback((mode) => setPrefs((p) => ({ ...p, mode })), [])
  const setSaturation = useCallback((saturation) => setPrefs((p) => ({ ...p, saturation })), [])
  const setFontScale = useCallback((fontScale) => setPrefs((p) => ({ ...p, fontScale })), [])
  const setReducedMotion = useCallback((reducedMotion) => setPrefs((p) => ({ ...p, reducedMotion })), [])
  const resetPrefs = useCallback(() => setPrefs(DEFAULTS), [])

  const value = useMemo(
    () => ({
      ...prefs,
      resolvedMode,
      setMode,
      setSaturation,
      setFontScale,
      setReducedMotion,
      resetPrefs,
    }),
    [prefs, resolvedMode, setMode, setSaturation, setFontScale, setReducedMotion, resetPrefs]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme deve ser usado dentro de ThemeProvider')
  return ctx
}

import { useEffect } from 'react'
import { useUiStore } from './ui-store'

// Applies the persisted theme to the document root. useEffect is correct here:
// it syncs an external system (the <html> class list) with store state.
export function useApplyTheme() {
  const theme = useUiStore((s) => s.theme)
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
  }, [theme])
  return theme
}

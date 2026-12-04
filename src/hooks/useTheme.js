import { useEffect, useState } from 'react'

export function useTheme() {
  const [isDark, setIsDark] = useState(() => {
    // 1. Check sessionStorage (clears when tab/app is closed)
    const saved = sessionStorage.getItem('theme-mode')
    if (saved) return saved === 'dark'
    
    // 2. Default to system preference
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  // Apply the theme to the document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  // Listen for system changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (e) => {
      // Only auto-switch if they haven't manually chosen a theme this session
      if (!sessionStorage.getItem('theme-mode')) {
        setIsDark(e.matches)
      }
    }
    
    // Safari compatibility
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange)
    } else {
      mediaQuery.addListener(handleChange)
    }
    
    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleChange)
      } else {
        mediaQuery.removeListener(handleChange)
      }
    }
  }, [])

  const toggleTheme = () => {
    const newMode = !isDark ? 'dark' : 'light'
    setIsDark(!isDark)
    // Save to sessionStorage instead of localStorage
    sessionStorage.setItem('theme-mode', newMode)
  }

  return { isDark, toggleTheme }
}
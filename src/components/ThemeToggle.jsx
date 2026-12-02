import { useEffect, useState } from 'react'

export default function ThemeToggle() {
  // Start with whatever is in localStorage, or 'system' if nothing is set
  const [mode, setMode] = useState(() => {
    return localStorage.getItem('theme-mode') || 'system'
  })

  // Determine the actual theme based on the mode
  const getSystemTheme = () => 
    window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

  const activeTheme = mode === 'system' ? getSystemTheme() : mode

  // Apply the theme to the DOM
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', activeTheme)
  }, [activeTheme])

  // Listen for system changes (only matters if mode is 'system')
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    
    // Use both addListener (older Safari) and addEventListener (modern browsers)
    const handleChange = () => {
      if (mode === 'system') {
        document.documentElement.setAttribute(
          'data-theme', 
          mediaQuery.matches ? 'dark' : 'light'
        )
      }
    }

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
  }, [mode])

  const toggleMode = () => {
    // Cycle: System -> Light -> Dark -> System
    let nextMode = 'system'
    if (mode === 'system') nextMode = 'light'
    else if (mode === 'light') nextMode = 'dark'
    
    setMode(nextMode)
    localStorage.setItem('theme-mode', nextMode)
  }

  return (
    <button 
      className="link-btn" 
      onClick={toggleMode}
      title={`Theme: ${mode}`}
      style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '4px' }}
    >
      {mode === 'system' && '💻'}
      {mode === 'light' && '☀️'}
      {mode === 'dark' && '🌙'}
    </button>
  )
}
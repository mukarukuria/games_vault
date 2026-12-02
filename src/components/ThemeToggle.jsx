import { useEffect, useState } from 'react'

export default function ThemeToggle() {
  // Check if the user has manually set a theme in this browser before
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme')
    if (saved) return saved
    // If not, fall back to the system preference
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  // Listen for system changes (e.g., if the phone switches to dark mode at night)
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    
    const handleChange = (e) => {
      // Only follow the system if the user hasn't explicitly chosen a theme
      if (!localStorage.getItem('theme')) {
        setTheme(e.matches ? 'dark' : 'light')
      }
    }
    
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  // Apply the theme to the HTML element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(newTheme)
    localStorage.setItem('theme', newTheme) // Save manual choice
  }

  return (
    <button 
      className="link-btn" 
      onClick={toggleTheme}
      title="Toggle Dark Mode"
      style={{ fontSize: '1.2rem' }}
    >
      {theme === 'dark' ? '☀️' : '🌙'}
    </button>
  )
}
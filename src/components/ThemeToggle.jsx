import { useEffect, useState } from 'react'

export default function ThemeToggle() {
  // 1. Check local storage first. If nothing, use system preference.
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme')
    if (saved) return saved === 'dark'
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  // 2. Apply the theme to the document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  // 3. Listen for system changes ONLY if the user hasn't manually chosen
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (e) => {
      if (!localStorage.getItem('theme')) {
        setIsDark(e.matches)
      }
    }
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

const toggle = () => {
    const newMode = !isDark ? 'dark' : 'light'
    setIsDark(!isDark)
    localStorage.setItem('theme', newMode) // Save manual choice
  }
  return { isDark, toggle }

  // return (
  //  <span></span>
  //   // <button
  //   //   className="theme-toggle"
  //   //   onClick={toggle}
  //   //   title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
  //   //   aria-label="Toggle Dark Mode"
  //   // >
  //   //   <div className={`theme-toggle-track ${isDark ? 'dark' : ''}`}>
  //   //     <div className="theme-toggle-thumb" />
  //   //   </div>
  //   // </button>
  // )
}
import { useEffect, useState } from 'react'

function initialTheme() {
  try {
    const saved = localStorage.getItem('pathpilot-theme')
    return saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  } catch { return 'light' }
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState(initialTheme)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    try { localStorage.setItem('pathpilot-theme', theme) } catch { /* Theme remains active for this session. */ }
  }, [theme])

  return <button type="button" onClick={() => setTheme(value => value === 'dark' ? 'light' : 'dark')} className="theme-toggle" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}><span aria-hidden="true">{theme === 'dark' ? '☼' : '☾'}</span></button>
}

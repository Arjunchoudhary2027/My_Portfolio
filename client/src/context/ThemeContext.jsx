import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const ThemeContext = createContext(null);
export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute('data-theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#121318' : '#f6f7fa');
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', next); } catch { /* storage unavailable */ }
      return next;
    });
  }, []);

  // Applies the owner's default only when the visitor has not chosen a theme yet
  const applyDefault = useCallback((value) => {
    try { if (localStorage.getItem('theme')) return; } catch { /* ignore */ }
    if (value) setTheme(value);
  }, []);

  const value = useMemo(() => ({ theme, toggle, applyDefault }), [theme, toggle, applyDefault]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

import { Moon, Sun } from 'lucide-react';
import { createContext, useContext, useEffect, useState } from 'react';
import { useLanguage } from './language';

const key = 'scamtrace-appearance';
const query = '(prefers-color-scheme: dark)';
function parse(value) {
  return value === 'light' || value === 'dark' ? value : 'system';
}
const Theme = createContext(null);

export function ThemeProvider({ children }) {
  const [appearance, setValue] = useState(() => {
    try {
      return parse(localStorage.getItem(key));
    } catch {
      return 'system';
    }
  });
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false
  );
  const mode = appearance === 'system' ? (systemDark ? 'dark' : 'light') : appearance;

  useEffect(() => {
    const system = window.matchMedia(query);
    const syncSystem = () => setSystemDark(system.matches);
    const syncStorage = (event) => {
      if (event.key === key || event.key === null) setValue(parse(event.newValue));
    };
    syncSystem();
    system.addEventListener('change', syncSystem);
    window.addEventListener('storage', syncStorage);
    return () => {
      system.removeEventListener('change', syncSystem);
      window.removeEventListener('storage', syncStorage);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = mode;
  }, [mode]);

  function setAppearance(value) {
    setValue(value);
    try {
      localStorage.setItem(key, value);
    } catch {
      // ignore storage errors
    }
  }

  return <Theme.Provider value={{ appearance, mode, setAppearance }}>{children}</Theme.Provider>;
}

export function useTheme() {
  return useContext(Theme);
}

export function ThemeToggle({ className = '', label = false }) {
  const { mode, setAppearance } = useTheme();
  const { t } = useLanguage();
  const next = mode === 'dark' ? 'light' : 'dark';
  const Icon = mode === 'dark' ? Sun : Moon;
  const description = t(next === 'light' ? 'Switch to light mode' : 'Switch to dark mode');
  return (
    <button
      type="button"
      aria-label={description}
      title={description}
      onClick={() => setAppearance(next)}
      className={`inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-current/20 transition-colors hover:bg-current/10 ${className}`}
    >
      <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
      {label && <span className="text-sm font-bold">{t(next === 'light' ? 'Light mode' : 'Dark mode')}</span>}
    </button>
  );
}

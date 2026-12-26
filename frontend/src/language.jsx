import { createContext, useContext, useEffect, useState } from 'react';
import { nepali } from './nepali';

const key = 'scamtrace-language';
const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem(key) === 'ne' ? 'ne' : 'en';
    } catch {
      return 'en';
    }
  });
  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(key, language);
    } catch {
      // ignore storage errors
    }
  }, [language]);
  return (
    <LanguageContext.Provider value={{ language, toggle: () => setLanguage((v) => (v === 'en' ? 'ne' : 'en')) }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  return {
    ...context,
    t: (text) =>
      context.language === 'ne' && Object.prototype.hasOwnProperty.call(nepali, text) ? nepali[text] : text,
  };
}

export function LanguageToggle({ className = '' }) {
  const { language, toggle } = useLanguage();
  const next = language === 'en' ? 'ne' : 'en';
  const name = language === 'en' ? 'Switch language to Nepali' : 'भाषा अंग्रेजीमा बदल्नुहोस्';
  const display = className.includes('hidden') ? '' : 'inline-flex';
  return (
    <button
      type="button"
      aria-label={name}
      title={name}
      onClick={toggle}
      className={`${display} min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-current/20 px-2.5 text-sm font-bold transition-colors hover:bg-current/10 ${className}`}
    >
      <span lang={next}>{next === 'ne' ? 'नेपाली' : 'English'}</span>
    </button>
  );
}

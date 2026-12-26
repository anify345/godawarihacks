import { createContext, useContext, useState } from 'react';
import { en } from './en';
import { ne } from './ne';

const LanguageContext = createContext(null);
const DICTIONARIES = { en, ne };

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('scamtrace_lang') || 'en';
    } catch {
      return 'en';
    }
  });

  const switchLanguage = (next) => {
    const val = next === 'ne' ? 'ne' : 'en';
    setLang(val);
    try {
      localStorage.setItem('scamtrace_lang', val);
    } catch {
      // ignore storage errors
    }
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang: switchLanguage, t: DICTIONARIES[lang] || en }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

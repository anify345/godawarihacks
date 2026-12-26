import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { nepali } from './nepali'

type Language = 'en' | 'ne'
const key = 'scamtrace-language'
const LanguageContext = createContext<{ language: Language; toggle: () => void } | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    try { return localStorage.getItem(key) === 'ne' ? 'ne' : 'en' } catch { return 'en' }
  })
  useEffect(() => {
    document.documentElement.lang = language
    try { localStorage.setItem(key, language) } catch { /* The language still works for this visit. */ }
  }, [language])
  return <LanguageContext.Provider value={{ language, toggle: () => setLanguage(value => value === 'en' ? 'ne' : 'en') }}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)!
  return { ...context, t: (text: string) => context.language === 'ne' && Object.prototype.hasOwnProperty.call(nepali, text) ? nepali[text] : text }
}

export function LanguageToggle({ className = '' }: { className?: string }) {
  const { language, toggle } = useLanguage()
  const next = language === 'en' ? 'ne' : 'en'
  const name = language === 'en' ? 'Switch language to Nepali' : 'भाषा अंग्रेजीमा बदल्नुहोस्'
  return <button type="button" aria-label={name} title={name} onClick={toggle} className={`inline-flex min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-current/20 px-2 text-sm font-bold hover:bg-current/10 ${className}`}>
    <span lang={next}>{next === 'ne' ? 'नेपाली' : 'English'}</span>
  </button>
}

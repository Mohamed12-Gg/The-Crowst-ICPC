import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { translations } from '../i18n/translations.js'

const LanguageContext = createContext(null)

function getInitialLang() {
  try {
    const saved = localStorage.getItem('lang')
    if (saved === 'ar' || saved === 'en') return saved
  } catch {
    // storage unavailable: fall back to English
  }
  return 'en'
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(getInitialLang)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('lang', lang)
    } catch {
      // storage unavailable: the choice just won't be remembered
    }
  }, [lang])

  // t('key', { n: 3 }) -> translated text with {n} replaced
  const t = useCallback(
    (key, vars = {}) => {
      let text = translations[lang][key] ?? translations.en[key] ?? key
      for (const [name, value] of Object.entries(vars)) {
        text = text.replace(`{${name}}`, value)
      }
      return text
    },
    [lang],
  )

  // tr('topic', 'Graphs') -> translated value, or the value itself if there is no translation
  const tr = useCallback(
    (prefix, value) => translations[lang][`${prefix}.${value}`] ?? value,
    [lang],
  )

  function toggleLang() {
    setLang(lang === 'en' ? 'ar' : 'en')
  }

  return (
    <LanguageContext.Provider value={{ lang, t, tr, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLang() {
  return useContext(LanguageContext)
}

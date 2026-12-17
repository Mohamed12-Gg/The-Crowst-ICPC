import { useLang } from '../context/LanguageContext.jsx'

function LanguageToggle({ className = '' }) {
  const { lang, t, toggleLang } = useLang()

  return (
    <button
      type="button"
      onClick={toggleLang}
      lang={lang === 'en' ? 'ar' : 'en'}
      className={`rounded-full border border-bone/25 px-4 py-1.5 text-sm text-bone/80 transition-colors duration-300 hover:border-bone/50 hover:bg-steel hover:text-bone ${className}`}
    >
      {t('lang.switch')}
    </button>
  )
}

export default LanguageToggle

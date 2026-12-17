import { useLang } from '../context/LanguageContext.jsx'

function LanguageToggle({ className = '' }) {
  const { lang, t, toggleLang } = useLang()

  return (
    <button
      type="button"
      onClick={toggleLang}
      lang={lang === 'en' ? 'ar' : 'en'}
      className={`text-sm uppercase tracking-[0.2em] text-ash transition-colors duration-300 hover:text-bone ${className}`}
    >
      {t('lang.switch')}
    </button>
  )
}

export default LanguageToggle

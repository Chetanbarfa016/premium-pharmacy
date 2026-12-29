import { useEffect, useState } from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import { LanguageContext } from './useLanguage';

const LANG_STORAGE_KEY = 'vitalcare_lang_v1';

function loadInitialLang() {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'hi') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(loadInitialLang);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = lang;
    const t = TRANSLATIONS[lang];
    if (t?.meta?.title) {
      document.title = t.meta.title;
    }
  }, [lang]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === LANG_STORAGE_KEY && (e.newValue === 'en' || e.newValue === 'hi')) {
        setLang(e.newValue);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const changeLang = (nextLang) => {
    if (nextLang !== 'en' && nextLang !== 'hi') return;
    setLang(nextLang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage errors
    }
  };

  const toggleLang = () => {
    changeLang(lang === 'en' ? 'hi' : 'en');
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang: changeLang,
        toggleLang,
        t: TRANSLATIONS[lang],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}



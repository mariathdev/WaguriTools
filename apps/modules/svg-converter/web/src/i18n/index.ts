import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
// Locale strings live inside each module (not shared/i18n), since copy is
// module-specific content — this file only owns the resolution mechanism
// (which language, from which hostname) and merges every module's
// resources into one i18next instance.
import en from '@/modules/svg/i18n/locales/en.json';
import pt from '@/modules/svg/i18n/locales/pt.json';

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    pt: { translation: pt }
  },
  lng: document.documentElement.dataset.routes || navigator.language.startsWith('pt') ? 'pt' : 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false
  }
});

document.documentElement.lang = i18n.language;
i18n.on('languageChanged', (language) => { document.documentElement.lang = language; });

export default i18n;

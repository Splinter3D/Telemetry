import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { resources } from './resources';

const fallbackLng = 'fr';
const savedLng = typeof window !== 'undefined' ? window.localStorage.getItem('language') : null;
const browserLng = typeof navigator !== 'undefined' ? navigator.language.slice(0, 2) : null;
const lng = savedLng === 'en' || savedLng === 'fr' ? savedLng : browserLng === 'en' ? 'en' : fallbackLng;

i18n.use(initReactI18next).init({
    resources,
    lng,
    fallbackLng,
    interpolation: {
        escapeValue: false,
    },
});

// The page's language: screen readers pick their voice from it.
const setPageLanguage = (language: string) => {
    if (typeof document !== 'undefined') document.documentElement.lang = language;
};
setPageLanguage(lng);
i18n.on('languageChanged', setPageLanguage);

export default i18n;

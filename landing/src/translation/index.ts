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

export default i18n;

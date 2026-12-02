import { navTranslations } from './resources/nav';
import { heroTranslations } from './resources/hero';
import { themeTranslations } from './resources/theme';
import { brandTranslations } from './resources/brand';
import { legalTranslations } from './resources/legal';
import { termsTranslations } from './resources/terms';
import { scrollTranslations } from './resources/scroll';
import { footerTranslations } from './resources/footer';
import { privacyTranslations } from './resources/privacy';
import { heroIntroTranslations } from './resources/heroIntro';
import { featuresTranslations } from './resources/features';
import { notFoundTranslations } from './resources/notFound';
import { wikiTranslations } from './resources/wiki';
import { faqTranslations } from './resources/faq';
import { pricingTranslations } from './resources/pricing';

const frTranslation = {
    nav: navTranslations.fr,
    hero: heroTranslations.fr,
    theme: themeTranslations.fr,
    brand: brandTranslations.fr,
    legal: legalTranslations.fr,
    terms: termsTranslations.fr,
    scroll: scrollTranslations.fr,
    footer: footerTranslations.fr,
    privacy: privacyTranslations.fr,
    heroIntro: heroIntroTranslations.fr,
    features: featuresTranslations.fr,
    pricing: pricingTranslations.fr,
    notFound: notFoundTranslations.fr,
    wiki: wikiTranslations.fr,
    faq: faqTranslations.fr,
} as const;

const enTranslation = {
    nav: navTranslations.en,
    hero: heroTranslations.en,
    theme: themeTranslations.en,
    brand: brandTranslations.en,
    legal: legalTranslations.en,
    terms: termsTranslations.en,
    scroll: scrollTranslations.en,
    footer: footerTranslations.en,
    privacy: privacyTranslations.en,
    heroIntro: heroIntroTranslations.en,
    features: featuresTranslations.en,
    pricing: pricingTranslations.en,
    notFound: notFoundTranslations.en,
    wiki: wikiTranslations.en,
    faq: faqTranslations.en,
} as const;

export const resources = {
    fr: { translation: frTranslation },
    en: { translation: enTranslation },
} as const;

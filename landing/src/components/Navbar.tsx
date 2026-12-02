import { MouseEvent, Ref, forwardRef, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { getPalette } from '../constants/palette';
import { smoothScrollToId } from '../utils/scroll';
import { DownloadMenu } from './DownloadMenu';
import { Wordmark } from './Wordmark';

type Props = {
    isVisible: boolean;
    innerRef?: Ref<HTMLDivElement>;
    isInternalPage?: boolean;
};

export const Navbar = forwardRef<HTMLElement, Props>(({ isVisible, innerRef, isInternalPage = false }, ref) => {
    const { t, i18n } = useTranslation();
    const location = useLocation();
    const palette = getPalette();
    const [isOpen, setIsOpen] = useState(false);

    const currentLanguage = i18n.language.startsWith('en') ? 'en' : 'fr';

    const handleLanguageChange = (nextLanguage: 'fr' | 'en') => {
        i18n.changeLanguage(nextLanguage);
        if (typeof window !== 'undefined') {
            window.localStorage.setItem('language', nextLanguage);
        }
    };

    useEffect(() => {
        if (!isVisible) setIsOpen(false);
    }, [isVisible]);

    const handleSectionLinkClick = (event: MouseEvent<HTMLAnchorElement>, sectionId: string) => {
        if (location.pathname === '/') {
            event.preventDefault();
            smoothScrollToId(sectionId);
        }

        setIsOpen(false);
    };

    return (
        <header className={`top-navbar ${isVisible ? 'is-visible' : ''}`} aria-label={t('nav.primaryAria')} ref={ref}>
            <div className="top-navbar__inner" ref={innerRef}>
                {isInternalPage && (
                    <Link to="/" className="top-navbar__brand" aria-label={t('brand.aria')}>
                        <img src="/images/logo/logo.png" alt="Splinter3D" className="top-navbar__brand-logo" />
                        <Wordmark palette={palette} className="top-navbar__brand-wordmark" />
                    </Link>
                )}

                <nav id="mobile-menu" className={`top-navbar__nav ${isOpen ? 'is-open' : ''}`}>
                    <a href="/#hero" className="top-navbar__link" onClick={(e) => handleSectionLinkClick(e, 'hero')}>{t('nav.home')}</a>
                    <a href="/#features" className="top-navbar__link" onClick={(e) => handleSectionLinkClick(e, 'features')}>{t('nav.features')}</a>
                    <a href="/#pricing" className="top-navbar__link" onClick={(e) => handleSectionLinkClick(e, 'pricing')}>{t('nav.pricing')}</a>
                    <a href="/#faq" className="top-navbar__link" onClick={(e) => handleSectionLinkClick(e, 'faq')}>{t('nav.faq')}</a>
                    <Link to="/wiki" className="top-navbar__link" onClick={() => setIsOpen(false)}>{t('nav.wiki')}</Link>
                    <label className="top-navbar__lang-label" htmlFor="lang-switch">
                        <span className="sr-only">{t('nav.languageAria')}</span>
                        <select
                            id="lang-switch"
                            className="top-navbar__lang-select"
                            value={currentLanguage}
                            onChange={(e) => handleLanguageChange(e.target.value as 'fr' | 'en')}
                            aria-label={t('nav.languageAria')}
                        >
                            <option value="fr">FR</option>
                            <option value="en">EN</option>
                        </select>
                    </label>
                    <DownloadMenu
                        triggerLabel={t('hero.cta.download')}
                        triggerClassName="top-navbar__cta top-navbar__cta--mobile"
                        menuClassName="download-menu__panel--mobile"
                    />
                </nav>

                <div className="top-navbar__controls">
                    <button
                        type="button"
                        className={`top-navbar__burger ${isOpen ? 'is-open' : ''}`}
                        aria-label={t('nav.openMenu')}
                        aria-expanded={isOpen}
                        aria-controls="mobile-menu"
                        onClick={() => setIsOpen((prev) => !prev)}
                    >
                        <span />
                        <span />
                        <span />
                    </button>
                </div>
            </div>
        </header>
    );
});

Navbar.displayName = 'Navbar';

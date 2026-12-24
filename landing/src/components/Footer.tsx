import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { smoothScrollToId } from '../utils/scroll';
import { Wordmark } from './Wordmark';
import { getPalette } from '../constants/palette';

export function Footer() {
    const { t } = useTranslation();
    const location = useLocation();
    const year = new Date().getFullYear();

    const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        if (location.pathname === '/') {
            e.preventDefault();
            smoothScrollToId(id);
        }
    };

    return (
        <footer className="footer" aria-label={t('footer.aria')}>
            <div className="footer__container">
                {/* Brand */}
                <div className="footer__brand">
                    <p className="footer__brand-name">
                        <Wordmark palette={getPalette()} className="footer__brand-accent" />
                    </p>
                    <p className="footer__tagline">{t('footer.tagline')}</p>
                </div>

                {/* Navigation */}
                <div className="footer__column">
                    <h2 className="footer__column-title">{t('footer.nav.title')}</h2>
                    <a
                        href="/#hero"
                        className="footer__link"
                        onClick={(e) => handleNavClick(e, 'hero')}
                    >
                        {t('footer.nav.home')}
                    </a>
                    <a
                        href="/#features"
                        className="footer__link"
                        onClick={(e) => handleNavClick(e, 'features')}
                    >
                        {t('footer.nav.features')}
                    </a>
                    <a
                        href="/#pricing"
                        className="footer__link"
                        onClick={(e) => handleNavClick(e, 'pricing')}
                    >
                        {t('footer.nav.pricing')}
                    </a>
                    <a
                        href="/#faq"
                        className="footer__link"
                        onClick={(e) => handleNavClick(e, 'faq')}
                    >
                        {t('footer.nav.faq')}
                    </a>
                    <Link to="/wiki" className="footer__link">
                        {t('footer.nav.wiki')}
                    </Link>
                </div>

                {/* Legal */}
                <div className="footer__column">
                    <h2 className="footer__column-title">{t('footer.legal.title')}</h2>
                    <Link to="/terms" className="footer__link">
                        {t('footer.legal.terms')}
                    </Link>
                    <Link to="/privacy" className="footer__link">
                        {t('footer.legal.privacy')}
                    </Link>
                </div>
            </div>

            {/* Bottom bar */}
            <div className="footer__bottom">
                <p className="footer__copyright">
                    {t('footer.copyright', { year })}
                </p>
                <nav className="footer__bottom-links" aria-label={t('footer.legal.title')}>
                    <Link to="/terms" className="footer__bottom-link">
                        {t('footer.legal.terms')}
                    </Link>
                    <Link to="/privacy" className="footer__bottom-link">
                        {t('footer.legal.privacy')}
                    </Link>
                </nav>
            </div>
        </footer>
    );
}

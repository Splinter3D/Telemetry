import { useTranslation } from 'react-i18next';

export function HeroHeadline() {
    const { t } = useTranslation();

    return (
        <div className="hero__headline-wrapper">
            <h2 className="hero__headline">
                {t('hero.headline.line1')}{useTranslation().i18n.language == 'fr' ? <br /> : ' '}
                <span className="hero__headline-accent">{t('hero.headline.accent')}</span>
                <br />
                {t('hero.headline.line2')}
            </h2>
            <p className="hero__subtitle">
                {t('hero.headline.subtitle')}
            </p>
        </div>
    );
}

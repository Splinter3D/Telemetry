import { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Palette } from '../constants/palette';
import { Wordmark } from './Wordmark';

type Props = {
    palette: Palette;
};

export const HeroIntro = forwardRef<HTMLElement, Props>(({ palette }, ref) => {
    const { t } = useTranslation();

    return (
        <section className="hero-intro" ref={ref} aria-label={t('heroIntro.aria')}>
            <p className="hero-intro__eyebrow" aria-label={t('brand.aria')}>
                <Wordmark palette={palette} />
            </p>
            <h1 className="hero-intro__title">{t('heroIntro.title')}</h1>
            <p className="hero-intro__subtitle">{t('heroIntro.subtitle')}</p>
        </section>
    );
});

HeroIntro.displayName = 'HeroIntro';

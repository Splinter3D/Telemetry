import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { HeroHeadline } from './HeroHeadline';
import { HeroCTA } from './HeroCTA';
import { useRevealOnScroll } from '../../hooks/useRevealOnScroll';

export function HeroSection() {
    const { t } = useTranslation();
    const sectionRef = useRef<HTMLElement | null>(null);
    const isRevealed = useRevealOnScroll(sectionRef, 0.08);

    return (
        <section
            id="hero"
            className={`hero ${isRevealed ? 'hero--revealed' : ''}`}
            ref={sectionRef}
            aria-label={t('hero.sectionAria')}
        >
            <div className="hero__container">
                <HeroHeadline />
                <HeroCTA />
            </div>
        </section>
    );
}

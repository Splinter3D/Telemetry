import { useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useRevealOnScroll } from '../../hooks/useRevealOnScroll';
import { smoothScrollToId } from '../../utils/scroll';
import { PricingCard, PricingFeature } from './PricingCard';

type PlanData = {
    id: string;
    badge?: string;
    isPopular?: boolean;
    name: string;
    price: string;
    period: string;
    description: string;
    features: PricingFeature[];
    cta: string;
    ctaSubtext?: string;
};

export function PricingSection() {
    const { t } = useTranslation();
    const sectionRef = useRef<HTMLElement | null>(null);
    const isRevealed = useRevealOnScroll(sectionRef, 0.08);

    // Every plan starts from the download (no checkout or contact on this static site).
    const handleCtaClick = useCallback(() => {
        smoothScrollToId('hero');
    }, []);

    const basePlan = t('pricing.plans.base', { returnObjects: true }) as PlanData;
    const cloudPlan = t('pricing.plans.cloud', { returnObjects: true }) as PlanData;
    const proPlan = t('pricing.plans.pro', { returnObjects: true }) as PlanData;

    const plans: PlanData[] = [basePlan, cloudPlan, proPlan].filter(Boolean);

    return (
        <section
            id="pricing"
            className={`pricing ${isRevealed ? 'pricing--revealed' : ''}`}
            ref={sectionRef}
            aria-label={t('pricing.sectionAria')}
        >
            <div className="pricing__container">
                <header className="pricing__header">
                    <span className="pricing__eyebrow">
                        <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                        >
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                        </svg>
                        {t('pricing.badge')}
                    </span>
                    <h2 className="pricing__title">
                        {t('pricing.headline.title')}
                    </h2>
                    <p className="pricing__subtitle">
                        {t('pricing.headline.subtitle')}
                    </p>
                </header>

                <div className="pricing__grid">
                    {plans.map((plan) => (
                        <PricingCard
                            key={plan.id}
                            id={plan.id}
                            name={plan.name}
                            badge={plan.badge}
                            isPopular={Boolean(plan.isPopular)}
                            price={plan.price}
                            period={plan.period}
                            description={plan.description}
                            features={plan.features || []}
                            cta={plan.cta}
                            ctaSubtext={plan.ctaSubtext}
                            onCtaClick={handleCtaClick}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}

import React from 'react';

export type PricingFeature =
    | string
    | {
          text: string;
          included?: boolean;
      };

export type PricingCardProps = {
    id: string;
    name: string;
    badge?: string;
    isPopular?: boolean;
    price: string;
    period: string;
    description: string;
    features: readonly PricingFeature[];
    cta: string;
    ctaSubtext?: string;
    onCtaClick: () => void;
};

export function PricingCard({
    id,
    name,
    badge,
    isPopular = false,
    price,
    period,
    description,
    features,
    cta,
    ctaSubtext,
    onCtaClick,
}: PricingCardProps) {
    return (
        <article
            className={`pricing-card pricing-card--${id} ${isPopular ? 'pricing-card--popular' : ''}`}
            aria-labelledby={`pricing-title-${id}`}
        >
            {isPopular && badge && (
                <div className="pricing-card__badge-wrapper">
                    <span className="pricing-card__badge pricing-card__badge--popular">
                        <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                        >
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                        </svg>
                        {badge}
                    </span>
                </div>
            )}

            <div>
                <header className="pricing-card__header">
                    <div className="pricing-card__name-row">
                        <h3 id={`pricing-title-${id}`} className="pricing-card__name">
                            {name}
                        </h3>
                        {badge && !isPopular && (
                            <span className="pricing-card__pill">{badge}</span>
                        )}
                    </div>
                    <p className="pricing-card__description">{description}</p>
                </header>

                <div className="pricing-card__price-box">
                    <span className="pricing-card__price">{price}</span>
                    {period && <span className="pricing-card__period">{period}</span>}
                </div>

                <ul className="pricing-card__features" aria-label={`Fonctionnalités de l'offre ${name}`}>
                    {features.map((feature, idx) => {
                        const isObject = typeof feature === 'object' && feature !== null;
                        const text = isObject ? feature.text : feature;
                        const isIncluded = isObject ? feature.included !== false : true;

                        return (
                            <li
                                key={idx}
                                className={`pricing-card__feature-item ${
                                    !isIncluded ? 'pricing-card__feature-item--disabled' : ''
                                }`}
                            >
                                <span
                                    className={`pricing-card__icon ${
                                        isIncluded
                                            ? 'pricing-card__icon--check'
                                            : 'pricing-card__icon--cross'
                                    }`}
                                    aria-hidden="true"
                                >
                                    {isIncluded ? (
                                        <svg
                                            width="12"
                                            height="12"
                                            viewBox="0 0 16 16"
                                            fill="currentColor"
                                        >
                                            <path
                                                fillRule="evenodd"
                                                d="M12.416 3.376a.75.75 0 0 1 .208 1.04l-5 7.5a.75.75 0 0 1-1.154.114l-3-3a.75.75 0 0 1 1.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 0 1 1.04-.207Z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                    ) : (
                                        <svg
                                            width="12"
                                            height="12"
                                            viewBox="0 0 16 16"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                        >
                                            <path d="M4 4l8 8M12 4l-8 8" />
                                        </svg>
                                    )}
                                </span>
                                <span>{text}</span>
                            </li>
                        );
                    })}
                </ul>
            </div>

            <footer className="pricing-card__footer">
                <button
                    type="button"
                    className={`pricing-card__cta pricing-card__cta--${id} ${
                        isPopular ? 'pricing-card__cta--primary' : 'pricing-card__cta--secondary'
                    }`}
                    onClick={onCtaClick}
                >
                    {cta}
                </button>
                {ctaSubtext && <span className="pricing-card__subtext">{ctaSubtext}</span>}
            </footer>
        </article>
    );
}

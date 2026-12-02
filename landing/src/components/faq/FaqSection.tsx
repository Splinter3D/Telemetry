import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRevealOnScroll } from '../../hooks/useRevealOnScroll';
import { FaqItem } from './FaqItem';

type FaqItemData = {
    question: string;
    answer: string;
};

export function FaqSection() {
    const { t } = useTranslation();
    const sectionRef = useRef<HTMLElement | null>(null);
    const isRevealed = useRevealOnScroll(sectionRef, 0.08);

    const [openIndex, setOpenIndex] = useState<number | null>(null);

    const handleToggle = useCallback((index: number) => {
        setOpenIndex((prev) => (prev === index ? null : index));
    }, []);

    const rawItems = t('faq.items', { returnObjects: true });
    const items: FaqItemData[] = Array.isArray(rawItems) ? rawItems : [];

    return (
        <section
            id="faq"
            className={`faq ${isRevealed ? 'faq--revealed' : ''}`}
            ref={sectionRef}
            aria-label={t('faq.sectionAria')}
        >
            <div className="faq__container">
                <header className="faq__header">
                    <h2 className="faq__title">{t('faq.headline.title')}</h2>
                    <p className="faq__subtitle">{t('faq.headline.subtitle')}</p>
                </header>

                <ul className="faq__list">
                    {items.map((item, index) => (
                        <FaqItem
                            key={index}
                            id={String(index)}
                            question={item.question}
                            answer={item.answer}
                            isOpen={openIndex === index}
                            onToggle={() => handleToggle(index)}
                        />
                    ))}
                </ul>
            </div>
        </section>
    );
}

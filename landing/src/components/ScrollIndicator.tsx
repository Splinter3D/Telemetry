import { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';

export const ScrollIndicator = forwardRef<HTMLDivElement>((_, ref) => {
    const { t } = useTranslation();

    return (
        <div className="scroll-indicator" aria-hidden="true" ref={ref}>
            <span>{t('scroll.down')}</span>
            <span className="scroll-indicator__chevron">⌄</span>
        </div>
    );
});

ScrollIndicator.displayName = 'ScrollIndicator';

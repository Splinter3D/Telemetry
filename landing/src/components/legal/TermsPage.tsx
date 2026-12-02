import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LegalPageLayout } from './LegalPageLayout';
import { LegalSection } from './LegalSection';
import { LegalList } from './LegalList';

export function TermsPage() {
    const { t } = useTranslation();

    return (
        <LegalPageLayout
            title={t('terms.title')}
            lastUpdate={t('terms.lastUpdate')}
        >
            {/* Presentation */}
            <LegalSection title={t('terms.presentation.title')}>
                <p>{t('terms.presentation.p1')}</p>
                <p>{t('terms.presentation.p2')}</p>
            </LegalSection>

            {/* Object */}
            <LegalSection title={t('terms.object.title')}>
                <p>{t('terms.object.p1')}</p>
                <LegalList items={t('terms.object.list', { returnObjects: true }) as string[]} />
            </LegalSection>

            {/* Access and Registration */}
            <LegalSection title={t('terms.access.title')}>
                <p>{t('terms.access.p1')}</p>
                <p>{t('terms.access.p2')}</p>
                <p>{t('terms.access.p3')}</p>
            </LegalSection>

            {/* Usage */}
            <LegalSection title={t('terms.usage.title')}>
                <p>{t('terms.usage.p1')}</p>
                <LegalList items={t('terms.usage.forbidden', { returnObjects: true }) as string[]} />
                <p>{t('terms.usage.p2')}</p>
            </LegalSection>

            {/* Intellectual Property */}
            <LegalSection title={t('terms.ip.title')}>
                <p>{t('terms.ip.p1')}</p>
                <p>{t('terms.ip.p2')}</p>
                <p>{t('terms.ip.p3')}</p>
            </LegalSection>

            {/* User Data */}
            <LegalSection title={t('terms.userData.title')}>
                <p>{t('terms.userData.p1')}</p>
            </LegalSection>

            {/* Pricing */}
            <LegalSection title={t('terms.pricing.title')}>
                <p>{t('terms.pricing.p1')}</p>
                <p>{t('terms.pricing.p2')}</p>
            </LegalSection>

            {/* Liability */}
            <LegalSection title={t('terms.liability.title')}>
                <p>{t('terms.liability.p1')}</p>
                <LegalList items={t('terms.liability.list', { returnObjects: true }) as string[]} />
                <p>{t('terms.liability.p2')}</p>
            </LegalSection>

            {/* Availability */}
            <LegalSection title={t('terms.availability.title')}>
                <p>{t('terms.availability.p1')}</p>
                <p>{t('terms.availability.p2')}</p>
            </LegalSection>

            {/* Modifications of Terms */}
            <LegalSection title={t('terms.modifications.title')}>
                <p>{t('terms.modifications.p1')}</p>
                <p>{t('terms.modifications.p2')}</p>
            </LegalSection>

            {/* Termination */}
            <LegalSection title={t('terms.termination.title')}>
                <p>{t('terms.termination.p1')}</p>
                <p>{t('terms.termination.p2')}</p>
            </LegalSection>

            {/* Law */}
            <LegalSection title={t('terms.law.title')}>
                <p>{t('terms.law.p1')}</p>
                <p>{t('terms.law.p2')}</p>
            </LegalSection>

            {/* Contact */}
            <LegalSection title={t('terms.contactSection.title')}>
                <p>{t('terms.contactSection.p1')}</p>
                <LegalList items={t('terms.contactSection.list', { returnObjects: true }) as string[]} />
            </LegalSection>

            <p className="legal__cross-link">
                {t('terms.seeAlso')}{' '}
                <Link to="/privacy">{t('terms.privacyLink')}</Link>
            </p>
        </LegalPageLayout>
    );
}

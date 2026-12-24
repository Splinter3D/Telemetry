import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LegalPageLayout } from './LegalPageLayout';
import { LegalSection } from './LegalSection';
import { LegalList } from './LegalList';

export function PrivacyPage() {
    const { t } = useTranslation();
    const list = (key: string) => t(key, { returnObjects: true }) as string[];

    return (
        <LegalPageLayout title={t('privacy.title')} lastUpdate={t('privacy.lastUpdate')}>
            <LegalSection title={t('privacy.controller.title')}>
                <p>{t('privacy.controller.p1')}</p>
            </LegalSection>

            <LegalSection title={t('privacy.summary.title')}>
                <p>{t('privacy.summary.p1')}</p>
            </LegalSection>

            <LegalSection title={t('privacy.dataCollected.title')}>
                <h3 className="legal__subsection-title">{t('privacy.dataCollected.serverTitle')}</h3>
                <p>{t('privacy.dataCollected.cloudflareP1')}</p>
                <p>{t('privacy.dataCollected.serverP1')}</p>
                <LegalList items={list('privacy.dataCollected.serverList')} />
                <p>{t('privacy.dataCollected.serverP2')}</p>
                <h3 className="legal__subsection-title">{t('privacy.dataCollected.deviceTitle')}</h3>
                <p>{t('privacy.dataCollected.deviceP1')}</p>
                <h3 className="legal__subsection-title">{t('privacy.dataCollected.emailTitle')}</h3>
                <p>{t('privacy.dataCollected.emailP1')}</p>
            </LegalSection>

            <LegalSection title={t('privacy.purposes.title')}>
                <LegalList items={list('privacy.purposes.list')} />
            </LegalSection>

            <LegalSection title={t('privacy.retention.title')}>
                <LegalList items={list('privacy.retention.list')} />
            </LegalSection>

            <LegalSection title={t('privacy.sharing.title')}>
                <p>{t('privacy.sharing.p1')}</p>
                <LegalList items={list('privacy.sharing.list')} />
                <p>{t('privacy.sharing.p2')}</p>
                <p>{t('privacy.sharing.p3')}</p>
            </LegalSection>

            <LegalSection title={t('privacy.cookies.title')}>
                <p>{t('privacy.cookies.p1')}</p>
                <LegalList items={list('privacy.cookies.list')} />
                <p>{t('privacy.cookies.p2')}</p>
            </LegalSection>

            <LegalSection title={t('privacy.telemetry.title')}>
                <p>
                    {t('privacy.telemetry.p1')}{' '}
                    <a href={t('privacy.telemetry.url')}>{t('privacy.telemetry.link')}</a>
                </p>
            </LegalSection>

            <LegalSection title={t('privacy.rights.title')}>
                <p>{t('privacy.rights.p1')}</p>
                <p>{t('privacy.rights.p2')}</p>
                <p>{t('privacy.rights.p3')}</p>
            </LegalSection>

            <LegalSection title={t('privacy.security.title')}>
                <p>{t('privacy.security.p1')}</p>
            </LegalSection>

            <LegalSection title={t('privacy.minors.title')}>
                <p>{t('privacy.minors.p1')}</p>
            </LegalSection>

            <LegalSection title={t('privacy.modifications.title')}>
                <p>{t('privacy.modifications.p1')}</p>
            </LegalSection>

            <LegalSection title={t('privacy.contactSection.title')}>
                <p>{t('privacy.contactSection.p1')}</p>
            </LegalSection>

            <p className="legal__cross-link">
                {t('privacy.seeAlso')} <Link to="/terms">{t('privacy.termsLink')}</Link>
            </p>
        </LegalPageLayout>
    );
}

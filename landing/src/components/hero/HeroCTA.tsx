import { useTranslation } from 'react-i18next';
import { smoothScrollToId } from '../../utils/scroll';
import { DownloadMenu } from '../DownloadMenu';

export function HeroCTA() {
    const { t } = useTranslation();

    return (
        <div className="hero__cta-group">
            <DownloadMenu
                triggerLabel={t('hero.cta.download')}
                triggerClassName="hero__cta hero__cta--primary"
                menuClassName="download-menu__panel--hero"
            />
            <a href="#features" className="hero__cta hero__cta--secondary" onClick={(e) => { e.preventDefault(); smoothScrollToId('features'); }}>
                {t('hero.cta.discover')}
            </a>
        </div>
    );
}

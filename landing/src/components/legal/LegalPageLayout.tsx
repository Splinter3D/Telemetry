import { ReactNode, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

type Props = {
    title: string;
    lastUpdate: string;
    children: ReactNode;
};

export function LegalPageLayout({ title, lastUpdate, children }: Props) {
    const { t } = useTranslation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <main className="legal">
            <div className="legal__header">
                <Link to="/#hero" className="legal__back" aria-label={t('legal.backHome')}>
                    ← {t('legal.backHome')}
                </Link>
                <h1 className="legal__title">{title}</h1>
                <p className="legal__update">
                    {t('legal.lastUpdate')} {lastUpdate}
                </p>
            </div>
            <div className="legal__body">{children}</div>
            <div className="legal__footer">
                <Link to="/#hero" className="legal__back" aria-label={t('legal.backHome')}>
                    ← {t('legal.backHome')}
                </Link>
            </div>
        </main>
    );
}

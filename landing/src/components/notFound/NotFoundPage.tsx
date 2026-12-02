import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

export function NotFoundPage() {
    const { t } = useTranslation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <section className="legal not-found" aria-labelledby="not-found-title">
            <div className="not-found__content">
                <p className="not-found__code">404</p>
                <h1 id="not-found-title" className="not-found__title">
                    {t('notFound.title')}
                </h1>
                <p className="not-found__description">{t('notFound.description')}</p>
                <div className="not-found__actions">
                    <Link to="/#hero" className="not-found__button not-found__button--primary">
                        {t('notFound.primaryAction')}
                    </Link>
                </div>
            </div>
        </section>
    );
}

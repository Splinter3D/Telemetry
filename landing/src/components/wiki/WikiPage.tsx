import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getCachedWikiSidebar, loadWikiMarkdown, loadWikiSidebar } from './wikiApi';
import { parseWikiMarkdown } from './wikiMarkdown';
import type { WikiFrontMatter, WikiSidebarData, WikiTocItem } from './types';
import { WikiSidebar } from './WikiSidebar';
import { WikiToc } from './WikiToc';
import {
    categoryFolderToUrlSlug,
    findCategoryFolderIdFromSlug,
    findMatchingPageRoute,
    findPageId,
} from './wikiUtils';

type RouteParams = {
    category?: string;
    page?: string;
};

export function WikiPage() {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const { category, page } = useParams<RouteParams>();
    const language = useMemo(() => (i18n.language.startsWith('en') ? 'en' : 'fr'), [i18n.language]);

    const [loadedSidebar, setLoadedSidebar] = useState<WikiSidebarData | null>(() => getCachedWikiSidebar(language));
    const [meta, setMeta] = useState<WikiFrontMatter | null>(null);
    const [html, setHtml] = useState('');
    const [toc, setToc] = useState<WikiTocItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isNavOpen, setIsNavOpen] = useState(false);
    const [isTocOpen, setIsTocOpen] = useState(false);

    // ── Page transition animation state ──────────────────────────────
    const [contentPhase, setContentPhase] = useState<'idle' | 'exiting' | 'entering'>('idle');
    const contentRef = useRef<HTMLElement | null>(null);
    const prevPageKeyRef = useRef(`${language}/${category}/${page}`);
    const exitTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
    const enterTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

    // Current sidebar is always derived from cache for the active language or loadedSidebar
    const sidebar = getCachedWikiSidebar(language) ?? loadedSidebar;

    // The other language's sidebar (used to detect cross-language navigation)
    const otherLang = language === 'fr' ? 'en' : 'fr';
    const otherSidebar = getCachedWikiSidebar(otherLang);

    useEffect(() => {
        let isMounted = true;

        const cached = getCachedWikiSidebar(language);
        if (cached) {
            setLoadedSidebar(cached);
        }

        loadWikiSidebar(language)
            .then((data) => {
                if (!isMounted) return;
                setLoadedSidebar(data);
            })
            .catch(() => {
                if (!isMounted) return;
                setError(t('wiki.errors.sidebarUnavailable'));
            });

        return () => {
            isMounted = false;
        };
    }, [language, t]);

    const resolvedCategoryId = useMemo(() => {
        if (!sidebar || !category) return null;
        return findCategoryFolderIdFromSlug(category, sidebar.categories as { id: string }[]);
    }, [sidebar, category]);

    const isPageInSidebar = useMemo(() => {
        if (!sidebar || !page) return false;
        return sidebar.categories.some((cat) => cat.pages.some((p) => p.slug === page));
    }, [sidebar, page]);

    // Check if the current page slug exists in the other language's sidebar (cross-language switch)
    const pageInOtherSidebar = useMemo(() => {
        if (!otherSidebar || !page) return false;
        return otherSidebar.categories.some((cat) => cat.pages.some((p) => p.slug === page));
    }, [otherSidebar, page]);

    // Compute cross-language target route if the current page slug belongs to the other language
    const crossLanguageTarget = useMemo(() => {
        if (!pageInOtherSidebar || !sidebar || !otherSidebar || !page) return null;
        const pageId = findPageId(otherSidebar, page);
        const target = findMatchingPageRoute(pageId, category, sidebar);
        if (target && (target.categorySlug !== category || target.pageSlug !== page)) {
            return `/wiki/${target.categorySlug}/${target.pageSlug}`;
        }
        return null;
    }, [pageInOtherSidebar, sidebar, otherSidebar, page, category]);

    // Asynchronous fallback if other sidebar was still resolving
    useEffect(() => {
        if (page && sidebar && !isPageInSidebar && !crossLanguageTarget) {
            loadWikiSidebar(otherLang).then((other) => {
                const pageId = findPageId(other, page);
                if (pageId) {
                    const target = findMatchingPageRoute(pageId, category, sidebar);
                    if (target && (target.categorySlug !== category || target.pageSlug !== page)) {
                        navigate(`/wiki/${target.categorySlug}/${target.pageSlug}`, { replace: true });
                    }
                }
            });
        }
    }, [page, category, sidebar, isPageInSidebar, otherLang, crossLanguageTarget, navigate]);

    // ── Trigger exit animation on page change ─────────────────────────
    useEffect(() => {
        const currentKey = `${language}/${category}/${page}`;
        if (prevPageKeyRef.current !== currentKey && prevPageKeyRef.current !== 'undefined/undefined/undefined') {
            // Page changed → start exit animation
            setContentPhase('exiting');
        }
        prevPageKeyRef.current = currentKey;
    }, [language, category, page]);

    // ── Fetch content (with exit delay when animating) ───────────────
    const doFetch = useCallback(
        (isMountedRef: { current: boolean }) => {
            if (!resolvedCategoryId || !page) return;

            setIsLoading(true);
            setError(null);

            loadWikiMarkdown(language, resolvedCategoryId, page)
                .then((rawMarkdown) => parseWikiMarkdown(rawMarkdown))
                .then((document) => {
                    if (!isMountedRef.current) return;
                    setMeta(document.meta);
                    setHtml(document.html);
                    setToc(document.toc);
                })
                .catch(() => {
                    if (!isMountedRef.current) return;
                    setError(t('wiki.errors.pageNotFound'));
                    setMeta(null);
                    setHtml('');
                    setToc([]);
                })
                .finally(() => {
                    if (!isMountedRef.current) return;
                    setIsLoading(false);
                    setContentPhase('entering');
                    contentRef.current?.scrollTo({ top: 0, behavior: 'instant' });
                    window.scrollTo(0, 0);

                    // After enter animation completes, settle to idle
                    enterTimerRef.current = setTimeout(() => {
                        if (isMountedRef.current) setContentPhase('idle');
                    }, 620);
                });
        },
        [language, resolvedCategoryId, page, t],
    );

    useEffect(() => {
        if (!category || !page) {
            setIsLoading(false);
            return;
        }

        if (!sidebar) {
            setIsLoading(true);
            return;
        }

        // If the page belongs to the other language, wait for redirect
        if (pageInOtherSidebar) {
            setIsLoading(true);
            return;
        }

        if (!resolvedCategoryId || !isPageInSidebar) {
            setIsLoading(false);
            setError(t('wiki.errors.pageNotFound'));
            setMeta(null);
            setHtml('');
            setToc([]);
            return;
        }

        const isMountedRef = { current: true };

        if (contentPhase === 'exiting') {
            // Wait for exit animation to finish, then fetch
            exitTimerRef.current = setTimeout(() => {
                doFetch(isMountedRef);
            }, 340);
        } else {
            // First load or direct navigation – fetch immediately
            doFetch(isMountedRef);
        }

        return () => {
            isMountedRef.current = false;
            clearTimeout(exitTimerRef.current);
            clearTimeout(enterTimerRef.current);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [language, category, page, sidebar, resolvedCategoryId, isPageInSidebar, pageInOtherSidebar, t, doFetch]);

    const firstPage = sidebar?.categories[0]?.pages[0];
    const firstCategory = sidebar?.categories[0]?.id;
    const hasToc = toc.length > 0;
    const currentPageTitle =
        sidebar?.categories
            .flatMap((item) => item.pages)
            .find((item) => item.slug === page)?.title ?? meta?.title ?? t('wiki.onThisPage');

    useEffect(() => {
        document.title = `${currentPageTitle} · Wiki · Splinter3D`;
    }, [currentPageTitle]);

    useEffect(() => {
        setIsNavOpen(false);
        setIsTocOpen(false);
    }, [category, page, language]);

    useEffect(() => {
        if (!html) return;

        // On cible nos nouveaux conteneurs de code
        const wrappers = document.querySelectorAll('.wiki__code-wrapper');
        const cleanupFns: (() => void)[] = [];

        wrappers.forEach((wrapper) => {
            // Sécurité pour ne pas dupliquer le bouton si le composant re-rend
            if (wrapper.querySelector('.wiki__copy-btn')) return;

            const btn = document.createElement('button');
            btn.className = 'wiki__copy-btn';
            btn.title = 'Copier le code';

            // Les icônes SVG (Copier et Check)
            const copyIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`;
            const checkIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;

            btn.innerHTML = copyIcon;

            const handleCopy = async () => {
                // On récupère le texte pur à l'intérieur de la balise <code>
                const codeText = wrapper.querySelector('code')?.innerText || '';
                try {
                    await navigator.clipboard.writeText(codeText);
                    // Feedback visuel de succès
                    btn.classList.add('is-copied');
                    btn.innerHTML = checkIcon;

                    // On remet l'icône de base après 2 secondes
                    setTimeout(() => {
                        btn.classList.remove('is-copied');
                        btn.innerHTML = copyIcon;
                    }, 2000);
                } catch (err) {
                    console.error('Erreur lors de la copie', err);
                }
            };

            btn.addEventListener('click', handleCopy);
            wrapper.appendChild(btn);

            // Nettoyage de l'event listener lors du démontage
            cleanupFns.push(() => btn.removeEventListener('click', handleCopy));
        });

        return () => cleanupFns.forEach((fn) => fn());
    }, [html]);

    if (crossLanguageTarget) {
        return <Navigate to={crossLanguageTarget} replace />;
    }

    if ((!category || !page) && firstCategory && firstPage) {
        return <Navigate to={`/wiki/${categoryFolderToUrlSlug(firstCategory)}/${firstPage.slug}`} replace />;
    }

    return (
        <div className="wiki">
            {/* Mobile sticky header & toolbar */}
            <div className="wiki__mobile-header-bar">
                <div className="wiki__mobile-header">
                    <Link to="/#hero" className="wiki__back-home">
                        ← {t('wiki.backHome')}
                    </Link>
                    <p className="wiki__eyebrow">{t('wiki.pageEyebrow')}</p>
                </div>

                <div className="wiki__mobile-toolbar" role="toolbar" aria-label={t('wiki.pageEyebrow')}>
                    <button
                        type="button"
                        className="wiki__mobile-btn"
                        onClick={() => {
                            setIsNavOpen((prev) => !prev);
                            setIsTocOpen(false);
                        }}
                        aria-label="Open navigation"
                        aria-expanded={isNavOpen}
                        aria-controls="wiki-mobile-nav"
                    >
                        <span className="wiki__mobile-burger" aria-hidden="true">
                            <span />
                            <span />
                            <span />
                        </span>
                    </button>

                    <p className="wiki__mobile-current" title={currentPageTitle}>
                        {currentPageTitle}
                    </p>

                    <button
                        type="button"
                        className="wiki__mobile-btn"
                        onClick={() => {
                            setIsTocOpen((prev) => !prev);
                            setIsNavOpen(false);
                        }}
                        aria-label={t('wiki.onThisPage')}
                        aria-expanded={isTocOpen}
                        aria-controls="wiki-mobile-toc"
                        disabled={!hasToc}
                    >
                        <svg className="wiki__mobile-page-icon" viewBox="0 0 24 24" aria-hidden="true">
                            <path
                                d="M7 3h7l5 5v13H7V3zm7 1.5V9h4.5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <path
                                d="M10 13h6M10 16h6"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                            />
                        </svg>
                    </button>
                </div>
            </div>

            <button
                type="button"
                className={`wiki__mobile-overlay ${isNavOpen || isTocOpen ? 'is-visible' : ''}`}
                aria-label="Close panels"
                onClick={() => {
                    setIsNavOpen(false);
                    setIsTocOpen(false);
                }}
            />

            <div className="wiki__layout">
                <div className="wiki__left-column wiki__left-column--desktop">
                    <div className="wiki__column-header">
                        <Link to="/#hero" className="wiki__back-home">
                            ← {t('wiki.backHome')}
                        </Link>
                    </div>
                    <WikiSidebar
                        data={sidebar}
                        activeCategory={category}
                        activePage={page}
                        className="wiki__left-nav--desktop"
                    />
                </div>

                <WikiSidebar
                    data={sidebar}
                    activeCategory={category}
                    activePage={page}
                    className={`wiki__mobile-drawer wiki__mobile-drawer--nav ${isNavOpen ? 'is-open' : ''}`}
                    onNavigate={() => setIsNavOpen(false)}
                />

                <main ref={contentRef} className={`wiki__content wiki__content--${contentPhase}`} aria-live="polite">
                    {isLoading && (
                        <div className="wiki__skeleton" aria-hidden="true">
                            <div className="wiki__skeleton-title" />
                            <div className="wiki__skeleton-meta" />
                            <div className="wiki__skeleton-line" />
                            <div className="wiki__skeleton-line" />
                            <div className="wiki__skeleton-line wiki__skeleton-line--short" />
                            <div className="wiki__skeleton-subtitle" />
                            <div className="wiki__skeleton-line" />
                            <div className="wiki__skeleton-line wiki__skeleton-line--mid" />
                        </div>
                    )}

                    {!isLoading && error && <p className="wiki__status wiki__status--error">{error}</p>}

                    {!isLoading && !error && meta && (
                        <>
                            <header className="wiki__content-header">
                                <h1 className="wiki__title">{meta.title}</h1>
                                {meta.updatedAt && (
                                    <p className="wiki__updated-at">
                                        {t('wiki.lastUpdate')} {meta.updatedAt}
                                    </p>
                                )}
                                {meta.description && <p className="wiki__description">{meta.description}</p>}
                            </header>
                            <article className="wiki__markdown" dangerouslySetInnerHTML={{ __html: html }} />
                        </>
                    )}
                </main>

                <div className="wiki__right-column wiki__right-column--desktop">
                    <div className="wiki__column-header">
                        <p className="wiki__eyebrow">{t('wiki.pageEyebrow')}</p>
                    </div>
                    <WikiToc title={t('wiki.onThisPage')} items={toc} className="wiki__toc--desktop" />
                </div>

                <WikiToc
                    title={t('wiki.onThisPage')}
                    items={toc}
                    className={`wiki__mobile-drawer wiki__mobile-drawer--toc ${isTocOpen ? 'is-open' : ''}`}
                    onNavigate={() => setIsTocOpen(false)}
                />
            </div>
        </div>
    );
}

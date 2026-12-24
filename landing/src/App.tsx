import { useCallback, useEffect, useRef, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Brand } from './components/Brand';
import { HeroIntro } from './components/HeroIntro';
import { HeroSection } from './components/hero/HeroSection';
import { Navbar } from './components/Navbar';
import { ScrollIndicator } from './components/ScrollIndicator';
import { Stage } from './components/Stage';
import { ThemeToggleFloating } from './components/ThemeToggleFloating';
import { FaqSection } from './components/faq/FaqSection';
import { PricingSection } from './components/pricing/PricingSection';
import { FeaturesSection } from './components/features/FeaturesSection';
import { TermsPage } from './components/legal/TermsPage';
import { Footer } from './components/Footer';
import { PrivacyPage } from './components/legal/PrivacyPage';
import { NotFoundPage } from './components/notFound/NotFoundPage';
import { WikiPage } from './components/wiki/WikiPage';
import { getPalette } from './constants/palette';
import { useLandingAnimation } from './hooks/useLandingAnimation';
import { useTranslation } from 'react-i18next';
import { smoothScrollToId } from './utils/scroll';

export default function App() {
    const location = useLocation();
    const isLandingRoute = location.pathname === '/';
    const { t, i18n } = useTranslation();
    const palette = getPalette();
    const [theme, setTheme] = useState<'dark' | 'light'>(() => {
        if (typeof window === 'undefined') return 'dark';
        const saved = window.localStorage.getItem('theme');
        return saved === 'light' ? 'light' : 'dark';
    });
    const [isNavbarVisible, setIsNavbarVisible] = useState(false);
    const [isHoveringBrandOrModel, setIsHoveringBrandOrModel] = useState(false);
    const stageRef = useRef<HTMLDivElement | null>(null);
    const brandRef = useRef<HTMLDivElement | null>(null);
    const indicatorRef = useRef<HTMLDivElement | null>(null);
    const introRef = useRef<HTMLElement | null>(null);
    const navbarRef = useRef<HTMLElement | null>(null);
    const navbarInnerRef = useRef<HTMLDivElement | null>(null);
    const handleNavbarVisibleChange = useCallback((value: boolean) => {
        setIsNavbarVisible(value);
    }, []);
    const handlePointerEnter = useCallback(() => {
        setIsHoveringBrandOrModel(true);
    }, []);
    const handlePointerLeave = useCallback(() => {
        setIsHoveringBrandOrModel(false);
    }, []);

    const handleThemeToggle = useCallback(() => {
        setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
    }, []);

    // The wiki sets its own, from the page shown.
    useEffect(() => {
        const titles: Record<string, string> = { '/': t('heroIntro.title'), '/terms': t('terms.title'), '/privacy': t('privacy.title') };
        if (location.pathname.startsWith('/wiki')) return;
        document.title = `${titles[location.pathname] ?? t('notFound.title')} · Splinter3D`;
    }, [location.pathname, t]);

    useEffect(() => {
        document.body.dataset.theme = theme;
        window.localStorage.setItem('theme', theme);
    }, [theme]);

    useEffect(() => {
        if (location.pathname !== '/' || !location.hash) return;

        const targetId = decodeURIComponent(location.hash.slice(1)).trim();
        if (!targetId) return;

        let attempts = 0;
        const maxAttempts = 12;

        const tryScroll = () => {
            const target = document.getElementById(targetId);
            if (target) {
                smoothScrollToId(targetId);
                return;
            }

            attempts += 1;
            if (attempts < maxAttempts) {
                window.setTimeout(tryScroll, 50);
            }
        };

        tryScroll();
    }, [location.hash, location.pathname]);

    const isInteractive = isNavbarVisible;
    const stageClassName = `${isInteractive ? 'interactive' : ''} ${isHoveringBrandOrModel ? 'is-hovered' : ''}`.trim();
    const brandClassName = `${isInteractive ? 'interactive' : ''} ${isHoveringBrandOrModel ? 'is-hovered' : ''}`.trim();

    useLandingAnimation({
        isEnabled: isLandingRoute,
        palette,
        stageRef,
        brandRef,
        indicatorRef,
        introRef,
        navbarRef,
        navbarInnerRef,
        onNavbarVisibleChange: handleNavbarVisibleChange,
    });

    return (
        <div className="app">
            <Navbar
                isVisible={isLandingRoute ? isNavbarVisible : true}
                ref={isLandingRoute ? navbarRef : undefined}
                innerRef={isLandingRoute ? navbarInnerRef : undefined}
                isInternalPage={!isLandingRoute}
            />

            <Routes>
                <Route
                    path="/"
                    element={
                        <>
                            <Stage
                                ref={stageRef}
                                className={stageClassName}
                                onMouseEnter={isInteractive ? handlePointerEnter : undefined}
                                onMouseLeave={isInteractive ? handlePointerLeave : undefined}
                                onClick={isInteractive ? () => smoothScrollToId('hero') : undefined}
                            />
                            <HeroIntro palette={palette} ref={introRef} />
                            <Brand
                                palette={palette}
                                className={brandClassName}
                                onMouseEnter={isInteractive ? handlePointerEnter : undefined}
                                onMouseLeave={isInteractive ? handlePointerLeave : undefined}
                                onClick={isInteractive ? () => smoothScrollToId('hero') : undefined}
                                ref={brandRef}
                            />
                            <ScrollIndicator ref={indicatorRef} />
                            <main>
                                <div className="scroll-space" aria-hidden="true" />
                                <HeroSection />
                                <FeaturesSection />
                                <PricingSection />
                                <FaqSection />
                            </main>
                        </>
                    }
                />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/wiki" element={<WikiPage key={i18n.language} />} />
                <Route path="/wiki/:category/:page" element={<WikiPage key={i18n.language} />} />
                <Route path="*" element={<NotFoundPage />} />
            </Routes>
            <ThemeToggleFloating theme={theme} onToggleTheme={handleThemeToggle} />
            <Footer />
        </div>
    );
}

import { useRef, useState, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FeatureIcon, FeatureIconType } from '../hero/FeatureIcon';
import { useRevealOnScroll } from '../../hooks/useRevealOnScroll';
import { DownloadMenu } from '../DownloadMenu';

const FEATURE_KEYS: FeatureIconType[] = ['split', 'assembly', 'optimize', 'guide'];
const EXIT_MS = 180;
const ENTER_MS = 220;
const AUTO_MS = 7000;

export function FeaturesSection() {
    const { t } = useTranslation();
    const sectionRef = useRef<HTMLElement | null>(null);
    const isRevealed = useRevealOnScroll(sectionRef, 0.05);
    const [selectedFeature, setSelectedFeature] = useState<FeatureIconType>('split');
    const [displayedFeature, setDisplayedFeature] = useState<FeatureIconType>('split');
    const [transitionDirection, setTransitionDirection] = useState<1 | -1>(1);
    const [transitionPhase, setTransitionPhase] = useState<'idle' | 'exit' | 'enter'>('idle');
    const exitTimerRef = useRef<number | null>(null);
    const enterTimerRef = useRef<number | null>(null);
    const autoTimerRef = useRef<number | null>(null);
    const [isAutoPaused, setIsAutoPaused] = useState(false);
    const progressTimerRef = useRef<number | null>(null);
    const lastAutoStartRef = useRef<number | null>(null);
    const [progress, setProgress] = useState(0);
    const remainingRef = useRef<number | null>(null);

    const clearTimers = useCallback(() => {
        if (exitTimerRef.current !== null) {
            window.clearTimeout(exitTimerRef.current);
            exitTimerRef.current = null;
        }
        if (enterTimerRef.current !== null) {
            window.clearTimeout(enterTimerRef.current);
            enterTimerRef.current = null;
        }
    }, []);

    useEffect(() => {
        return () => {
            clearTimers();
            if (autoTimerRef.current !== null) {
                window.clearTimeout(autoTimerRef.current);
                autoTimerRef.current = null;
            }
            if (progressTimerRef.current !== null) {
                window.clearInterval(progressTimerRef.current);
                progressTimerRef.current = null;
            }
            remainingRef.current = null;
        };
    }, [clearTimers]);

    

    const switchFeature = useCallback(
        (feature: FeatureIconType, forcedDirection?: 1 | -1) => {
            if (feature === selectedFeature && transitionPhase === 'idle') return;

            const currentIndex = FEATURE_KEYS.indexOf(selectedFeature);
            const nextIndex = FEATURE_KEYS.indexOf(feature);
            const direction =
                forcedDirection ?? (nextIndex > currentIndex ? 1 : -1);

            setSelectedFeature(feature);
            setTransitionDirection(direction);

            clearTimers();
            setTransitionPhase('exit');

            exitTimerRef.current = window.setTimeout(() => {
                setDisplayedFeature(feature);
                setTransitionPhase('enter');

                enterTimerRef.current = window.setTimeout(() => {
                    setTransitionPhase('idle');
                }, ENTER_MS);
            }, EXIT_MS);
            remainingRef.current = null;
            lastAutoStartRef.current = Date.now();
            setProgress(0);
        },
        [selectedFeature, transitionPhase, clearTimers],
    );

    const navigateFeature = useCallback(
        (direction: 1 | -1) => {
            const currentIndex = FEATURE_KEYS.indexOf(selectedFeature);
            const nextIndex = (currentIndex + direction + FEATURE_KEYS.length) % FEATURE_KEYS.length;
            switchFeature(FEATURE_KEYS[nextIndex], direction);
        },
        [selectedFeature, switchFeature],
    );

    useEffect(() => {
        const clearAuto = () => {
            if (autoTimerRef.current !== null) {
                window.clearTimeout(autoTimerRef.current);
                autoTimerRef.current = null;
            }
            if (progressTimerRef.current !== null) {
                window.clearInterval(progressTimerRef.current);
                progressTimerRef.current = null;
            }
        };

        if (isAutoPaused) {
            clearAuto();
            return;
        }

        clearAuto();

        const scheduleAuto = (delay: number) => {
            if (autoTimerRef.current !== null) window.clearTimeout(autoTimerRef.current);
            autoTimerRef.current = window.setTimeout(() => {
                const idx = FEATURE_KEYS.indexOf(selectedFeature);
                const next = (idx + 1) % FEATURE_KEYS.length;
                switchFeature(FEATURE_KEYS[next], 1);
                remainingRef.current = null;
                lastAutoStartRef.current = Date.now();
                scheduleAuto(AUTO_MS);
            }, delay) as unknown as number;
        };

        const delay = remainingRef.current ?? AUTO_MS;
        lastAutoStartRef.current = Date.now() - ((remainingRef.current != null) ? (AUTO_MS - remainingRef.current) : 0);
        scheduleAuto(delay);

        progressTimerRef.current = window.setInterval(() => {
            const start = lastAutoStartRef.current ?? Date.now();
            const currentDuration = remainingRef.current ?? AUTO_MS;
            const elapsed = Date.now() - start;
            const pct = Math.min(100, Math.max(0, (elapsed / currentDuration) * 100));
            setProgress(pct);
        }, 100) as unknown as number;

        return () => clearAuto();
    }, [selectedFeature, isAutoPaused, switchFeature]);

    const showcaseAnimationClass =
        transitionPhase === 'idle'
            ? ''
            : transitionPhase === 'exit'
              ? transitionDirection === 1
                  ? 'features__showcase-content--exit-next'
                  : 'features__showcase-content--exit-prev'
              : transitionDirection === 1
                ? 'features__showcase-content--enter-next'
                : 'features__showcase-content--enter-prev';

    return (
        <section
            id="features"
            className={`features ${isRevealed ? 'features--revealed' : ''}`}
            ref={sectionRef}
            aria-label={t('features.sectionAria')}
        >
            <div className="features__container">
                {/* Headline */}
                <div className="features__headline-wrapper">
                    <h2 className="features__headline">
                        {t('features.headline.line1')}{' '}
                        <span className="features__headline-accent">
                            {t('features.headline.accent')}
                        </span>
                    </h2>
                </div>

                {/* Showcase */}
                <div
                    className={`features__showcase ${isAutoPaused ? 'features__showcase--paused' : ''}`}
                    onMouseEnter={() => {
                        const start = lastAutoStartRef.current ?? Date.now();
                        const currentDuration = remainingRef.current ?? AUTO_MS;
                        const elapsed = Date.now() - start;
                        remainingRef.current = Math.max(0, currentDuration - elapsed);
                        setIsAutoPaused(true);
                    }}
                    onMouseLeave={() => setIsAutoPaused(false)}
                >
                    <div className={`features__showcase-content ${showcaseAnimationClass}`}>
                        <div className="features__showcase-text">
                            <div className="features__showcase-icon">
                                <FeatureIcon type={displayedFeature} />
                            </div>
                            <h3 className="features__showcase-title">
                                {t(`features.showcaseFeatures.${displayedFeature}.showcaseTitle`)}
                            </h3>
                            <p className="features__showcase-desc">
                                {t(`features.showcaseFeatures.${displayedFeature}.showcaseDescription`)}
                            </p>
                            <DownloadMenu
                                triggerLabel={t('features.cta')}
                                triggerClassName="features__showcase-cta"
                                menuClassName="download-menu__panel--features"
                                triggerIcon={(
                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className="features__showcase-cta-arrow"
                                    >
                                        <line x1="5" y1="12" x2="19" y2="12" />
                                        <polyline points="12 5 19 12 12 19" />
                                    </svg>
                                )}
                            />
                        </div>
                        <div className="features__showcase-visual">
                            <div className="features__showcase-frame">
                                <img
                                    src={`/images/features/${displayedFeature}.png`}
                                    onError={(e) => {
                                        e.currentTarget.src = `/images/features/${displayedFeature}.svg`;
                                    }}
                                    alt={t(`features.showcaseFeatures.${displayedFeature}.showcaseTitle`)}
                                    className="features__showcase-image"
                                />
                            </div>
                        </div>
                    </div>

                    {/* thin progress bar at bottom of showcase */}
                    <div className="features__progress" aria-hidden="true">
                        <div
                            className="features__progress-fill"
                            style={{ transform: `scaleX(${progress / 100})` }}
                        />
                    </div>

                    {/* Navigation arrows */}
                    <button
                        className="features__showcase-nav features__showcase-nav--prev"
                        onClick={() => navigateFeature(-1)}
                        aria-label="Previous feature"
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="15 18 9 12 15 6" />
                        </svg>
                    </button>
                    <button
                        className="features__showcase-nav features__showcase-nav--next"
                        onClick={() => navigateFeature(1)}
                        aria-label="Next feature"
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="9 6 15 12 9 18" />
                        </svg>
                    </button>
                </div>

                {/* Feature cards grid */}
                <nav className="features__grid" aria-label={t('features.gridLabel')}>
                    {FEATURE_KEYS.map((feature) => (
                        <button
                            key={feature}
                            className={`features__card ${selectedFeature === feature ? 'features__card--active' : ''}`}
                            onClick={() => switchFeature(feature)}
                            aria-pressed={selectedFeature === feature}
                        >
                            <div className="features__card-icon">
                                <FeatureIcon type={feature} />
                            </div>
                            <h4 className="features__card-title">
                                {t(`features.gridFeatures.${feature}.title`)}
                            </h4>
                            <p className="features__card-desc">
                                {t(`features.gridFeatures.${feature}.description`)}
                            </p>
                        </button>
                    ))}
                </nav>
            </div>
        </section>
    );
}

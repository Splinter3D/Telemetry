import { useTranslation } from 'react-i18next';

type Props = {
    theme: 'dark' | 'light';
    onToggleTheme: () => void;
};

export function ThemeToggleFloating({ theme, onToggleTheme }: Props) {
    const { t } = useTranslation();
    const isDark = theme === 'dark';

    return (
        <button
            type="button"
            className={`theme-toggle-fab ${isDark ? 'is-dark' : 'is-light'}`}
            onClick={onToggleTheme}
            aria-label={isDark ? t('theme.switchToLight') : t('theme.switchToDark')}
            title={isDark ? t('theme.modeLight') : t('theme.modeDark')}
        >
            {isDark ? (
                <svg viewBox="0 0 24 24" className="theme-toggle-fab__icon theme-toggle-fab__icon--moon">
                    <path
                        d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 1 0 9.79 9.79Z"
                        fill="currentColor"
                    />
                </svg>
            ) : (
                <svg viewBox="0 0 24 24" className="theme-toggle-fab__icon theme-toggle-fab__icon--sun">
                    <circle cx="12" cy="12" r="4" fill="currentColor" />
                    <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                        <line x1="12" y1="2" x2="12" y2="5" />
                        <line x1="12" y1="19" x2="12" y2="22" />
                        <line x1="2" y1="12" x2="5" y2="12" />
                        <line x1="19" y1="12" x2="22" y2="12" />
                        <line x1="4.9" y1="4.9" x2="7" y2="7" />
                        <line x1="17" y1="17" x2="19.1" y2="19.1" />
                        <line x1="4.9" y1="19.1" x2="7" y2="17" />
                        <line x1="17" y1="7" x2="19.1" y2="4.9" />
                    </g>
                </svg>
            )}
        </button>
    );
}

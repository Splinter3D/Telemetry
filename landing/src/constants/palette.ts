const FALLBACKS = {
    ORANGE: '#f9a339',
    DARK_GRAY: '#5e5768',
    BLUE: '#4f5c7d',
    LIGHT_GRAY: '#b4b4b4',
    LIGHT_BLUE: '#e8e9f3',
};

function readVar(name: string, fallback: string) {
    if (typeof window === 'undefined' || typeof document === 'undefined' || !document.documentElement) {
        return fallback;
    }
    const value = getComputedStyle(document.documentElement).getPropertyValue(name);
    return value?.trim() || fallback;
}

export type Palette = {
    ORANGE: string;
    DARK_GRAY: string;
    BLUE: string;
    LIGHT_GRAY: string;
    LIGHT_BLUE: string;
};

export function getPalette(): Palette {
    return {
        ORANGE: readVar('--orange', FALLBACKS.ORANGE),
        DARK_GRAY: readVar('--dark-gray', FALLBACKS.DARK_GRAY),
        BLUE: readVar('--blue', FALLBACKS.BLUE),
        LIGHT_GRAY: readVar('--light-gray', FALLBACKS.LIGHT_GRAY),
        LIGHT_BLUE: readVar('--light-blue', FALLBACKS.LIGHT_BLUE),
    };
}

export const PALETTE = getPalette();

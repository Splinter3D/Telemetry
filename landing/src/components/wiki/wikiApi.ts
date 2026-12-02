import type { WikiSidebarData } from './types';

function isHtml(response: Response, text?: string): boolean {
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('text/html')) return true;
    if (text) {
        const trimmed = text.trimStart().toLowerCase();
        return trimmed.startsWith('<!doctype') || trimmed.startsWith('<html') || trimmed.startsWith('<head');
    }
    return false;
}

async function parseJsonResponse<T>(response: Response, fallbackMessage: string): Promise<T> {
    if (!response.ok || isHtml(response)) {
        throw new Error(fallbackMessage);
    }

    return response.json() as Promise<T>;
}

const sidebarCache = new Map<string, Promise<WikiSidebarData>>();
const loadedSidebars = new Map<string, WikiSidebarData>();

export function getCachedWikiSidebar(language: string): WikiSidebarData | null {
    return loadedSidebars.get(language) ?? null;
}

export function loadWikiSidebar(language: string): Promise<WikiSidebarData> {
    const cached = sidebarCache.get(language);
    if (cached) return cached;

    const promise = (async () => {
        try {
            const primary = await fetch(`/wiki/${language}/sidebar.json`);

            if (primary.ok && !isHtml(primary)) {
                const data = await parseJsonResponse<WikiSidebarData>(primary, 'Unable to load wiki sidebar');
                loadedSidebars.set(language, data);
                return data;
            }

            if (language !== 'fr') {
                const fallback = await fetch('/wiki/fr/sidebar.json');
                if (fallback.ok && !isHtml(fallback)) {
                    const data = await parseJsonResponse<WikiSidebarData>(fallback, 'Unable to load fallback wiki sidebar');
                    loadedSidebars.set(language, data);
                    return data;
                }
            }

            throw new Error('Unable to load wiki sidebar');
        } catch (err) {
            sidebarCache.delete(language);
            loadedSidebars.delete(language);
            throw err;
        }
    })();

    sidebarCache.set(language, promise);
    return promise;
}

if (typeof window !== 'undefined') {
    loadWikiSidebar('fr').catch(() => {});
    loadWikiSidebar('en').catch(() => {});
}

async function fetchMarkdown(url: string): Promise<string | null> {
    try {
        const res = await fetch(url);
        if (!res.ok || isHtml(res)) return null;
        const text = await res.text();
        return isHtml(res, text) ? null : text;
    } catch {
        return null;
    }
}

export async function loadWikiMarkdown(language: string, category: string, slug: string): Promise<string> {
    const primary = await fetchMarkdown(`/wiki/${language}/${category}/${slug}.md`);
    if (primary !== null) return primary;

    if (language !== 'fr') {
        const fallback = await fetchMarkdown(`/wiki/fr/${category}/${slug}.md`);
        if (fallback !== null) return fallback;
    }

    throw new Error('Wiki document not found');
}

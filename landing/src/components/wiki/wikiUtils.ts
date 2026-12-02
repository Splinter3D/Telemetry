import type { WikiSidebarData } from './types';

export function categoryFolderToUrlSlug(folderId: string): string {
    return folderId.replace(/^\d+-/, '');
}

export function findCategoryFolderIdFromSlug(slug: string, categories: { id: string }[]): string | null {
    if (!slug) return null;
    const match = categories.find(
        (c) => c.id === slug || categoryFolderToUrlSlug(c.id) === slug || c.id.endsWith(`-${slug}`),
    );
    return match?.id ?? null;
}

export function findPageId(sidebar: WikiSidebarData | null, pageSlug: string | undefined): string | null {
    if (!sidebar || !pageSlug) return null;

    for (const category of sidebar.categories) {
        const page = category.pages.find((p) => p.slug === pageSlug);
        if (page) return page.id || page.slug;
    }

    return null;
}

export type MatchedRoute = {
    categorySlug: string;
    pageSlug: string;
};

export function findMatchingPageRoute(
    activePageId: string | null,
    currentCategorySlug: string | undefined,
    targetSidebar: WikiSidebarData,
): MatchedRoute | null {
    const categories = targetSidebar.categories;
    if (!categories || categories.length === 0) return null;

    // 1. Direct match by page ID or slug in target sidebar
    if (activePageId) {
        for (const cat of categories) {
            const pageMatch = cat.pages.find((p) => p.id === activePageId || p.slug === activePageId);
            if (pageMatch) {
                return {
                    categorySlug: categoryFolderToUrlSlug(cat.id),
                    pageSlug: pageMatch.slug,
                };
            }
        }
    }

    // 2. Fallback: match category if present, and take its first page
    if (currentCategorySlug) {
        const catMatch = categories.find(
            (c) => categoryFolderToUrlSlug(c.id) === currentCategorySlug || c.id === currentCategorySlug,
        );
        if (catMatch && catMatch.pages.length > 0) {
            return {
                categorySlug: categoryFolderToUrlSlug(catMatch.id),
                pageSlug: catMatch.pages[0].slug,
            };
        }
    }

    // 3. Fallback: first page of first category in target sidebar
    const firstCat = categories[0];
    if (firstCat && firstCat.pages.length > 0) {
        return {
            categorySlug: categoryFolderToUrlSlug(firstCat.id),
            pageSlug: firstCat.pages[0].slug,
        };
    }

    return null;
}

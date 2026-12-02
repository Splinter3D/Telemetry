export type WikiPageEntry = {
    id?: string;
    title: string;
    slug: string;
    description?: string;
};

export type WikiCategory = {
    id: string;
    title: string;
    pages: WikiPageEntry[];
};

export type WikiSidebarData = {
    title: string;
    categories: WikiCategory[];
};

export type WikiFrontMatter = {
    title: string;
    updatedAt?: string;
    description?: string;
};

export type WikiTocItem = {
    id: string;
    text: string;
    level: 2 | 3;
};

export type ParsedWikiDocument = {
    meta: WikiFrontMatter;
    html: string;
    toc: WikiTocItem[];
};

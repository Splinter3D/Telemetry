import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { WikiSidebarData } from './types';
import { categoryFolderToUrlSlug } from './wikiUtils';

type Props = {
    data: WikiSidebarData | null;
    activeCategory?: string;
    activePage?: string;
    className?: string;
    onNavigate?: () => void;
};

export function WikiSidebar({ data, activeCategory, activePage, className, onNavigate }: Props) {
    const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({});

    // S'assurer que la catégorie active est toujours ouverte lors de la navigation
    useEffect(() => {
        if (!activeCategory || !data) return;

        const categoryId = data.categories.find(
            (c) => c.id === activeCategory || categoryFolderToUrlSlug(c.id) === activeCategory,
        )?.id;

        if (categoryId) {
            setOpenCategories((prev) => ({
                ...prev,
                [categoryId]: true,
            }));
        }
    }, [activeCategory, data]);

    if (!data) {
        return null;
    }

    const asideClassName = className ? `wiki__left-nav ${className}` : 'wiki__left-nav';

    return (
        <aside className={asideClassName} aria-label={data.title}>
            <p className="wiki__left-title">{data.title}</p>
            <nav className="wiki__left-groups">
                {data.categories.map((category) => {
                    const isOpen = openCategories[category.id] || false;

                    return (
                        <details
                            key={category.id}
                            className="wiki__left-details"
                            open={isOpen}
                            onToggle={(e) => {
                                const newState = (e.target as HTMLDetailsElement).open;
                                setOpenCategories((prev) => ({
                                    ...prev,
                                    [category.id]: newState,
                                }));
                            }}
                        >
                            <summary className="wiki__left-summary">
                                <span>{category.title}</span>
                                <span className="wiki__left-chevron" aria-hidden="true">
                                    ›
                                </span>
                            </summary>
                            <ul className="wiki__left-pages">
                                {category.pages.map((page) => {
                                    const isActive =
                                        (category.id === activeCategory ||
                                            categoryFolderToUrlSlug(category.id) === activeCategory) &&
                                        page.slug === activePage;

                                    return (
                                        <li key={page.slug}>
                                            <Link
                                                to={`/wiki/${categoryFolderToUrlSlug(category.id)}/${page.slug}`}
                                                className={`wiki__left-link ${isActive ? 'is-active' : ''}`}
                                                aria-current={isActive ? 'page' : undefined}
                                                onClick={onNavigate}
                                            >
                                                {page.title}
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </details>
                    );
                })}
            </nav>
        </aside>
    );
}

import type { WikiTocItem } from './types';

type Props = {
    title: string;
    items: WikiTocItem[];
    className?: string;
    onNavigate?: () => void;
};

export function WikiToc({ title, items, className, onNavigate }: Props) {
    if (!items.length) {
        return null;
    }

    const asideClassName = className ? `wiki__toc ${className}` : 'wiki__toc';

    const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        e.preventDefault();
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        onNavigate?.();
    };

    return (
        <aside className={asideClassName} aria-label={title}>
            <p className="wiki__toc-title">{title}</p>
            <ul className="wiki__toc-list">
                {items.map((item) => (
                    <li key={item.id} className={`wiki__toc-item wiki__toc-item--${item.level}`}>
                        <a
                            className="wiki__toc-link"
                            href={`#${item.id}`}
                            onClick={(e) => handleLinkClick(e, item.id)}
                        >
                            {item.text}
                        </a>
                    </li>
                ))}
            </ul>
        </aside>
    );
}

type Props = {
    items: string[];
};

export function LegalList({ items }: Props) {
    return (
        <ul className="legal__list">
            {items.map((item, i) => (
                <li key={i} className="legal__list-item">
                    {item}
                </li>
            ))}
        </ul>
    );
}

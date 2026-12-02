import { ReactNode } from 'react';

type Props = {
    title: string;
    children: ReactNode;
};

export function LegalSection({ title, children }: Props) {
    return (
        <section className="legal__section">
            <h2 className="legal__section-title">{title}</h2>
            <div className="legal__section-content">{children}</div>
        </section>
    );
}

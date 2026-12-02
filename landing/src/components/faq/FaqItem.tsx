type Props = {
    id: string;
    question: string;
    answer: string;
    isOpen: boolean;
    onToggle: () => void;
};

export function FaqItem({ id, question, answer, isOpen, onToggle }: Props) {
    const buttonId = `faq-trigger-${id}`;
    const panelId = `faq-panel-${id}`;

    return (
        <li className={`faq__item ${isOpen ? 'faq__item--open' : ''}`}>
            <h3 className="faq__item-heading">
                <button
                    id={buttonId}
                    type="button"
                    className="faq__trigger"
                    onClick={onToggle}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                >
                    <span className="faq__question-text">{question}</span>
                    <svg
                        className="faq__chevron"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <polyline points="6 9 12 15 18 9" />
                    </svg>
                </button>
            </h3>
            <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className="faq__collapse"
            >
                <div className="faq__collapse-inner">
                    <p className="faq__answer">{answer}</p>
                </div>
            </div>
        </li>
    );
}

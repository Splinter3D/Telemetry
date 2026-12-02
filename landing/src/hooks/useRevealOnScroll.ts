import { RefObject, useEffect, useState } from 'react';

export function useRevealOnScroll(
    ref: RefObject<HTMLElement | null>,
    threshold = 0.1,
): boolean {
    const [isRevealed, setIsRevealed] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsRevealed(true);
                    observer.disconnect();
                }
            },
            { threshold },
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, [ref, threshold]);

    return isRevealed;
}

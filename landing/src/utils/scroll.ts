/**
 * Smoothly scrolls the document to the element with the given id.
 *
 * If the element is not found nothing happens. `behavior: 'smooth'` is used
 * to let the browser handle the transition, ensuring it's interruptible.
 */
export function smoothScrollToId(id: string): void {
    if (typeof window === 'undefined') return;
    const el = document.getElementById(id);
    if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

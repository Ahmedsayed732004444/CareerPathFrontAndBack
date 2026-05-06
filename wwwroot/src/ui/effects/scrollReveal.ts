import { qsa } from '../../shared/dom';

export function initScrollReveal(): void {
  if (!('IntersectionObserver' in window)) {
    qsa<HTMLElement>(document, '.reveal, .reveal-group').forEach((el) =>
      el.classList.add('is-visible'),
    );
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        (entry.target as HTMLElement).classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' },
  );

  qsa<HTMLElement>(document, '.reveal, .reveal-group').forEach((el) => observer.observe(el));
}

export function bindHtmxReveal(): void {
  const w = window as unknown as { htmx?: unknown };
  if (!w.htmx) return;
  document.addEventListener('htmx:afterSwap', () => initScrollReveal());
}


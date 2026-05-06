import { qsa } from '../../shared/dom';

export function animateCounters(): void {
  qsa<HTMLElement>(document, '.stat-count, .admin-stat-val').forEach((el) => {
    const target = parseInt(el.textContent?.replace(/[^0-9]/g, '') ?? '', 10);
    if (!Number.isFinite(target) || target <= 0 || target > 9999) return;

    let start = 0;
    const duration = 900;

    const step = (timestamp: number): void => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
      el.textContent = Math.round(eased * target).toString();
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  });
}


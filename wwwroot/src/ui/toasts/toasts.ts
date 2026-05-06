import { byId } from '../../shared/dom';

export function autoDismissToasts(): void {
  (['toast-success', 'toast-error', 'toast-warning'] as const).forEach((id) => {
    const t = byId<HTMLElement>(id);
    if (!t) return;
    setTimeout(() => {
      t.style.transition = 'opacity 0.4s, transform 0.4s';
      t.style.opacity = '0';
      t.style.transform = 'translateX(20px)';
      setTimeout(() => t.remove(), 400);
    }, 4000);
  });
}


import { qs } from '../../shared/dom';

type ToggleNavMenu = (button: HTMLElement) => void;

export const toggleNavMenu: ToggleNavMenu = (button) => {
  const nav = qs<HTMLElement>(document, '.cp-nav');
  const navLinks = qs<HTMLElement>(document, '.cp-nav-links');
  if (!nav || !navLinks) return;

  const isExpanded = button.getAttribute('aria-expanded') === 'true';

  button.setAttribute('aria-expanded', String(!isExpanded));
  navLinks.classList.toggle('cp-nav-open');
  nav.classList.toggle('cp-nav-open');

  document.body.style.overflow = !isExpanded ? 'hidden' : '';

  if (!isExpanded) {
    setTimeout(() => {
      const closeMenu = (e: MouseEvent): void => {
        if (!nav.contains(e.target as Node)) {
          toggleNavMenu(button);
          document.removeEventListener('click', closeMenu);
        }
      };
      document.addEventListener('click', closeMenu);

      const closeOnEsc = (e: KeyboardEvent): void => {
        if (e.key === 'Escape') {
          toggleNavMenu(button);
          document.removeEventListener('keydown', closeOnEsc);
        }
      };
      document.addEventListener('keydown', closeOnEsc);
    }, 100);
  }
};


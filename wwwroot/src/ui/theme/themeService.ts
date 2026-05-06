import { byId, qs } from '../../shared/dom';

const STORAGE_KEY = 'cp-theme';

function isDark(): boolean {
  return document.documentElement.classList.contains('dark');
}

function updateToggleIcon(): void {
  const btn = byId<HTMLButtonElement>('cp-theme-toggle');
  if (!btn) return;

  const icon = qs<SVGElement>(btn, '.cp-theme-icon');
  if (icon) {
    icon.innerHTML = isDark()
      ? '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/>'
      : '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/>';
  }

  btn.setAttribute('aria-label', isDark() ? 'Switch to light mode' : 'Switch to dark mode');
}

function setDark(dark: boolean, persist = true): void {
  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light');
    } catch {
      // best-effort
    }
  }

  document.documentElement.classList.toggle('dark', dark);
  updateToggleIcon();
}

function toggle(): void {
  setDark(!isDark());
}

export const themeService = {
  isDark,
  setDark,
  toggle,
  updateToggleIcon,
  bindSystemThemeSync(): void {
    const m = window.matchMedia('(prefers-color-scheme:dark)');
    const onChange = (): void => {
      // Only follow system when user hasn't chosen explicitly.
      if (!localStorage.getItem(STORAGE_KEY)) setDark(m.matches, false);
    };

    if (m.addEventListener) m.addEventListener('change', onChange);
  },
};


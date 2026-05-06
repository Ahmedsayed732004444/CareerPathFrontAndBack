import { animateCounters } from '../ui/effects/counters';
import { bindHtmxReveal, initScrollReveal } from '../ui/effects/scrollReveal';
import { bindDoubleSubmitGuard } from '../ui/forms/doubleSubmitGuard';
import { toggleNavMenu } from '../ui/nav/navMenu';
import { themeService } from '../ui/theme/themeService';
import { autoDismissToasts } from '../ui/toasts/toasts';

declare global {
  interface Window {
    CP: {
      theme: typeof themeService;
    };
    toggleNavMenu: (button: HTMLElement) => void;
  }
}

window.CP = window.CP ?? { theme: themeService };
window.CP.theme = themeService;
window.toggleNavMenu = toggleNavMenu;

document.addEventListener('DOMContentLoaded', () => {
  themeService.updateToggleIcon();
  themeService.bindSystemThemeSync();

  initScrollReveal();
  bindHtmxReveal();
  animateCounters();
  autoDismissToasts();
  bindDoubleSubmitGuard();
});


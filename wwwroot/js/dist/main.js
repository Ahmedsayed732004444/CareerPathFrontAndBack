"use strict";
(() => {
  // wwwroot/src/shared/dom.ts
  function byId(id) {
    const el = document.getElementById(id);
    return el instanceof HTMLElement ? el : null;
  }
  function qs(root, selector) {
    return root.querySelector(selector);
  }
  function qsa(root, selector) {
    return Array.from(root.querySelectorAll(selector));
  }

  // wwwroot/src/ui/effects/counters.ts
  function animateCounters() {
    qsa(document, ".stat-count, .admin-stat-val").forEach((el) => {
      const target = parseInt(el.textContent?.replace(/[^0-9]/g, "") ?? "", 10);
      if (!Number.isFinite(target) || target <= 0 || target > 9999) return;
      let start = 0;
      const duration = 900;
      const step = (timestamp) => {
        if (!start) start = timestamp;
        const progress = Math.min((timestamp - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target).toString();
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  // wwwroot/src/ui/effects/scrollReveal.ts
  function initScrollReveal() {
    if (!("IntersectionObserver" in window)) {
      qsa(document, ".reveal, .reveal-group").forEach(
        (el) => el.classList.add("is-visible")
      );
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    qsa(document, ".reveal, .reveal-group").forEach((el) => observer.observe(el));
  }
  function bindHtmxReveal() {
    const w = window;
    if (!w.htmx) return;
    document.addEventListener("htmx:afterSwap", () => initScrollReveal());
  }

  // wwwroot/src/ui/forms/doubleSubmitGuard.ts
  function bindDoubleSubmitGuard() {
    document.addEventListener("submit", (e) => {
      const form = e.target;
      if (!(form instanceof HTMLFormElement)) return;
      if (e.defaultPrevented) return;
      const w = window;
      if (w.jQuery && w.jQuery.validator && w.jQuery(form).data("validator")) {
        if (!w.jQuery(form).valid()) return;
      }
      const submitBtns = form.querySelectorAll(
        'button[type="submit"], input[type="submit"]'
      );
      setTimeout(() => {
        submitBtns.forEach((btn) => {
          if (btn.disabled) return;
          btn.disabled = true;
          if (btn instanceof HTMLButtonElement) {
            btn.dataset["originalText"] = btn.innerHTML;
            btn.innerHTML = "Wait...";
          } else {
            btn.dataset["originalValue"] = btn.value;
            btn.value = "Wait...";
          }
          btn.style.opacity = "0.7";
          btn.style.cursor = "not-allowed";
        });
      }, 10);
    });
  }

  // wwwroot/src/ui/nav/navMenu.ts
  var toggleNavMenu = (button) => {
    const nav = qs(document, ".cp-nav");
    const navLinks = qs(document, ".cp-nav-links");
    if (!nav || !navLinks) return;
    const isExpanded = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!isExpanded));
    navLinks.classList.toggle("cp-nav-open");
    nav.classList.toggle("cp-nav-open");
    document.body.style.overflow = !isExpanded ? "hidden" : "";
    if (!isExpanded) {
      setTimeout(() => {
        const closeMenu = (e) => {
          if (!nav.contains(e.target)) {
            toggleNavMenu(button);
            document.removeEventListener("click", closeMenu);
          }
        };
        document.addEventListener("click", closeMenu);
        const closeOnEsc = (e) => {
          if (e.key === "Escape") {
            toggleNavMenu(button);
            document.removeEventListener("keydown", closeOnEsc);
          }
        };
        document.addEventListener("keydown", closeOnEsc);
      }, 100);
    }
  };

  // wwwroot/src/ui/theme/themeService.ts
  var STORAGE_KEY = "cp-theme";
  function isDark() {
    return document.documentElement.classList.contains("dark");
  }
  function updateToggleIcon() {
    const btn = byId("cp-theme-toggle");
    if (!btn) return;
    const icon = qs(btn, ".cp-theme-icon");
    if (icon) {
      icon.innerHTML = isDark() ? '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/>' : '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/>';
    }
    btn.setAttribute("aria-label", isDark() ? "Switch to light mode" : "Switch to dark mode");
  }
  function setDark(dark, persist = true) {
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, dark ? "dark" : "light");
      } catch {
      }
    }
    document.documentElement.classList.toggle("dark", dark);
    updateToggleIcon();
  }
  function toggle() {
    setDark(!isDark());
  }
  var themeService = {
    isDark,
    setDark,
    toggle,
    updateToggleIcon,
    bindSystemThemeSync() {
      const m = window.matchMedia("(prefers-color-scheme:dark)");
      const onChange = () => {
        if (!localStorage.getItem(STORAGE_KEY)) setDark(m.matches, false);
      };
      if (m.addEventListener) m.addEventListener("change", onChange);
    }
  };

  // wwwroot/src/ui/toasts/toasts.ts
  function autoDismissToasts() {
    ["toast-success", "toast-error", "toast-warning"].forEach((id) => {
      const t = byId(id);
      if (!t) return;
      setTimeout(() => {
        t.style.transition = "opacity 0.4s, transform 0.4s";
        t.style.opacity = "0";
        t.style.transform = "translateX(20px)";
        setTimeout(() => t.remove(), 400);
      }, 4e3);
    });
  }

  // wwwroot/src/app/main.ts
  window.CP = window.CP ?? { theme: themeService };
  window.CP.theme = themeService;
  window.toggleNavMenu = toggleNavMenu;
  document.addEventListener("DOMContentLoaded", () => {
    themeService.updateToggleIcon();
    themeService.bindSystemThemeSync();
    initScrollReveal();
    bindHtmxReveal();
    animateCounters();
    autoDismissToasts();
    bindDoubleSubmitGuard();
  });
})();
//# sourceMappingURL=main.js.map

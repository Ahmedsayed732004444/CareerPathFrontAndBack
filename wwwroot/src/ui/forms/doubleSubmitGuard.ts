export function bindDoubleSubmitGuard(): void {
  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (!(form instanceof HTMLFormElement)) return;
    if (e.defaultPrevented) return;

    // Respect jQuery validation when present.
    const w = window as unknown as {
      jQuery?: ((el: unknown) => { data: (key: string) => unknown; valid: () => boolean }) & {
        validator?: unknown;
      };
    };
    if (w.jQuery && w.jQuery.validator && w.jQuery(form).data('validator')) {
      if (!w.jQuery(form).valid()) return;
    }

    const submitBtns = form.querySelectorAll<HTMLButtonElement | HTMLInputElement>(
      'button[type="submit"], input[type="submit"]',
    );

    setTimeout(() => {
      submitBtns.forEach((btn) => {
        if (btn.disabled) return;
        btn.disabled = true;

        if (btn instanceof HTMLButtonElement) {
          btn.dataset['originalText'] = btn.innerHTML;
          btn.innerHTML = 'Wait...';
        } else {
          btn.dataset['originalValue'] = btn.value;
          btn.value = 'Wait...';
        }

        btn.style.opacity = '0.7';
        btn.style.cursor = 'not-allowed';
      });
    }, 10);
  });
}


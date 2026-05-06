// site.js — global App namespace and initialization
window.App = window.App || {};

/**
 * Navbar & Navigation logic
 */
App.nav = {
    init: function() {
        const themeBtn = document.getElementById('cp-theme-toggle');

        document.addEventListener('click', function(e) {
            const toggle = e.target.closest('[data-action="toggle-nav"]');
            if (toggle) {
                const menu = document.getElementById('cp-nav-menu');
                if (menu) menu.classList.toggle('is-open');
            }
            // Close if clicking outside
            const navbar = e.target.closest('.cp-navbar');
            if (!navbar) {
                const menu = document.getElementById('cp-nav-menu');
                if (menu) {
                    menu.classList.remove('is-open');
                }
            }
        });

        // Theme Toggle Delegation
        if (themeBtn) {
            themeBtn.addEventListener('click', () => {
                const doc = document.documentElement;
                const isDark = doc.classList.toggle('dark');
                localStorage.setItem('cp-theme', isDark ? 'dark' : 'light');
                
                // Update icon if exists
                const icon = themeBtn.querySelector('.material-symbols-outlined');
                if (icon) icon.textContent = isDark ? 'light_mode' : 'dark_mode';
            });
        }
    }
};

App.init = function() {
    document.addEventListener('DOMContentLoaded', function() {
        // Initialize modules
        App.nav.init();

        // Delegate other data-action handlers
        document.addEventListener('click', function(e) {
            const btn = e.target.closest('[data-action]');
            if (!btn) return;
            const action = btn.getAttribute('data-action');
            if (action === 'open-modal') {
                const id = btn.getAttribute('data-target');
                const el = document.getElementById(id);
                if (el) el.style.display = 'flex';
            }
            if (action === 'close-modal') {
                const id = btn.getAttribute('data-target');
                const el = document.getElementById(id);
                if (el) el.style.display = 'none';
            }
        });
    });
};

App.init();

/**
 * Utility functions
 */
App.util = App.util || {};
App.util.togglePw = function(id, btn) {
    const inp = document.getElementById(id);
    if (!inp) return;
    const isPw = inp.type === 'password';
    inp.type = isPw ? 'text' : 'password';
    if (btn && btn.setAttribute) btn.setAttribute('aria-label', isPw ? 'Hide password' : 'Show password');
};

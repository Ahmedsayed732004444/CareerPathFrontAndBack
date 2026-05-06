// ui-helpers.js — toasts, spinner and modal helpers
window.App = window.App || {};
App.ui = {
    toast(msg, type = 'info', timeout = 3000) {
        const t = document.createElement('div');
        t.className = 'cp-toast cp-toast-' + type;
        t.textContent = msg;
        document.body.appendChild(t);
        setTimeout(() => t.remove(), timeout);
    },
    confirm(message) { return confirm(message); },
    spinner: {
        show(targetId) { const el = document.getElementById(targetId); if (el) el.style.display = 'flex'; },
        hide(targetId) { const el = document.getElementById(targetId); if (el) el.style.display = 'none'; }
    },
};

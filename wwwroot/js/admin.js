// CareerPath — Admin Dashboard JS
(function () {
    'use strict';

    /* ── Live table filter (used by both Admin & Company dashboards) ── */
    window.filterAdminTable = function(term) {
        const section = document.querySelector('.admin-section.visible');
        if (!section) return;
        const rows = section.querySelectorAll('tbody tr');
        let visible = 0;
        rows.forEach(row => {
            const match = !term || row.textContent.toLowerCase().includes(term.toLowerCase());
            row.style.display = match ? '' : 'none';
            if (match) visible++;
        });
        const cnt = section.querySelector('.section-row-count');
        if (cnt && term) cnt.textContent = visible + ' result' + (visible !== 1 ? 's' : '');
        else if (cnt) cnt.textContent = rows.length + ' item' + (rows.length !== 1 ? 's' : '');
    };

    /* ── Confirm dangerous submit buttons ── */
    function initConfirmActions() {
        document.addEventListener('click', e => {
            const btn = e.target.closest('[data-confirm]');
            if (!btn) return;
            if (!confirm(btn.dataset.confirm || 'Are you sure? This cannot be undone.')) {
                e.preventDefault();
                e.stopPropagation();
            }
        });
    }

    /* ── Table rows: add cursor pointer when clickable ── */
    function initTableEffects() {
        document.querySelectorAll('tbody tr[onclick]').forEach(row => {
            row.classList.add('row-clickable');
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        initConfirmActions();
        initTableEffects();
    });
})();

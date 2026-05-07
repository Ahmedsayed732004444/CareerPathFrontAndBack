// CareerPath — Admin Dashboard JS
(function () {
    'use strict';

    /* ── State ── */
    const loadedSections = new Set();

    /* ── Section URLs map ── */
    const sectionUrls = {
        users: '/Admin/UsersSection',
        roles: '/Admin/RolesSection',
        upgrades: '/Admin/UpgradesSection'
    };

    /* ── showSection ──
       Hides all other sections, reveals the target,
       and (re)loads its content via htmx.
       Pass force=true to always reload (e.g. after a form submit). */
    window.showSection = function (name, force) {
        document.querySelectorAll('.cp-admin-section').forEach(s => s.classList.add('hidden'));

        const section = document.getElementById('section-' + name);
        if (!section) return;

        section.classList.remove('hidden');
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });

        const target = document.getElementById(name + '-content-target');
        if (!target) return;

        const url = sectionUrls[name];
        if (!url) return;

        if (!loadedSections.has(name) || force) {
            loadedSections.add(name);
            target.innerHTML = '<div class="cp-admin-loading">Loading...</div>';
            htmx.ajax('GET', url, { target: '#' + name + '-content-target', swap: 'innerHTML' });
        }
    };

    /* ── hideSection ── */
    window.hideSection = function (name) {
        const section = document.getElementById('section-' + name);
        if (section) section.classList.add('hidden');
    };

    /* ── Modal helpers ── */
    window.openModal = function (id) {
        const el = document.getElementById(id);
        if (el) el.classList.add('is-open');
    };

    window.closeModal = function (id) {
        const el = document.getElementById(id);
        if (el) el.classList.remove('is-open');
    };

    /* ── filterAdminTable ──
       Works on ANY table with the given id attribute. */
    window.filterAdminTable = function (value, tableId) {
        const table = document.getElementById(tableId);
        if (!table) return;

        const filter = value.toLowerCase().trim();
        let visible = 0;

        table.querySelectorAll('tbody tr').forEach(row => {
            const match = !filter || row.textContent.toLowerCase().includes(filter);
            row.style.display = match ? '' : 'none';
            if (match) visible++;
        });
    };

    /* ── Confirm dangerous actions ── */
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

    /* ── Row click cursor ── */
    function initTableEffects() {
        document.querySelectorAll('tbody tr[onclick]').forEach(row => {
            row.style.cursor = 'pointer';
        });
    }

    /* ── Close modals on overlay click ── */
    function initModalOverlayClose() {
        document.addEventListener('click', e => {
            if (e.target.classList.contains('cp-admin-overlay')) {
                e.target.classList.remove('is-open');
            }
        });
    }

    /* ── Auto-open section from query string ──
       After a redirect (approve/reject/create), the controller sets
       TempData but loses the open section. Pass ?section=upgrades in the
       redirect URL, or use the data attribute approach below. */
    function autoOpenSection() {
        const params = new URLSearchParams(window.location.search);
        const section = params.get('section');
        if (section && sectionUrls[section]) {
            showSection(section, true);
        }
    }

    /* ── Init ── */
    document.addEventListener('DOMContentLoaded', () => {
        initConfirmActions();
        initTableEffects();
        initModalOverlayClose();
        autoOpenSection();
    });

})();
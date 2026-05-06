// CareerPath - Roadmap JS
(function () {
    'use strict';

    // Collapsible roadmap sections
    function initCollapsible() {
        var headers = document.querySelectorAll('.roadmap-section-header, [data-collapsible]');
        headers.forEach(function (header) {
            header.style.cursor = 'pointer';
            header.addEventListener('click', function () {
                var target = this.nextElementSibling;
                if (!target) return;
                var isOpen = target.style.display !== 'none';
                target.style.display = isOpen ? 'none' : '';
                this.classList.toggle('collapsed', isOpen);
            });
        });
    }

    // Print / save roadmap
    function initPrintBtn() {
        var printBtn = document.querySelector('#print-roadmap, [data-action="print"]');
        if (!printBtn) return;
        printBtn.addEventListener('click', function () { window.print(); });
    }

    document.addEventListener('DOMContentLoaded', function () {
        initCollapsible();
        initPrintBtn();
    });
})();

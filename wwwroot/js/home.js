// CareerPath - Home Page JS
(function () {
    'use strict';

    // Animate stat counters when they scroll into view
    function animateCounter(el, target, suffix) {
        var start = 0;
        var duration = 1400;
        var startTime = null;
        function step(timestamp) {
            if (!startTime) startTime = timestamp;
            var progress = Math.min((timestamp - startTime) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
            var current = Math.floor(eased * target);
            el.textContent = current >= 1000 ? (current / 1000).toFixed(0) + 'k+' : (current + suffix);
            if (progress < 1) requestAnimationFrame(step);
            else el.textContent = target >= 1000 ? (target / 1000).toFixed(0) + 'k+' : (target + suffix);
        }
        requestAnimationFrame(step);
    }

    function initCounters() {
        var statVals = document.querySelectorAll('.cp-stat-val');
        statVals.forEach(function (el) {
            var text = el.textContent.trim();
            var match = text.match(/^(\d+(?:\.\d+)?)(k\+)?/);
            if (!match) return;
            var num = parseFloat(match[1]);
            var isK = !!match[2];
            var target = isK ? num * 1000 : num;
            if (text === 'AI') return; // skip non-numeric
            el.dataset.target = target;
            el.dataset.animated = 'false';
        });

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting && entry.target.dataset.animated === 'false') {
                    entry.target.dataset.animated = 'true';
                    var target = parseInt(entry.target.dataset.target, 10);
                    animateCounter(entry.target, target, '+');
                }
            });
        }, { threshold: 0.3 });

        statVals.forEach(function (el) {
            if (el.dataset.target) observer.observe(el);
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        initCounters();
    });
})();

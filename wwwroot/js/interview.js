// CareerPath - Interview JS
(function () {
    'use strict';

    // Timer for interview session
    function initInterviewTimer() {
        var timerEl = document.querySelector('#interview-timer, .interview-timer');
        if (!timerEl) return;
        var seconds = 0;
        var interval = setInterval(function () {
            seconds++;
            var m = Math.floor(seconds / 60).toString().padStart(2, '0');
            var s = (seconds % 60).toString().padStart(2, '0');
            timerEl.textContent = m + ':' + s;
            if (seconds >= 30 * 60) clearInterval(interval); // max 30 min
        }, 1000);
    }

    // Question navigation keyboard shortcuts
    function initKeyboardNav() {
        document.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowRight' || (e.key === 'Enter' && e.ctrlKey)) {
                var nextBtn = document.querySelector('.btn-next-question, [data-action="next"]');
                if (nextBtn) nextBtn.click();
            }
        });
    }

    // Auto-save answer drafts to sessionStorage
    function initAutosave() {
        var textareas = document.querySelectorAll('textarea[name*="Answer"], textarea[name*="answer"]');
        textareas.forEach(function (ta, i) {
            var key = 'cp-answer-' + i;
            var saved = sessionStorage.getItem(key);
            if (saved && !ta.value) ta.value = saved;
            ta.addEventListener('input', function () {
                sessionStorage.setItem(key, this.value);
            });
        });
    }

    // Result page: score reveal animation
    function initScoreReveal() {
        var scoreEl = document.querySelector('.score-circle, .interview-score, [data-score]');
        if (!scoreEl) return;
        var target = parseInt(scoreEl.dataset.score || scoreEl.textContent, 10);
        if (isNaN(target)) return;
        var current = 0;
        var step = Math.ceil(target / 40);
        scoreEl.textContent = '0';
        var interval = setInterval(function () {
            current = Math.min(current + step, target);
            scoreEl.textContent = current;
            if (current >= target) clearInterval(interval);
        }, 30);
    }

    document.addEventListener('DOMContentLoaded', function () {
        initInterviewTimer();
        initKeyboardNav();
        initAutosave();
        initScoreReveal();
    });
})();

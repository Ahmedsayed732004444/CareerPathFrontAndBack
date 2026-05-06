// CareerPath - Membership Upgrade JS
(function () {
    'use strict';

    // Character count for textarea
    function initNoteCounter() {
        var textarea = document.querySelector('textarea[name="Note"]');
        if (!textarea) return;
        var maxLen = 500;
        var counter = document.createElement('div');
        counter.style.cssText = 'text-align:right;font-size:0.78rem;color:var(--cp-muted);margin-top:4px;';
        textarea.parentNode.insertBefore(counter, textarea.nextSibling);
        function update() {
            var remaining = maxLen - textarea.value.length;
            counter.textContent = remaining + ' characters remaining';
            counter.style.color = remaining < 50 ? 'var(--cp-danger)' : 'var(--cp-muted)';
        }
        textarea.addEventListener('input', update);
        update();
    }

    // Submit button loading state
    function initSubmitState() {
        var form = document.querySelector('form[action*="Request"], form[asp-action="Request"]');
        if (!form) form = document.querySelector('.upgrade-body form');
        if (!form) return;
        var btn = form.querySelector('button[type="submit"]');
        if (!btn) return;
        form.addEventListener('submit', function () {
            btn.disabled = true;
            btn.textContent = 'Submitting…';
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        initNoteCounter();
        initSubmitState();
    });
})();

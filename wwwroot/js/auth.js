// CareerPath - Auth Pages JS
(function () {
    'use strict';

    // Password strength meter
    function initPasswordStrength() {
        var pwInput = document.querySelector('input[type="password"][name="Password"], #password');
        if (!pwInput) return;
        var meter = document.createElement('div');
        meter.style.cssText = 'height:4px;border-radius:99px;margin-top:8px;background:var(--cp-surface-3);overflow:hidden;transition:all 0.3s';
        var bar = document.createElement('div');
        bar.style.cssText = 'height:100%;border-radius:99px;transition:width 0.3s ease,background 0.3s ease;width:0%';
        meter.appendChild(bar);
        var label = document.createElement('div');
        label.style.cssText = 'font-size:0.75rem;color:var(--cp-muted);margin-top:4px;transition:color 0.2s';
        pwInput.parentNode.appendChild(meter);
        pwInput.parentNode.appendChild(label);

        pwInput.addEventListener('input', function () {
            var v = this.value;
            var score = 0;
            if (v.length >= 8) score++;
            if (v.length >= 12) score++;
            if (/[A-Z]/.test(v)) score++;
            if (/[0-9]/.test(v)) score++;
            if (/[^a-zA-Z0-9]/.test(v)) score++;
            var levels = [
                { pct: '20%', color: '#dc2626', text: 'Very weak' },
                { pct: '40%', color: '#f97316', text: 'Weak' },
                { pct: '60%', color: '#eab308', text: 'Fair' },
                { pct: '80%', color: '#22c55e', text: 'Strong' },
                { pct: '100%', color: '#059669', text: 'Very strong' }
            ];
            var lvl = levels[Math.max(0, Math.min(score - 1, 4))] || levels[0];
            if (v.length === 0) { bar.style.width = '0%'; label.textContent = ''; return; }
            bar.style.width = lvl.pct;
            bar.style.background = lvl.color;
            label.textContent = lvl.text;
            label.style.color = lvl.color;
        });
    }

    // Show/hide password toggle
    function initPasswordToggle() {
        var pwInputs = document.querySelectorAll('input[type="password"]');
        pwInputs.forEach(function (input) {
            var wrapper = document.createElement('div');
            wrapper.style.cssText = 'position:relative';
            input.parentNode.insertBefore(wrapper, input);
            wrapper.appendChild(input);
            var toggle = document.createElement('button');
            toggle.type = 'button';
            toggle.style.cssText = 'position:absolute;right:12px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:var(--cp-muted);padding:4px;display:flex;align-items:center;';
            toggle.setAttribute('aria-label', 'Toggle password visibility');
            toggle.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width:18px;height:18px"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>';
            wrapper.appendChild(toggle);
            toggle.addEventListener('click', function () {
                var showing = input.type === 'text';
                input.type = showing ? 'password' : 'text';
                toggle.style.color = showing ? 'var(--cp-muted)' : 'var(--cp-primary)';
            });
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        initPasswordStrength();
        initPasswordToggle();
    });
})();

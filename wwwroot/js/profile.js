// CareerPath - Account / Profile JS
(function () {
    'use strict';

    // Avatar image preview on file select
    function initAvatarPreview() {
        var fileInput = document.querySelector('input[type="file"][name*="Picture"], input[type="file"][name*="picture"], input[type="file"][name*="Avatar"]');
        var preview = document.querySelector('.profile-avatar, .cp-avatar, img[alt*="profile"], img[alt*="avatar"]');
        if (!fileInput || !preview) return;
        fileInput.addEventListener('change', function () {
            var file = this.files[0];
            if (!file || !file.type.startsWith('image/')) return;
            var reader = new FileReader();
            reader.onload = function (e) { preview.src = e.target.result; };
            reader.readAsDataURL(file);
        });
    }

    // Skills tag input enhancement
    function initSkillsInput() {
        var skillsInput = document.querySelector('input[name*="Skill"], textarea[name*="Skill"]');
        if (!skillsInput) return;
        var container = skillsInput.closest('.form-group, .mb-3');
        if (!container) return;
        var existing = skillsInput.value.split(',').map(s => s.trim()).filter(Boolean);
        if (existing.length === 0) return;
        var tags = document.createElement('div');
        tags.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;';
        existing.forEach(function (skill) {
            var tag = document.createElement('span');
            tag.style.cssText = 'background:var(--cp-primary-muted);color:var(--cp-primary);border-radius:99px;padding:3px 12px;font-size:0.8rem;font-weight:500;border:1px solid rgba(79,70,229,0.2);';
            tag.textContent = skill;
            tags.appendChild(tag);
        });
        container.insertBefore(tags, skillsInput);
    }

    document.addEventListener('DOMContentLoaded', function () {
        initAvatarPreview();
        initSkillsInput();
    });
})();

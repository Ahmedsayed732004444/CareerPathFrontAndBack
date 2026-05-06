// CareerPath - Resume / CV JS
(function () {
    'use strict';

    // Drag-and-drop CV upload
    function initDropZone() {
        var dropZone = document.querySelector('.cv-drop-zone, [data-dropzone], .upload-area');
        var fileInput = document.querySelector('input[type="file"][name*="Cv"], input[type="file"][name*="cv"], input[type="file"][name*="resume"]');
        if (!dropZone || !fileInput) return;

        ['dragenter', 'dragover'].forEach(function (evt) {
            dropZone.addEventListener(evt, function (e) {
                e.preventDefault();
                dropZone.classList.add('drag-over');
                dropZone.style.borderColor = 'var(--cp-primary)';
                dropZone.style.background = 'var(--cp-primary-muted)';
            });
        });
        ['dragleave', 'drop'].forEach(function (evt) {
            dropZone.addEventListener(evt, function (e) {
                e.preventDefault();
                dropZone.classList.remove('drag-over');
                dropZone.style.borderColor = '';
                dropZone.style.background = '';
            });
        });
        dropZone.addEventListener('drop', function (e) {
            e.preventDefault();
            var files = e.dataTransfer.files;
            if (files.length > 0) {
                fileInput.files = files;
                var label = dropZone.querySelector('.drop-label, span');
                if (label) label.textContent = '✓ ' + files[0].name;
            }
        });
        dropZone.addEventListener('click', function () { fileInput.click(); });
        fileInput.addEventListener('change', function () {
            var label = dropZone.querySelector('.drop-label, span');
            if (label && this.files[0]) label.textContent = '✓ ' + this.files[0].name;
        });
    }

    // Match score bar animation
    function initMatchScore() {
        var bars = document.querySelectorAll('.match-bar, [data-match-score]');
        bars.forEach(function (bar) {
            var score = parseInt(bar.dataset.matchScore || bar.style.width, 10);
            if (isNaN(score)) return;
            bar.style.width = '0%';
            bar.style.transition = 'none';
            setTimeout(function () {
                bar.style.transition = 'width 1s cubic-bezier(0.4,0,0.2,1)';
                bar.style.width = score + '%';
            }, 200);
        });
    }

    // Highlight keywords in analysis result
    function initKeywordHighlight() {
        var keywords = document.querySelectorAll('.keyword, .skill-match, [data-keyword]');
        keywords.forEach(function (kw, i) {
            kw.style.opacity = '0';
            kw.style.transform = 'scale(0.85)';
            setTimeout(function () {
                kw.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                kw.style.opacity = '1';
                kw.style.transform = 'scale(1)';
            }, 100 + i * 40);
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        initDropZone();
        initMatchScore();
        initKeywordHighlight();
    });
})();

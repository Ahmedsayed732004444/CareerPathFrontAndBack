// Canvas particle background (vanilla JS, no dependencies)
(function () {
    'use strict';

    /* ── Easy config ── */
    const CONFIG = {
        color: 'rgba(79, 195, 247, 0.6)', // particle + line base color
        count: 100,
        speedPxPerSecond: 16, // slow & calm
        maxConnectDistancePx: 120,
        particleSizePx: { min: 2, max: 4 },
        lineWidthPx: 1,
        lineOpacityMultiplier: 0.35
    };

    function clamp(n, min, max) {
        return Math.max(min, Math.min(max, n));
    }

    function rand(min, max) {
        return min + Math.random() * (max - min);
    }

    function parseColor(input) {
        const s = String(input || '').trim();

        // #rgb / #rrggbb
        const hex = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
        if (hex) {
            const h = hex[1];
            const full = h.length === 3 ? h.split('').map(ch => ch + ch).join('') : h;
            const n = parseInt(full, 16);
            return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 1 };
        }

        // rgb()/rgba()
        const rgba = s.match(/^rgba?\(\s*([0-9]{1,3})\s*,\s*([0-9]{1,3})\s*,\s*([0-9]{1,3})(?:\s*,\s*([0-9]*\.?[0-9]+)\s*)?\)$/i);
        if (rgba) {
            const r = clamp(parseInt(rgba[1], 10), 0, 255);
            const g = clamp(parseInt(rgba[2], 10), 0, 255);
            const b = clamp(parseInt(rgba[3], 10), 0, 255);
            const a = rgba[4] == null ? 1 : clamp(parseFloat(rgba[4]), 0, 1);
            return { r, g, b, a };
        }

        // Fallback (close to default)
        return { r: 79, g: 195, b: 247, a: 0.6 };
    }

    class Particle {
        constructor(w, h) {
            this.reset(w, h, true);
        }

        reset(w, h, initial) {
            this.x = initial ? rand(0, w) : (Math.random() < 0.5 ? -20 : w + 20);
            this.y = initial ? rand(0, h) : rand(-20, h + 20);
            this.size = rand(CONFIG.particleSizePx.min, CONFIG.particleSizePx.max);

            this.speed = rand(CONFIG.speedPxPerSecond * 0.55, CONFIG.speedPxPerSecond * 1.05);
            this.theta = rand(0, Math.PI * 2);
            this.spin = rand(-0.18, 0.18); // gentle curve drift (radians/sec)
        }

        step(dt, w, h) {
            this.theta += this.spin * dt;
            const vx = Math.cos(this.theta) * this.speed;
            const vy = Math.sin(this.theta) * this.speed;
            this.x += vx * dt;
            this.y += vy * dt;

            // Wrap around with small margin
            const m = 30;
            if (this.x < -m) this.x = w + m;
            else if (this.x > w + m) this.x = -m;
            if (this.y < -m) this.y = h + m;
            else if (this.y > h + m) this.y = -m;
        }
    }

    function init() {
        const canvas = document.getElementById('particles-canvas');
        if (!canvas || !(canvas instanceof HTMLCanvasElement)) return;

        const ctx = canvas.getContext('2d', { alpha: true, desynchronized: true });
        if (!ctx) return;

        const color = parseColor(CONFIG.color);
        const rgb = `rgb(${color.r}, ${color.g}, ${color.b})`;

        let w = 0;
        let h = 0;
        let dpr = 1;
        let particles = [];
        let rafId = 0;
        let lastTs = 0;
        let running = false;
        let resizeRaf = 0;

        function resize() {
            const nextW = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 1);
            const nextH = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 1);

            w = nextW;
            h = nextH;
            dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));

            canvas.style.width = w + 'px';
            canvas.style.height = h + 'px';
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);

            // Draw in CSS pixels
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            if (particles.length === 0) {
                particles = Array.from({ length: CONFIG.count }, () => new Particle(w, h));
            } else {
                // Keep particles within bounds after resize
                for (const p of particles) {
                    p.x = clamp(p.x, 0, w);
                    p.y = clamp(p.y, 0, h);
                }
            }
        }

        function drawFrame(ts) {
            if (!running) return;

            if (!lastTs) lastTs = ts;
            const dt = clamp((ts - lastTs) / 1000, 0, 0.05);
            lastTs = ts;

            ctx.clearRect(0, 0, w, h);

            const maxD = CONFIG.maxConnectDistancePx;
            const maxD2 = maxD * maxD;

            // Update particles first
            for (const p of particles) p.step(dt, w, h);

            // Connection lines (subtle)
            ctx.save();
            ctx.strokeStyle = rgb;
            ctx.lineWidth = CONFIG.lineWidthPx;
            for (let i = 0; i < particles.length; i++) {
                const a = particles[i];
                for (let j = i + 1; j < particles.length; j++) {
                    const b = particles[j];
                    const dx = a.x - b.x;
                    const dy = a.y - b.y;
                    const d2 = dx * dx + dy * dy;
                    if (d2 > maxD2) continue;
                    const t = 1 - Math.sqrt(d2) / maxD;
                    ctx.globalAlpha = t * color.a * CONFIG.lineOpacityMultiplier;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.stroke();
                }
            }
            ctx.restore();

            // Particle dots
            ctx.save();
            ctx.fillStyle = rgb;
            ctx.globalAlpha = color.a;
            for (const p of particles) {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();

            rafId = window.requestAnimationFrame(drawFrame);
        }

        function start() {
            if (running) return;
            running = true;
            lastTs = 0;
            rafId = window.requestAnimationFrame(drawFrame);
        }

        function stop() {
            running = false;
            lastTs = 0;
            if (rafId) window.cancelAnimationFrame(rafId);
            rafId = 0;
        }

        function onResize() {
            if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
            resizeRaf = window.requestAnimationFrame(() => {
                resize();
            });
        }

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) stop();
            else {
                resize();
                start();
            }
        });

        window.addEventListener('resize', onResize, { passive: true });

        resize();
        if (!document.hidden) start();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();

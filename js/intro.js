/* ═══════════════════════════════════════════════════════════
   LA TABLE MÉDITERRANÉENNE — intro.js
   Particules dorées + logique d'entrée
   ═══════════════════════════════════════════════════════════ */

'use strict';

/* ── PARTICULES DORÉES ───────────────────────────────────────
   Canvas léger — aucune librairie externe
   ─────────────────────────────────────────────────────────── */
(function () {
    const canvas = document.getElementById('intro-canvas');
    const ctx = canvas.getContext('2d');
    let W, H, particles, raf;

    const COLORS = ['#B8975A', '#D4B47A', '#8A6E3E', '#F5EFE4', '#C8A96E'];
    const COUNT = Math.min(90, Math.floor(window.innerWidth / 14));

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }

    function createParticle() {
        return {
            x: Math.random() * W,
            y: Math.random() * H,
            r: Math.random() * 1.8 + .4,
            vx: (Math.random() - .5) * .35,
            vy: (Math.random() - .5) * .35 - .15,
            alpha: Math.random() * .5 + .1,
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            pulse: Math.random() * Math.PI * 2,
            pSpeed: Math.random() * .015 + .008,
        };
    }

    function draw() {
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => {
            p.pulse += p.pSpeed;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.alpha * (.6 + .4 * Math.sin(p.pulse));
            ctx.fill();
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < -5) p.x = W + 5;
            if (p.x > W + 5) p.x = -5;
            if (p.y < -5) p.y = H + 5;
            if (p.y > H + 5) p.y = -5;
        });
        ctx.globalAlpha = 1;
    }

    function loop() { draw(); raf = requestAnimationFrame(loop); }

    function stop() { cancelAnimationFrame(raf); }

    window.addEventListener('resize', resize);
    resize();
    particles = Array.from({ length: COUNT }, createParticle);
    loop();

    /* Exposer stop() pour la logique d'intro */
    window._stopParticles = stop;
})();


/* ── LOGIQUE D'INTRO ─────────────────────────────────────────
   - Si déjà vue dans cette session → redirect direct
   - Bouton Entrer → fondu + redirect
   - Auto après 3.8s
   - Clic n'importe où → entrée immédiate
   ─────────────────────────────────────────────────────────── */
(function () {
    const STORAGE_KEY = 'ltm-intro-seen';
    const intro = document.getElementById('intro');
    const btn = document.getElementById('intro-btn');

    /* Déjà vue → aller directement au site */
    if (sessionStorage.getItem(STORAGE_KEY)) {
        window.location.replace('index.html');
        return;
    }

    function goToSite() {
        window._stopParticles && window._stopParticles();
        intro.classList.add('fade-out');
        sessionStorage.setItem(STORAGE_KEY, '1');
        setTimeout(() => { window.location.href = 'index.html'; }, 1200);
    }

    /* Auto après 3.8s */
    const autoTimer = setTimeout(goToSite, 3800);

    /* Bouton Entrer */
    btn.addEventListener('click', () => {
        clearTimeout(autoTimer);
        goToSite();
    });

    /* Clic n'importe où sur la page */
    document.addEventListener('click', (e) => {
        if (e.target === btn) return;
        clearTimeout(autoTimer);
        goToSite();
    });
})();
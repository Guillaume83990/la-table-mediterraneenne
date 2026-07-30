/* ═══════════════════════════════════════════════════════════
   LA TABLE MÉDITERRANÉENNE — chef.js
   Animations .chef-reveal + parallaxe hero
   ═══════════════════════════════════════════════════════════ */

'use strict';

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── CHEF-REVEAL (rotation + fade au scroll) ─────────────────
   Distinct du .reveal de l'index (translateY simple)
   ─────────────────────────────────────────────────────────── */
(function () {
    const elements = document.querySelectorAll('.chef-reveal');
    if (!elements.length) return;

    if (REDUCED_MOTION) {
        elements.forEach(el => el.classList.add('visible'));
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -30px 0px'
    });

    /* Délai décalé par groupe d'éléments dans la même section */
    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
        const items = section.querySelectorAll('.chef-reveal');
        items.forEach((item, i) => {
            item.style.transitionDelay = `${i * 0.08}s`;
        });
    });

    elements.forEach(el => observer.observe(el));
})();


/* ── PARALLAXE LÉGER SUR LE HERO ─────────────────────────────
   L'image du hero monte légèrement au scroll — effet premium
   ─────────────────────────────────────────────────────────── */
(function () {
    const heroImg = document.querySelector('.chef-hero-img');
    if (!heroImg || REDUCED_MOTION) return;

    /* Désactivé sur mobile pour les performances */
    if (window.matchMedia('(max-width: 768px)').matches) return;

    let ticking = false;

    window.addEventListener('scroll', () => {
        if (ticking) return;
        requestAnimationFrame(() => {
            const scrollY = window.scrollY;
            const heroH = document.querySelector('.chef-hero')?.offsetHeight || window.innerHeight;
            if (scrollY <= heroH) {
                heroImg.style.transform = `scale(1) translateY(${scrollY * 0.25}px)`;
            }
            ticking = false;
        });
        ticking = true;
    }, { passive: true });
})();


/* ── COMPTEUR ANNÉE FONDATION ────────────────────────────────
   Le badge "2012" se remplit progressivement
   ─────────────────────────────────────────────────────────── */
(function () {
    const badge = document.querySelector('.badge-year');
    if (!badge) return;

    const target = 2012;

    if (REDUCED_MOTION) {
        badge.textContent = target;
        return;
    }

    let started = false;

    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && !started) {
            started = true;
            const start = 2000;
            const duration = 800;
            const startTime = performance.now();

            function update(now) {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const ease = 1 - Math.pow(1 - progress, 3);
                badge.textContent = Math.round(start + (target - start) * ease);
                if (progress < 1) requestAnimationFrame(update);
            }

            requestAnimationFrame(update);
            observer.unobserve(badge);
        }
    }, { threshold: 0.5 });

    observer.observe(badge);
})();
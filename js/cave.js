/* ═══════════════════════════════════════════════════════════
   LA TABLE MÉDITERRANÉENNE — cave.js
   Navigation régions avec ligne dorée + animations cave
   ═══════════════════════════════════════════════════════════ */

'use strict';

/* ── NAVIGATION RÉGIONS ──────────────────────────────────────
   Même principe que menu.js mais avec styles cave
   ─────────────────────────────────────────────────────────── */
(function () {
    const nav = document.getElementById('cave-nav');
    const line = document.getElementById('cave-nav-line');
    const btns = document.querySelectorAll('.cave-nav-btn');
    const sections = document.querySelectorAll('.cave-section');

    if (!nav || !line || !btns.length) return;

    function moveLine(btn) {
        line.style.left = btn.offsetLeft + 'px';
        line.style.width = btn.offsetWidth + 'px';
    }

    function showSection(targetId) {
        sections.forEach(s => s.classList.remove('active'));
        const target = document.getElementById(targetId);
        if (target) {
            target.classList.add('active');
            animateVins(target);
        }
    }

    function activateBtn(btn) {
        btns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        moveLine(btn);
    }

    /* Init */
    const activeBtn = document.querySelector('.cave-nav-btn.active') || btns[0];
    if (activeBtn) {
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                moveLine(activeBtn);
                showSection(activeBtn.dataset.target);
            });
        });
    }

    btns.forEach(btn => {
        btn.addEventListener('click', () => {
            activateBtn(btn);
            showSection(btn.dataset.target);

            /* Centrer le bouton actif dans la nav sur mobile */
            const navW = nav.offsetWidth;
            const btnL = btn.offsetLeft;
            const btnW = btn.offsetWidth;
            const inner = document.querySelector('.cave-nav-inner');
            if (inner) {
                inner.scrollTo({ left: btnL - navW / 2 + btnW / 2, behavior: 'smooth' });
            }

            /* Scroll vers le haut de la section si en dessous */
            const navBottom = nav.getBoundingClientRect().bottom;
            if (navBottom < 0) {
                nav.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    window.addEventListener('resize', () => {
        const current = document.querySelector('.cave-nav-btn.active');
        if (current) moveLine(current);
    }, { passive: true });
})();


/* ── ANIMATIONS CARTES DE VIN ────────────────────────────────
   Entrée en fondu décalé pour chaque carte
   ─────────────────────────────────────────────────────────── */
function animateVins(section) {
    const cards = section.querySelectorAll('.vin-card, .cave-reveal');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08 });

    cards.forEach((card, i) => {
        card.style.transitionDelay = `${i * 0.08}s`;
        observer.observe(card);
    });
}

/* Animer la section active au chargement */
document.addEventListener('DOMContentLoaded', () => {
    const active = document.querySelector('.cave-section.active');
    if (active) animateVins(active);
});


/* ── CAVE-REVEAL AU SCROLL ───────────────────────────────────
   Pour les éléments hors sections (intro, accords)
   ─────────────────────────────────────────────────────────── */
(function () {
    const elements = document.querySelectorAll('.cave-reveal');
    if (!elements.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -30px 0px'
    });

    /* Délai par section */
    document.querySelectorAll('section').forEach(section => {
        section.querySelectorAll('.cave-reveal').forEach((el, i) => {
            if (!el.style.transitionDelay) {
                el.style.transitionDelay = `${i * 0.09}s`;
            }
        });
    });

    elements.forEach(el => observer.observe(el));
})();


/* ── TOP NAV : ajuster selon hauteur header ──────────────────*/
(function () {
    const caveNav = document.getElementById('cave-nav');
    if (!caveNav) return;
    const header = document.getElementById('site-header');

    function updateTop() {
        const h = header ? header.offsetHeight : 70;
        caveNav.style.top = h + 'px';
    }

    updateTop();
    window.addEventListener('scroll', updateTop, { passive: true });
    window.addEventListener('resize', updateTop, { passive: true });
})();
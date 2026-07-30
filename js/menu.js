/* ═══════════════════════════════════════════════════════════
   LA TABLE MÉDITERRANÉENNE — menu.js
   Navigation catégories avec ligne glissante + animations
   ═══════════════════════════════════════════════════════════ */

'use strict';

/* ── NAVIGATION CATÉGORIES ───────────────────────────────────
   Ligne dorée glissante sous l'onglet actif
   ─────────────────────────────────────────────────────────── */
(function () {
    const nav = document.getElementById('menu-nav');
    const line = document.getElementById('menu-nav-line');
    const btns = document.querySelectorAll('.menu-nav-btn');
    const sections = document.querySelectorAll('.menu-section');

    if (!nav || !line || !btns.length) return;

    /* Positionner la ligne sous un bouton */
    function moveLine(btn) {
        line.style.left = btn.offsetLeft + 'px';
        line.style.width = btn.offsetWidth + 'px';
    }

    /* Afficher une section */
    function showSection(targetId) {
        sections.forEach(s => s.classList.remove('active'));
        const target = document.getElementById(targetId);
        if (target) {
            target.classList.add('active');
            animateItems(target);
        }
    }

    /* Activer un bouton */
    function activateBtn(btn) {
        btns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        moveLine(btn);
    }

    /* Initialisation — double RAF pour garantir que le layout est rendu */
    const activeBtn = document.querySelector('.menu-nav-btn.active') || btns[0];
    if (activeBtn) {
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                moveLine(activeBtn);
                showSection(activeBtn.dataset.target);
            });
        });
    }

    /* Clics sur les boutons */
    btns.forEach(btn => {
        btn.addEventListener('click', () => {
            activateBtn(btn);
            showSection(btn.dataset.target);
            const menuNavTop = nav.getBoundingClientRect().bottom;
            if (menuNavTop < 0) {
                nav.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });

        /* Navigation clavier gauche/droite entre onglets */
        btn.addEventListener('keydown', e => {
            const list = Array.from(btns);
            const i = list.indexOf(btn);
            let next = null;
            if (e.key === 'ArrowRight') next = list[(i + 1) % list.length];
            if (e.key === 'ArrowLeft') next = list[(i - 1 + list.length) % list.length];
            if (next) {
                e.preventDefault();
                next.focus();
                activateBtn(next);
                showSection(next.dataset.target);
            }
        });
    });

    /* Recalculer la ligne au resize */
    window.addEventListener('resize', () => {
        const current = document.querySelector('.menu-nav-btn.active');
        if (current) moveLine(current);
    }, { passive: true });
})();


/* ── ANIMATIONS DES ITEMS ────────────────────────────────────
   Entrée en glissement depuis la gauche, décalée par item
   ─────────────────────────────────────────────────────────── */
function animateItems(section) {
    const items = section.querySelectorAll('.menu-item, .menu-deg-step');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08 });

    items.forEach((item, i) => {
        item.style.transitionDelay = `${i * 0.07}s`;
        observer.observe(item);
    });
}

/* Animer la section active au chargement */
document.addEventListener('DOMContentLoaded', () => {
    const activeSection = document.querySelector('.menu-section.active');
    if (activeSection) animateItems(activeSection);
});


/* ── SCROLL HORIZONTAL NAV ───────────────────────────────────
   Sur mobile, centrer l'onglet actif dans la nav
   ─────────────────────────────────────────────────────────── */
(function () {
    const navInner = document.querySelector('.menu-nav-inner');
    if (!navInner) return;

    function centerActiveBtn() {
        const active = navInner.querySelector('.menu-nav-btn.active');
        if (!active) return;
        const navW = navInner.offsetWidth;
        const btnL = active.offsetLeft;
        const btnW = active.offsetWidth;
        navInner.scrollTo({
            left: btnL - navW / 2 + btnW / 2,
            behavior: 'smooth'
        });
    }

    document.querySelectorAll('.menu-nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            setTimeout(centerActiveBtn, 50);
        });
    });
})();


/* ── STICKY NAV : ajuster top quand le header change de hauteur ──
   Le header est fluide (clamp) et rétrécit au scroll — on lit sa
   hauteur réelle plutôt que de figer une valeur en dur.
   ─────────────────────────────────────────────────────────── */
(function () {
    const menuNav = document.getElementById('menu-nav');
    if (!menuNav) return;

    const header = document.getElementById('site-header');

    function updateNavTop() {
        const h = header ? header.offsetHeight : 70;
        menuNav.style.top = h + 'px';
    }

    updateNavTop();
    window.addEventListener('scroll', updateNavTop, { passive: true });
    window.addEventListener('resize', updateNavTop, { passive: true });
})();
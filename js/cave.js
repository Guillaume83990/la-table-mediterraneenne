/* ═══════════════════════════════════════════════════════════
   LA TABLE MÉDITERRANÉENNE — cave.js
   Navigation régions avec ligne dorée + animations cave
   ═══════════════════════════════════════════════════════════ */

'use strict';

/* ── NAVIGATION RÉGIONS ──────────────────────────────────────
   Onglets sur desktop, sélecteur déroulant sur mobile — les deux
   restent synchronisés quel que soit celui utilisé.
   ─────────────────────────────────────────────────────────── */
(function () {
    const nav = document.getElementById('cave-nav');
    const line = document.getElementById('cave-nav-line');
    const btns = document.querySelectorAll('.cave-nav-btn');
    const sections = document.querySelectorAll('.cave-section');

    const selectWrap = document.getElementById('cave-nav-select');
    const selectToggle = document.getElementById('cave-select-toggle');
    const selectCurrent = document.getElementById('cave-select-current');
    const selectOptions = document.querySelectorAll('#cave-select-options li');

    if (!nav || !sections.length) return;

    function moveLine(btn) {
        if (!line || !btn) return;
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

    function closeSelect() {
        if (!selectWrap) return;
        selectWrap.classList.remove('open');
        selectToggle?.setAttribute('aria-expanded', 'false');
    }

    /* Source de vérité unique : met à jour onglets + sélecteur + section,
       quel que soit le contrôle qui a déclenché le changement. */
    function selectRegion(targetId) {
        btns.forEach(b => {
            const isActive = b.dataset.target === targetId;
            b.classList.toggle('active', isActive);
            if (isActive) moveLine(b);
        });

        selectOptions.forEach(li => {
            const isActive = li.dataset.target === targetId;
            li.classList.toggle('active', isActive);
            li.setAttribute('aria-selected', String(isActive));
            if (isActive && selectCurrent) selectCurrent.textContent = li.textContent.trim();
        });

        showSection(targetId);
        closeSelect();
    }

    /* Init */
    const initialTarget = document.querySelector('.cave-nav-btn.active')?.dataset.target
        || btns[0]?.dataset.target
        || 'provence';

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            const activeBtn = document.querySelector('.cave-nav-btn.active');
            if (activeBtn) moveLine(activeBtn);
            showSection(initialTarget);
        });
    });

    /* Onglets desktop */
    btns.forEach((btn, index) => {
        btn.addEventListener('click', () => {
            selectRegion(btn.dataset.target);

            const navW = nav.offsetWidth;
            const btnL = btn.offsetLeft;
            const btnW = btn.offsetWidth;
            const inner = document.querySelector('.cave-nav-inner');
            if (inner) {
                inner.scrollTo({ left: btnL - navW / 2 + btnW / 2, behavior: 'smooth' });
            }

            const navBottom = nav.getBoundingClientRect().bottom;
            if (navBottom < 0) {
                nav.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });

        btn.addEventListener('keydown', e => {
            let next = null;
            if (e.key === 'ArrowRight') next = btns[(index + 1) % btns.length];
            if (e.key === 'ArrowLeft') next = btns[(index - 1 + btns.length) % btns.length];
            if (next) {
                e.preventDefault();
                next.focus();
                selectRegion(next.dataset.target);
            }
        });
    });

    /* Sélecteur déroulant mobile */
    if (selectWrap && selectToggle) {
        selectToggle.addEventListener('click', () => {
            const willOpen = !selectWrap.classList.contains('open');
            selectWrap.classList.toggle('open', willOpen);
            selectToggle.setAttribute('aria-expanded', String(willOpen));
        });

        selectOptions.forEach(li => {
            li.addEventListener('click', () => selectRegion(li.dataset.target));
            li.addEventListener('keydown', e => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    selectRegion(li.dataset.target);
                }
            });
        });

        document.addEventListener('click', e => {
            if (!selectWrap.contains(e.target)) closeSelect();
        });
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape') closeSelect();
        });
    }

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
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -30px 0px'
    });

    document.querySelectorAll('section').forEach(section => {
        section.querySelectorAll('.cave-reveal').forEach((el, i) => {
            if (!el.style.transitionDelay) {
                el.style.transitionDelay = `${i * 0.09}s`;
            }
        });
    });

    elements.forEach(el => observer.observe(el));
})();


/* ── TOP NAV : ajuster selon hauteur header ──────────────────
   Le header est fluide (clamp) et rétrécit au scroll.
   ─────────────────────────────────────────────────────────── */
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
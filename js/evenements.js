/* ═══════════════════════════════════════════════════════════
   LA TABLE MÉDITERRANÉENNE — evenements.js
   Animations reveal + gestion formulaire devis
   ═══════════════════════════════════════════════════════════ */

'use strict';

const EVE_REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── EVE-REVEAL (depuis la droite) ──────────────────────────*/
(function () {
    const elements = document.querySelectorAll('.eve-reveal');
    if (!elements.length) return;

    if (EVE_REDUCED_MOTION) {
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
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

    document.querySelectorAll('section').forEach(section => {
        section.querySelectorAll('.eve-reveal').forEach((el, i) => {
            el.style.transitionDelay = `${i * 0.08}s`;
        });
    });

    elements.forEach(el => observer.observe(el));
})();


/* ── FORMULAIRE DEVIS ────────────────────────────────────── */
(function () {
    const form = document.getElementById('eve-form');
    const success = document.getElementById('eve-form-success');
    if (!form) return;

    /* Date minimum = aujourd'hui */
    const dateInput = document.getElementById('eve-date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        let valid = true;
        form.querySelectorAll('[required]').forEach(field => {
            if (!field.value.trim()) {
                field.style.borderColor = '#C0392B';
                valid = false;
            } else {
                field.style.borderColor = '';
            }
        });

        if (!valid) return;

        const btn = form.querySelector('.eve-form-submit');
        btn.disabled = true;
        btn.style.opacity = '.6';
        btn.textContent = '…';

        setTimeout(() => {
            form.style.display = 'none';
            if (success) success.classList.add('visible');
        }, 800);

        /* ─── Pour envoyer vers un vrai backend, remplacer par : ───
        const data = new FormData(form);
        fetch('/api/devis', { method: 'POST', body: data })
          .then(r => r.ok ? success.classList.add('visible') : alert('Erreur'))
          .catch(() => alert('Erreur réseau'))
          .finally(() => { btn.disabled = false; btn.style.opacity = ''; });
        ──────────────────────────────────────────────────────────── */
    });

    form.querySelectorAll('input, select, textarea').forEach(field => {
        field.addEventListener('focus', () => {
            field.style.borderColor = '';
        });
    });
})();


/* ── SCROLL SMOOTH vers #devis ───────────────────────────── */
(function () {
    document.querySelectorAll('a[href="#devis"]').forEach(link => {
        link.addEventListener('click', e => {
            e.preventDefault();
            const target = document.getElementById('devis');
            if (!target) return;
            const headerH = document.getElementById('site-header')?.offsetHeight || 70;
            const y = target.getBoundingClientRect().top + window.scrollY - headerH - 20;
            window.scrollTo({ top: y, behavior: EVE_REDUCED_MOTION ? 'auto' : 'smooth' });
        });
    });
})();
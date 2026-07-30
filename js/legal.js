/* ═══════════════════════════════════════════════════════════
   LA TABLE MÉDITERRANÉENNE — legal.js
   Partagé par mentions-legales, politique-confidentialite, cookies
   ═══════════════════════════════════════════════════════════ */

'use strict';

/* ── BOUTON RESET COOKIES (page cookies.html uniquement) ─────
   Nettoie les clés effectivement utilisées par le site :
   - ltm-cookies-accepted (localStorage, bannière cookies)
   - wa-popup-dismissed (sessionStorage, popup WhatsApp)
   ─────────────────────────────────────────────────────────── */
(function () {
    const btn = document.getElementById('btn-reset-cookies');
    const confirmMsg = document.getElementById('reset-confirm');
    if (!btn) return;

    btn.addEventListener('click', () => {
        localStorage.removeItem('ltm-cookies-accepted');
        sessionStorage.removeItem('wa-popup-dismissed');

        btn.style.display = 'none';
        if (confirmMsg) confirmMsg.style.display = 'block';
    });
})();


/* ── NAVIGATION SMOOTH VERS LES SECTIONS ────────────────── */
(function () {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', e => {
            const id = link.getAttribute('href').slice(1);
            const el = document.getElementById(id);
            if (!el) return;
            e.preventDefault();
            const headerH = document.getElementById('site-header')?.offsetHeight || 70;
            window.scrollTo({
                top: el.getBoundingClientRect().top + window.scrollY - headerH - 20,
                behavior: 'smooth'
            });
        });
    });
})();
/* ═══════════════════════════════════════════════════════════
   LA TABLE MÉDITERRANÉENNE — contact.js
   Animations reveal + formulaire contact + maps lazy
   ═══════════════════════════════════════════════════════════ */

'use strict';

/* ── CT-REVEAL ───────────────────────────────────────────── */
(function () {
    const elements = document.querySelectorAll('.ct-reveal');
    if (!elements.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -20px 0px' });

    document.querySelectorAll('section').forEach(section => {
        section.querySelectorAll('.ct-reveal').forEach((el, i) => {
            el.style.transitionDelay = `${i * 0.07}s`;
        });
    });

    elements.forEach(el => observer.observe(el));
})();


/* ── FORMULAIRE CONTACT ──────────────────────────────────── */
(function () {
    const form = document.getElementById('ct-form');
    const success = document.getElementById('ct-form-success');
    if (!form) return;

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

        const btn = form.querySelector('[type="submit"]');
        btn.disabled = true;
        btn.style.opacity = '.6';

        setTimeout(() => {
            form.style.display = 'none';
            if (success) success.classList.add('visible');
        }, 700);
    });

    form.querySelectorAll('input, select, textarea').forEach(field => {
        field.addEventListener('focus', () => { field.style.borderColor = ''; });
    });
})();


/* ── GOOGLE MAPS — chargement différé pour PageSpeed ────────
   L'iframe est remplacée par un placeholder cliquable
   L'iframe réelle ne charge que sur interaction → gain LCP
   ─────────────────────────────────────────────────────────── */
(function () {
    const embed = document.querySelector('.ct-map-embed');
    if (!embed) return;

    const iframe = embed.querySelector('iframe');
    if (!iframe) return;

    /* Sauvegarder le src et vider l'iframe au chargement */
    const realSrc = iframe.src;
    iframe.removeAttribute('src');

    /* Créer le placeholder avec image statique */
    const placeholder = document.createElement('div');
    placeholder.className = 'ct-map-placeholder';
    placeholder.setAttribute('role', 'button');
    placeholder.setAttribute('tabindex', '0');
    placeholder.setAttribute('aria-label', 'Afficher la carte Google Maps');

    placeholder.innerHTML = `
    <div class="ct-map-ph-inner">
      <span class="ct-map-ph-icon">📍</span>
      <p class="ct-map-ph-title">La Table Méditerranéenne</p>
      <p class="ct-map-ph-addr">8 Place des Lices · Saint-Tropez</p>
      <button class="btn-primary ct-map-ph-btn">Afficher la carte</button>
    </div>
  `;

    /* Style inline minimal pour le placeholder */
    placeholder.style.cssText = `
    position:absolute;inset:0;background:linear-gradient(135deg,#F5EFE4 0%,#EDE4D5 100%);
    display:flex;align-items:center;justify-content:center;cursor:pointer;
  `;

    embed.style.position = 'relative';
    embed.appendChild(placeholder);

    function loadMap() {
        iframe.src = realSrc;
        placeholder.style.opacity = '0';
        placeholder.style.pointerEvents = 'none';
        setTimeout(() => placeholder.remove(), 400);
    }

    placeholder.addEventListener('click', loadMap);
    placeholder.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') loadMap();
    });
})();
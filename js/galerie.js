/* ═══════════════════════════════════════════════════════════
   LA TABLE MÉDITERRANÉENNE — galerie.js
   Filtres catégories + Lightbox + animations zoom
   ═══════════════════════════════════════════════════════════ */

'use strict';

/* ── ANIMATION REVEAL (zoom depuis centre) ───────────────── */
(function () {
    const items = document.querySelectorAll('.gal-item');
    if (!items.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, (entry.target.dataset.index % 3) * 80);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.06 });

    items.forEach(el => observer.observe(el));
})();


/* ── FILTRES ─────────────────────────────────────────────── */
(function () {
    const btns = document.querySelectorAll('.gal-filter-btn');
    const items = document.querySelectorAll('.gal-item');
    if (!btns.length) return;

    function applyFilter(filter) {
        items.forEach(item => {
            const cat = item.dataset.cat;
            const show = filter === 'all' || cat === filter;
            item.classList.toggle('gal-hidden', !show);
            /* Ré-animer les items qui réapparaissent */
            if (show && !item.classList.contains('visible')) {
                item.classList.add('visible');
            }
        });

        btns.forEach(b => b.classList.toggle('active', b.dataset.filter === filter));
    }

    btns.forEach(btn => {
        btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
    });
})();


/* ── LIGHTBOX ────────────────────────────────────────────── */
(function () {
    const lightbox = document.getElementById('gal-lightbox');
    const lbImg = document.getElementById('gal-lb-img');
    const lbCaption = document.getElementById('gal-lb-caption');
    const lbCounter = document.getElementById('gal-lb-counter');
    const btnClose = document.getElementById('gal-lb-close');
    const btnPrev = document.getElementById('gal-lb-prev');
    const btnNext = document.getElementById('gal-lb-next');

    if (!lightbox) return;

    let currentIndex = 0;
    let visibleItems = [];

    function getVisibleItems() {
        return Array.from(document.querySelectorAll('.gal-item:not(.gal-hidden)'));
    }

    function openLightbox(index) {
        visibleItems = getVisibleItems();
        currentIndex = index;
        showImage(currentIndex);
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    function showImage(index) {
        const item = visibleItems[index];
        if (!item) return;

        /* Récupérer la source desktop (img src, pas picture source) */
        const img = item.querySelector('img');
        const src = img.src;
        const alt = img.alt;

        lbImg.classList.add('loading');
        lbImg.src = src;
        lbImg.alt = alt;
        lbCaption.textContent = alt;
        lbCounter.textContent = `${index + 1} / ${visibleItems.length}`;

        lbImg.onload = () => lbImg.classList.remove('loading');
    }

    function prev() {
        currentIndex = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
        showImage(currentIndex);
    }

    function next() {
        currentIndex = (currentIndex + 1) % visibleItems.length;
        showImage(currentIndex);
    }

    /* Ouvrir au clic sur un item */
    document.querySelectorAll('.gal-item').forEach((item, i) => {
        item.addEventListener('click', () => {
            visibleItems = getVisibleItems();
            const idx = visibleItems.indexOf(item);
            if (idx !== -1) openLightbox(idx);
        });
    });

    btnClose.addEventListener('click', closeLightbox);
    btnPrev.addEventListener('click', prev);
    btnNext.addEventListener('click', next);

    /* Fermer au clic sur le fond */
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    /* Navigation clavier */
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('open')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') prev();
        if (e.key === 'ArrowRight') next();
    });

    /* Swipe tactile */
    let touchStartX = 0;
    lightbox.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    lightbox.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 50) dx < 0 ? next() : prev();
    }, { passive: true });
})();


/* ── STICKY FILTERS : top dynamique ─────────────────────── */
(function () {
    const filters = document.getElementById('gal-filters');
    const header = document.getElementById('site-header');
    if (!filters || !header) return;

    function updateTop() {
        filters.style.top = header.offsetHeight + 'px';
    }

    updateTop();
    window.addEventListener('resize', updateTop, { passive: true });
    window.addEventListener('scroll', updateTop, { passive: true });
})();
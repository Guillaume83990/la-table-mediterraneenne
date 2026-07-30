/* ═══════════════════════════════════════════════════════════
   LA TABLE MÉDITERRANÉENNE — galerie.js
   Filtres catégories (onglets + sélecteur mobile) + Lightbox
   ═══════════════════════════════════════════════════════════ */

'use strict';

const GAL_REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── ANIMATION REVEAL (zoom depuis centre) ───────────────── */
(function () {
    const items = document.querySelectorAll('.gal-item');
    if (!items.length) return;

    if (GAL_REDUCED_MOTION) {
        items.forEach(el => el.classList.add('visible'));
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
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


/* ── FILTRES : onglets (desktop) + sélecteur déroulant (mobile) ──
   Une seule source de vérité (applyFilter) garde les deux
   contrôles synchronisés, quel que soit celui utilisé.
   ─────────────────────────────────────────────────────────── */
(function () {
    const btns = document.querySelectorAll('.gal-filter-btn');
    const items = document.querySelectorAll('.gal-item');

    const selectWrap = document.getElementById('gal-filter-select');
    const selectToggle = document.getElementById('gal-select-toggle');
    const selectCurrent = document.getElementById('gal-select-current');
    const selectOptions = document.querySelectorAll('#gal-select-options li');

    if (!items.length) return;

    function closeSelect() {
        if (!selectWrap) return;
        selectWrap.classList.remove('open');
        selectToggle?.setAttribute('aria-expanded', 'false');
    }

    function applyFilter(filter) {
        items.forEach(item => {
            const cat = item.dataset.cat;
            const show = filter === 'all' || cat === filter;
            item.classList.toggle('gal-hidden', !show);
            if (show && !item.classList.contains('visible')) {
                item.classList.add('visible');
            }
        });

        btns.forEach(b => b.classList.toggle('active', b.dataset.filter === filter));

        selectOptions.forEach(li => {
            const isActive = li.dataset.filter === filter;
            li.classList.toggle('active', isActive);
            li.setAttribute('aria-selected', String(isActive));
            if (isActive && selectCurrent) selectCurrent.textContent = li.textContent.trim();
        });

        closeSelect();
    }

    btns.forEach(btn => {
        btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
    });

    if (selectWrap && selectToggle) {
        selectToggle.addEventListener('click', () => {
            const willOpen = !selectWrap.classList.contains('open');
            selectWrap.classList.toggle('open', willOpen);
            selectToggle.setAttribute('aria-expanded', String(willOpen));
        });

        selectOptions.forEach(li => {
            li.addEventListener('click', () => applyFilter(li.dataset.filter));
            li.addEventListener('keydown', e => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    applyFilter(li.dataset.filter);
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
    let lastFocused = null;

    function getVisibleItems() {
        return Array.from(document.querySelectorAll('.gal-item:not(.gal-hidden)'));
    }

    function openLightbox(index) {
        visibleItems = getVisibleItems();
        currentIndex = index;
        lastFocused = document.activeElement;
        showImage(currentIndex);
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        btnClose.focus();
    }

    function closeLightbox() {
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        if (lastFocused) lastFocused.focus();
    }

    function showImage(index) {
        const item = visibleItems[index];
        if (!item) return;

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

    document.querySelectorAll('.gal-item').forEach((item) => {
        item.addEventListener('click', () => {
            visibleItems = getVisibleItems();
            const idx = visibleItems.indexOf(item);
            if (idx !== -1) openLightbox(idx);
        });
    });

    btnClose.addEventListener('click', closeLightbox);
    btnPrev.addEventListener('click', prev);
    btnNext.addEventListener('click', next);

    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('open')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') prev();
        if (e.key === 'ArrowRight') next();
    });

    let touchStartX = 0;
    lightbox.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    lightbox.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 50) dx < 0 ? next() : prev();
    }, { passive: true });
})();


/* ── STICKY FILTERS : top dynamique selon la hauteur du header ── */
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
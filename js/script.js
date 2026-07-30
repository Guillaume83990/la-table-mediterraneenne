/* ═══════════════════════════════════════════════════════════
   LA TABLE MÉDITERRANÉENNE — script.js (global)
   Remplace i18n.js + main.js : site 100% français, JS unique.
   ═══════════════════════════════════════════════════════════ */

'use strict';

/* ── PRELOADER ─────────────────────────────────────────────────
   Rapide (≤ 1s) : ne bloque jamais l'utilisateur plus longtemps
   que nécessaire, même si l'animation CSS n'est pas terminée. */
(function () {
    const preloader = document.getElementById('preloader');
    if (!preloader) {
        document.body.classList.remove('is-loading');
        return;
    }

    const MIN_DISPLAY = 650;  // ms — laisse le temps à l'animation blur-to-clear
    const MAX_DISPLAY = 1000; // ms — jamais plus d'1s d'attente
    const start = performance.now();

    function hide() {
        const elapsed = performance.now() - start;
        const wait = Math.min(MAX_DISPLAY, Math.max(MIN_DISPLAY, elapsed)) - elapsed;

        setTimeout(() => {
            preloader.classList.add('is-hidden');
            document.body.classList.remove('is-loading');
            setTimeout(() => preloader.setAttribute('aria-hidden', 'true'), 400);
        }, Math.max(0, wait));
    }

    if (document.readyState === 'complete') {
        hide();
    } else {
        window.addEventListener('load', hide);
    }

    // Filet de sécurité absolu
    setTimeout(hide, MAX_DISPLAY);
})();


/* ── HEADER : effet au scroll ─────────────────────────────────── */
(function () {
    const header = document.getElementById('site-header');
    if (!header) return;

    function updateHeader() {
        header.classList.toggle('scrolled', window.scrollY > 60);
    }

    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
})();


/* ── BURGER / MENU MOBILE ────────────────────────────────────── */
(function () {
    const burger = document.getElementById('burger');
    const mobileMenu = document.getElementById('mobile-menu');
    const header = document.getElementById('site-header');
    const closeBtn = document.getElementById('mobile-menu-close');
    if (!burger || !mobileMenu) return;

    let isOpen = false;
    let lastFocused = null;

    function toggleMenu(forceState) {
        isOpen = typeof forceState === 'boolean' ? forceState : !isOpen;

        burger.classList.toggle('open', isOpen);
        mobileMenu.classList.toggle('open', isOpen);
        mobileMenu.setAttribute('aria-hidden', String(!isOpen));
        burger.setAttribute('aria-expanded', String(isOpen));
        document.body.style.overflow = isOpen ? 'hidden' : '';

        if (isOpen) {
            lastFocused = document.activeElement;
            header.classList.add('scrolled');
            requestAnimationFrame(() => closeBtn && closeBtn.focus());
        } else {
            if (window.scrollY <= 60) header.classList.remove('scrolled');
            if (lastFocused) lastFocused.focus();
        }
    }

    burger.addEventListener('click', () => toggleMenu());

    if (closeBtn) closeBtn.addEventListener('click', () => toggleMenu(false));

    mobileMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            if (isOpen) toggleMenu(false);
        });
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && isOpen) toggleMenu(false);
    });

    window.addEventListener('resize', () => {
        if (isOpen && window.innerWidth > 900) toggleMenu(false);
    });
})();


/* ── SÉLECTEUR DE LANGUE : ouverture/fermeture du menu ─────────
   Le contenu du site est en français uniquement. FR/EN/IT ne
   sont plus gérés en JS : EN et IT pointent directement vers
   les dossiers /en/ et /it/ (liens HTML statiques). */
(function () {
    const switcher = document.getElementById('lang-switcher');
    const toggle = document.getElementById('lang-toggle');
    if (!switcher || !toggle) return;

    function close() {
        switcher.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
    }

    toggle.addEventListener('click', () => {
        const willOpen = !switcher.classList.contains('open');
        switcher.classList.toggle('open', willOpen);
        toggle.setAttribute('aria-expanded', String(willOpen));
    });

    document.addEventListener('click', e => {
        if (!switcher.contains(e.target)) close();
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') close();
    });
})();


/* ── REVEAL AU SCROLL (IntersectionObserver) ────────────────── */
(function () {
    const elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
    });

    elements.forEach(el => observer.observe(el));
})();


/* ── COMPTEURS ANIMÉS ───────────────────────────────────────── */
(function () {
    const counters = document.querySelectorAll('.stat-num[data-target]');
    if (!counters.length) return;

    function animateCounter(el) {
        const target = parseInt(el.getAttribute('data-target'), 10);
        const duration = 1600;
        const step = 16;
        const steps = Math.round(duration / step);
        let current = 0;

        const timer = setInterval(() => {
            current++;
            el.textContent = Math.round((current / steps) * target);
            if (current >= steps) {
                clearInterval(timer);
                el.textContent = target;
            }
        }, step);
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    counters.forEach(el => observer.observe(el));
})();


/* ── SMOOTH SCROLL pour les ancres internes ─────────────────── */
(function () {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href').slice(1);
            const target = document.getElementById(targetId);
            if (!target) return;
            e.preventDefault();
            const headerH = document.getElementById('site-header')?.offsetHeight ?? 90;
            const top = target.getBoundingClientRect().top + window.scrollY - headerH - 16;
            window.scrollTo({ top, behavior: 'smooth' });
        });
    });
})();


/* ── ACTIVE NAV : souligner la page courante ────────────────── */
(function () {
    const links = document.querySelectorAll('.main-nav a, .mobile-menu nav a');
    const current = window.location.pathname.split('/').pop() || 'index.html';

    links.forEach(link => {
        const href = link.getAttribute('href');
        if (!href || href.startsWith('http') || href.startsWith('#')) return;
        link.classList.toggle('active', href.split('/').pop() === current);
    });
})();


/* ── WHATSAPP FLOTTANT ────────────────────────────────────────
   Bouton fixe + popup intelligent (apparition au scroll 50%)
   Message prérempli avec formulaire structuré.
   Ce script est partagé entre les pages FR (racine) et EN (/en/) —
   le texte du popup est donc piloté par la langue de la page
   (document.documentElement.lang) plutôt que codé en dur.
   ─────────────────────────────────────────────────────────── */
(function () {
    const WA_NUMBER = '33612345678'; // ← à remplacer par le vrai numéro (sans + ni espaces)

    const WA_TEXT = {
        fr: {
            message: 'Bonjour,\n\nJe souhaite réserver une table à La Table Méditerranéenne.\n\n📅 Date : \n🕐 Heure : \n👥 Nombre de personnes : \n👤 Nom : \n\nMerci !',
            ariaLabel: 'Réserver sur WhatsApp',
            online: 'En ligne',
            greeting: 'Bonjour 👋 Envie de réserver une table ?',
            confirm: 'Répondez-nous directement sur WhatsApp — nous confirmons sous <strong>2h</strong>.',
            cta: 'Réserver sur WhatsApp',
            note: 'Réponse garantie sous 2h · Aucune application requise',
            close: 'Fermer'
        },
        en: {
            message: 'Hello,\n\nI would like to book a table at La Table Méditerranéenne.\n\n📅 Date: \n🕐 Time: \n👥 Number of guests: \n👤 Name: \n\nThank you!',
            ariaLabel: 'Book on WhatsApp',
            online: 'Online',
            greeting: "Hello 👋 Looking to book a table?",
            confirm: "Message us directly on WhatsApp — we'll confirm within <strong>2 hours</strong>.",
            cta: 'Book on WhatsApp',
            note: 'Reply guaranteed within 2h · No app required',
            close: 'Close'
        },
        it: {
            message: 'Buongiorno,\n\nVorrei prenotare un tavolo a La Table Méditerranéenne.\n\n📅 Data: \n🕐 Ora: \n👥 Numero di persone: \n👤 Nome: \n\nGrazie!',
            ariaLabel: 'Prenota su WhatsApp',
            online: 'Online',
            greeting: 'Ciao 👋 Vuoi prenotare un tavolo?',
            confirm: "Scrivici direttamente su WhatsApp — confermiamo entro <strong>2 ore</strong>.",
            cta: 'Prenota su WhatsApp',
            note: 'Risposta garantita entro 2h · Nessuna app richiesta',
            close: 'Chiudi'
        }
    };

    const pageLang = (document.documentElement.lang || 'fr').slice(0, 2).toLowerCase();
    const t = WA_TEXT[pageLang] || WA_TEXT.fr;

    const WA_MESSAGE = encodeURIComponent(t.message);
    const WA_URL = `https://api.whatsapp.com/send?phone=${WA_NUMBER}&text=${WA_MESSAGE}`;

    const waHTML = `
    <a href="${WA_URL}" class="wa-btn" target="_blank" rel="noopener" aria-label="${t.ariaLabel}">
      <svg class="wa-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
        <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.533 5.862L.057 23.428a.75.75 0 0 0 .916.916l5.649-1.476A11.943 11.943 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.891 0-3.667-.519-5.188-1.42l-.372-.217-3.853 1.006 1.025-3.744-.238-.386A9.959 9.959 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
      </svg>
      <span class="wa-pulse"></span>
    </a>

    <div class="wa-popup" id="wa-popup" role="dialog" aria-label="${t.ariaLabel}" aria-hidden="true">
      <button class="wa-popup-close" id="wa-popup-close" aria-label="${t.close}">✕</button>
      <div class="wa-popup-header">
        <div class="wa-popup-avatar" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="white" width="22" height="22">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.533 5.862L.057 23.428a.75.75 0 0 0 .916.916l5.649-1.476A11.943 11.943 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.891 0-3.667-.519-5.188-1.42l-.372-.217-3.853 1.006 1.025-3.744-.238-.386A9.959 9.959 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
          </svg>
        </div>
        <div class="wa-popup-info">
          <strong>La Table Méditerranéenne</strong>
          <span class="wa-online"><span class="wa-dot"></span>${t.online}</span>
        </div>
      </div>
      <div class="wa-popup-bubble">
        <p>${t.greeting}</p>
        <p>${t.confirm}</p>
      </div>
      <a href="${WA_URL}" class="wa-popup-cta" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16" aria-hidden="true">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.533 5.862L.057 23.428a.75.75 0 0 0 .916.916l5.649-1.476A11.943 11.943 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.891 0-3.667-.519-5.188-1.42l-.372-.217-3.853 1.006 1.025-3.744-.238-.386A9.959 9.959 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
        </svg>
        ${t.cta}
      </a>
      <p class="wa-popup-note">${t.note}</p>
    </div>
  `;

    const waContainer = document.createElement('div');
    waContainer.innerHTML = waHTML;
    document.body.appendChild(waContainer);

    const popup = document.getElementById('wa-popup');
    const closeBtn = document.getElementById('wa-popup-close');
    let shown = false;
    const STORAGE_KEY = 'wa-popup-dismissed';

    function showPopup() {
        if (shown || sessionStorage.getItem(STORAGE_KEY)) return;
        shown = true;
        popup.classList.add('open');
        popup.setAttribute('aria-hidden', 'false');
    }

    function hidePopup() {
        popup.classList.remove('open');
        popup.setAttribute('aria-hidden', 'true');
        sessionStorage.setItem(STORAGE_KEY, '1');
    }

    window.addEventListener('scroll', function onScroll() {
        const scrolled = window.scrollY / (document.body.scrollHeight - window.innerHeight);
        if (scrolled >= 0.5) {
            showPopup();
            window.removeEventListener('scroll', onScroll);
        }
    }, { passive: true });

    if (closeBtn) closeBtn.addEventListener('click', hidePopup);
})();
/* ═══════════════════════════════════════════════════════════
   LA TABLE MÉDITERRANÉENNE — cookie-banner.js
   Bannière RGPD — apparaît une seule fois, mémorisée 1 an
   ═══════════════════════════════════════════════════════════ */

'use strict';

(function () {

  const STORAGE_KEY = 'ltm-cookies-accepted';
  const STORAGE_VAL = '1';

  /* Si déjà accepté → ne rien faire */
  if (localStorage.getItem(STORAGE_KEY) === STORAGE_VAL) return;

  /* ── Injecter le CSS de la bannière ── */
  const style = document.createElement('style');
  style.textContent = `
    .ltm-cookie-banner {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      z-index: 99999;
      background-color: #2C2016;
      border-top: 2px solid #B8975A;
      padding: 1.25rem clamp(1rem, 4vw, 2.5rem);
      padding-bottom: calc(1.25rem + env(safe-area-inset-bottom, 0px));
      display: flex;
      align-items: center;
      gap: 1.5rem;
      flex-wrap: wrap;
      justify-content: space-between;
      box-shadow: 0 -4px 24px rgba(0,0,0,.35);
      transform: translateY(100%);
      transition: transform .4s cubic-bezier(.16,1,.3,1);
    }
    .ltm-cookie-banner.visible {
      transform: translateY(0);
    }
    .ltm-cookie-text {
      font-family: 'DM Sans', system-ui, sans-serif;
      font-size: .85rem;
      color: rgba(245,239,228,.8);
      line-height: 1.6;
      flex: 1;
      min-width: 200px;
    }
    .ltm-cookie-text a {
      color: #B8975A;
      text-decoration: underline;
      text-underline-offset: 3px;
    }
    .ltm-cookie-text a:hover {
      color: #F5EFE4;
    }
    .ltm-cookie-btns {
      display: flex;
      gap: .75rem;
      flex-shrink: 0;
      flex-wrap: wrap;
    }
    .ltm-cookie-accept,
    .ltm-cookie-refuse {
      min-height: 44px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .ltm-cookie-accept {
      font-family: 'DM Sans', system-ui, sans-serif;
      font-size: .75rem;
      font-weight: 600;
      letter-spacing: .12em;
      text-transform: uppercase;
      background-color: #B8975A;
      color: #2C2016;
      border: none;
      padding: 0 1.4rem;
      border-radius: 3px;
      cursor: pointer;
      transition: background-color .2s ease, transform .15s ease;
      white-space: nowrap;
    }
    .ltm-cookie-accept:hover {
      background-color: #D4AF70;
      transform: scale(1.03);
    }
    .ltm-cookie-refuse {
      font-family: 'DM Sans', system-ui, sans-serif;
      font-size: .75rem;
      font-weight: 500;
      letter-spacing: .1em;
      text-transform: uppercase;
      background: none;
      color: rgba(245,239,228,.5);
      border: 1px solid rgba(245,239,228,.2);
      padding: 0 1.2rem;
      border-radius: 3px;
      cursor: pointer;
      transition: color .2s ease, border-color .2s ease;
      white-space: nowrap;
    }
    .ltm-cookie-refuse:hover {
      color: rgba(245,239,228,.8);
      border-color: rgba(245,239,228,.4);
    }
    @media (max-width: 600px) {
      .ltm-cookie-banner {
        flex-direction: column;
        align-items: flex-start;
        gap: 1rem;
      }
      .ltm-cookie-btns {
        width: 100%;
      }
      .ltm-cookie-accept,
      .ltm-cookie-refuse {
        flex: 1;
        text-align: center;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .ltm-cookie-banner {
        transition: none;
      }
    }
  `;
  document.head.appendChild(style);

  /* ── Texte localisé (script partagé entre / et /en/) ── */
  const CB_TEXT = {
    fr: {
      ariaLabel: 'Politique de cookies',
      body: '🍪 Ce site utilise uniquement des cookies fonctionnels nécessaires à son bon fonctionnement. Aucun cookie publicitaire ni de traçage.',
      more: 'En savoir plus',
      refuseLabel: 'Continuer sans accepter',
      refuse: 'Continuer',
      acceptLabel: 'Accepter les cookies',
      accept: "J'accepte"
    },
    en: {
      ariaLabel: 'Cookie policy',
      body: '🍪 This website only uses functional cookies necessary for it to work properly. No advertising or tracking cookies.',
      more: 'Learn more',
      refuseLabel: 'Continue without accepting',
      refuse: 'Continue',
      acceptLabel: 'Accept cookies',
      accept: 'Accept'
    },
    it: {
      ariaLabel: 'Informativa sui cookie',
      body: '🍪 Questo sito utilizza solo cookie funzionali necessari al suo corretto funzionamento. Nessun cookie pubblicitario o di tracciamento.',
      more: 'Scopri di più',
      refuseLabel: 'Continua senza accettare',
      refuse: 'Continua',
      acceptLabel: 'Accetta i cookie',
      accept: 'Accetto'
    }
  };
  const cbLang = (document.documentElement.lang || 'fr').slice(0, 2).toLowerCase();
  const ct = CB_TEXT[cbLang] || CB_TEXT.fr;

  /* ── Créer la bannière ── */
  const banner = document.createElement('div');
  banner.className = 'ltm-cookie-banner';
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-label', ct.ariaLabel);
  banner.setAttribute('aria-live', 'polite');

  banner.innerHTML = `
    <p class="ltm-cookie-text">
      ${ct.body}
      <a href="cookies.html">${ct.more}</a>
    </p>
    <div class="ltm-cookie-btns">
      <button class="ltm-cookie-refuse" id="ltm-cookie-refuse" aria-label="${ct.refuseLabel}">${ct.refuse}</button>
      <button class="ltm-cookie-accept" id="ltm-cookie-accept" aria-label="${ct.acceptLabel}">${ct.accept}</button>
    </div>
  `;

  document.body.appendChild(banner);

  /* ── Afficher avec délai ── */
  setTimeout(() => banner.classList.add('visible'), 800);

  /* ── Fermer la bannière ── */
  function closeBanner(accepted) {
    if (accepted) localStorage.setItem(STORAGE_KEY, STORAGE_VAL);
    banner.style.transform = 'translateY(100%)';
    banner.style.transition = 'transform .3s ease';
    setTimeout(() => banner.remove(), 350);
  }

  document.getElementById('ltm-cookie-accept').addEventListener('click', () => closeBanner(true));
  document.getElementById('ltm-cookie-refuse').addEventListener('click', () => closeBanner(false));

  /* ── Fermer à la touche Échap ── */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeBanner(false);
  }, { once: true });

})();
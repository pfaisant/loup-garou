// Google Analytics 4 with Consent Mode v2
// Measurement ID: G-VHSRRM301J
// Property: Loup-Garou (550938819) — analytics only, ads always denied

(function () {
  'use strict';

  const MEASUREMENT_ID = 'G-VHSRRM301J';
  const CONSENT_KEY = 'lg-consent';
  const WAIT_FOR_UPDATE = 500;

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    dataLayer.push(arguments);
  }
  window.gtag = gtag;

  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    wait_for_update: WAIT_FOR_UPDATE,
  });

  let storedConsent = null;
  try {
    storedConsent = localStorage.getItem(CONSENT_KEY);
  } catch (e) {
    storedConsent = null;
  }

  if (storedConsent === 'granted') {
    gtag('consent', 'update', { analytics_storage: 'granted' });
  } else if (storedConsent === 'denied') {
    gtag('consent', 'update', { analytics_storage: 'denied' });
  }

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + MEASUREMENT_ID;
  document.head.appendChild(script);

  gtag('js', new Date());
  gtag('config', MEASUREMENT_ID, { anonymize_ip: true });

  function showBanner() {
    const banner = document.getElementById('consent');
    if (banner) {
      banner.hidden = false;
      banner.setAttribute('aria-hidden', 'false');
    }
  }

  function hideBanner() {
    const banner = document.getElementById('consent');
    if (banner) {
      banner.hidden = true;
      banner.setAttribute('aria-hidden', 'true');
    }
  }

  function handleConsent(choice) {
    try { localStorage.setItem(CONSENT_KEY, choice); } catch (e) { /* ignore */ }
    gtag('consent', 'update', { analytics_storage: choice });
    hideBanner();
  }

  if (!storedConsent) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', showBanner);
    } else {
      showBanner();
    }
  }

  document.addEventListener('click', function (e) {
    const target = e.target.closest('[data-consent]');
    if (target) handleConsent(target.getAttribute('data-consent'));
    if (e.target.closest('[data-cookies]')) showBanner();
  });
})();

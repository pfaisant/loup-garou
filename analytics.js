// Google Analytics 4 with Consent Mode v2
// Measurement ID: G-VHSRRM301J

// Initialize gtag
window.dataLayer = window.dataLayer || [];
function gtag() {
  dataLayer.push(arguments);
}

// Set default consent state (all denied initially)
gtag('consent', 'default', {
  'ad_storage': 'denied',
  'ad_user_data': 'denied',
  'ad_personalization': 'denied',
  'analytics_storage': 'denied',
  'personalization_storage': 'denied',
  'functionality_storage': 'denied',
  'security_storage': 'denied'
});

// Initialize GA4
gtag('js', new Date());
gtag('config', 'G-VHSRRM301J', {
  'anonymize_ip': true
});

// Consent banner functionality
(function() {
  const CONSENT_KEY = 'lg_consent';
  
  // Check if user has already made a choice
  const savedConsent = localStorage.getItem(CONSENT_KEY);
  
  if (savedConsent === 'granted') {
    // User previously accepted analytics
    gtag('consent', 'update', {
      'analytics_storage': 'granted'
    });
  } else if (!savedConsent) {
    // Show consent banner if no choice was made
    showConsentBanner();
  }
  
  function showConsentBanner() {
    const banner = document.createElement('div');
    banner.id = 'consent-banner';
    banner.innerHTML = `
      <div class="consent-content">
        <p>Ce site utilise Google Analytics pour mesurer l'audience. Seules des données anonymisées sont collectées.</p>
        <div class="consent-actions">
          <button type="button" id="consent-accept" class="consent-btn consent-accept">Accepter</button>
          <button type="button" id="consent-decline" class="consent-btn consent-decline">Refuser</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(banner);
    
    document.getElementById('consent-accept').addEventListener('click', function() {
      gtag('consent', 'update', {
        'analytics_storage': 'granted'
      });
      localStorage.setItem(CONSENT_KEY, 'granted');
      banner.remove();
    });
    
    document.getElementById('consent-decline').addEventListener('click', function() {
      localStorage.setItem(CONSENT_KEY, 'denied');
      banner.remove();
    });
  }
})();

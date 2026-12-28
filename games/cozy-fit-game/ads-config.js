/*
 * Cozy Fit ad configuration.
 *
 * Safe defaults:
 * - Native builds use Google's demo AdMob units while testMode is true.
 * - Browser placements default to off. Keep the map and every menu free of ads.
 * - H5 Games interstitials stay OFF until Google approves your AdSense account
 *   for H5 Games Ads and you turn h5GamesEnabled on.
 *
 * Before release, replace the production AdMob IDs below and set testMode:false.
 */
window.COZY_ADS_CONFIG = {
  enabled: false,
  testMode: true,

  // Player-facing legal/support details shown in Settings.
  // Replace these before release.
  appVersion: '0.12.0',
  privacyPolicyUrl: 'https://broshere.com/privacy.html',
  termsUrl: 'https://broshere.com/terms.html',
  supportEmail: 'podugenerations@gmail.com',

  // Set this only if your legal / Play Families setup requires it.
  tagForUnderAgeOfConsent: false,
  requestNonPersonalizedAds: false,

  // Natural-break interstitial policy. The game never shows one during play.
  interstitialEveryWins: 3,
  minSecondsBetweenInterstitials: 180,
  skipInterstitialBeforeLevel: 3,

  web: {
    enabled: false,
    adsenseClient: 'ca-pub-6356453773418907',
    h5GamesEnabled: false,
    // Leave this off until a real consent integration handles each visitor.
    consentReady: false,
    frequencyHintSeconds: 300,
  },

  admob: {
    enabled: true,
    bannerOnHome: true,

    // Production IDs. Leave blank while testMode is true.
    android: {
      banner: '',
      interstitial: '',
      rewarded: '',
    },
    ios: {
      banner: '',
      interstitial: '',
      rewarded: '',
    },
  },
};

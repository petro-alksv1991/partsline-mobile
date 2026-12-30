// @stripe/stripe-react-native підключає com.stripe:stripe-android-issuing-push-provisioning як
// compileOnly, а та тягне com.google.android.gms:play-services-tapandpay. Цієї бібліотеки немає
// в публічних Maven-репозиторіях (Google видає її лише за запитом), тому release-збірка падає на
// :stripe_stripe-react-native:lintVitalAnalyzeRelease. Push provisioning (Stripe Issuing) ми не
// використовуємо, тож просто виключаємо цей модуль з усіх конфігурацій.
const { withProjectBuildGradle } = require('expo/config-plugins');

const MARKER = '// with-stripe-tapandpay-exclude';
const SNIPPET = `
${MARKER}
subprojects {
  configurations.configureEach {
    exclude group: 'com.google.android.gms', module: 'play-services-tapandpay'
  }
}
`;

/** @type {import('expo/config-plugins').ConfigPlugin} */
module.exports = function withStripeTapAndPayExclude(config) {
  return withProjectBuildGradle(config, (cfg) => {
    if (!cfg.modResults.contents.includes(MARKER)) {
      cfg.modResults.contents += SNIPPET;
    }
    return cfg;
  });
};

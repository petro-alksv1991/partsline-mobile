// Ресурси іконки сповіщень для Firebase Messaging на Android.
// Плагін @react-native-firebase/messaging лише прописує в AndroidManifest посилання на
// @drawable/notification_icon і @color/notification_icon_color, а самі ресурси очікує від
// expo-notifications, якого в проєкті немає. Цей плагін створює їх під час prebuild.
const fs = require('fs');
const path = require('path');
const { AndroidConfig, withAndroidColors, withDangerousMod } = require('expo/config-plugins');

/** @type {import('expo/config-plugins').ConfigPlugin<{ icon: string; color: string }>} */
module.exports = function withNotificationIcon(config, { icon, color }) {
  config = withDangerousMod(config, [
    'android',
    async (cfg) => {
      const dir = path.join(cfg.modRequest.platformProjectRoot, 'app/src/main/res/drawable-xxxhdpi');
      await fs.promises.mkdir(dir, { recursive: true });
      await fs.promises.copyFile(path.resolve(cfg.modRequest.projectRoot, icon), path.join(dir, 'notification_icon.png'));
      return cfg;
    },
  ]);

  return withAndroidColors(config, (cfg) => {
    cfg.modResults = AndroidConfig.Colors.assignColorValue(cfg.modResults, { name: 'notification_icon_color', value: color });
    return cfg;
  });
};

import type {CapacitorConfig} from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lanternleaf.storybook',
  appName: 'Lanternleaf',
  webDir: 'dist',
  backgroundColor: '#1A4A43',
  server: {
    androidScheme: 'https',
    cleartext: false,
  },
  android: {
    backgroundColor: '#1A4A43',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      launchAutoHide: true,
      backgroundColor: '#1A4A43',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
    },
    StatusBar: {
      overlaysWebView: false,
      backgroundColor: '#F6F4EF',
      style: 'LIGHT',
    },
    LocalNotifications: {
      iconColor: '#E2B459',
      sound: undefined,
    },
  },
};

export default config;

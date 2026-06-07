
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.f6e21fcd2f78431c958396ccbfb90cce',
  appName: 'koi-zen-driftscape',
  webDir: 'dist',
  server: {
    url: 'https://f6e21fcd-2f78-431c-9583-96ccbfb90cce.lovableproject.com?forceHideBadge=true',
    cleartext: true
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#4F46E5',
      showSpinner: false
    }
  }
};

export default config;

import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.Carga.Credito',
  appName: 'Carga Credito',
  webDir: 'www',
  plugins: {
    SplashScreen: {
      launchShowDuration: 3000, 
      launchAutoHide: true,
      backgroundColor: '#ffffff', 
    },
    Icon: {
      icon: "./src/assets/logo.png", 
    },
    BarCodeScanner:{
      formats: ['QR_CODE'],
    }
  },
};

export default config;

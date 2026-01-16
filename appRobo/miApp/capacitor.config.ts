import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.Alarma.Robo',
  appName: 'Alarma de Robo',
  webDir: 'www',
  plugins: {
    SplashScreen: {
      launchShowDuration: 3000, // Tiempo de duración del splash
      launchAutoHide: true, // Oculta automáticamente después de mostrar
      backgroundColor: '#ffffff', // Color de fondo
    },
    Icon: {
      icon: "./src/assets/logo.png", // Asegúrate de que el icono esté configurado correctamente
    },
  },
};

export default config;

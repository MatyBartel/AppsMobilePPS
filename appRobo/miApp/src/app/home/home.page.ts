import { Component, OnInit, OnDestroy } from '@angular/core';
import { Flashlight } from '@awesome-cordova-plugins/flashlight/ngx';
import { SupabaseService } from '../services/supabase.service';
import { Router } from '@angular/router';
import { Haptics } from '@capacitor/haptics';
import {
  IonContent,
  IonItem,
  IonButtons,
  IonButton,
  IonIcon,
  IonPopover,
  IonList,
  IonHeader,
  IonToolbar,
  AlertController
} from '@ionic/angular/standalone';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

type SonidoKey = 'izquierda' | 'derecha' | 'vertical' | 'horizontal' | 'error' | 'desactivada';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  imports: [
    IonContent,
    IonItem,
    IonIcon,
    IonButton,
    IonButtons,
    IonPopover,
    IonList,
    IonHeader,
    IonToolbar,
    IonicModule,
    CommonModule,
    FormsModule,
    RouterModule,
  ],
  standalone: true,
  providers: [Flashlight],
})
export class HomePage implements OnInit, OnDestroy {
  sonidos: { [key in SonidoKey]?: HTMLAudioElement } = {};
  alarmaActiva = false;
  contrasenaUsuario: string = '';
  userName: string = 'Usuario';
  avatarUrl: string = '';
  alarmaEjecutandose = false;
  mostrarModalPassword = false;
  passwordInput: string = '';
  mensajeErrorPassword = '';
  ultimaPosicion: 'horizontal' | 'vertical' | 'izquierda' | 'derecha' | null = null;

  private deviceOrientationListener: any = null;

  constructor(
    private linterna: Flashlight,
    private supabase: SupabaseService,
    private router: Router,
    private alerta: AlertController
  ) {
    this.obtenerContrasenaUsuario();
  }

  ngOnInit() {
    this.sonidos['izquierda'] = new Audio('assets/sounds/left.mp3');
    this.sonidos['derecha'] = new Audio('assets/sounds/right.mp3');
    this.sonidos['vertical'] = new Audio('assets/sounds/vertical.mp3');
    this.sonidos['horizontal'] = new Audio('assets/sounds/horizontal.mp3');
    this.sonidos['desactivada'] = new Audio('assets/sounds/desactivated.mp3');
    this.sonidos['error'] = new Audio('assets/sounds/error.mp3');

    this.loadUser();
  }

  ngOnDestroy() {
    this.detenerDeteccion();
  }

  async obtenerContrasenaUsuario() {
    const data = localStorage.getItem('userPassword');
    if (data) {
      this.contrasenaUsuario = data;
    }
  }

  alternarAlarma() {
    if (this.alarmaActiva) {
      this.mostrarModalPassword = true;
      this.passwordInput = '';
      this.mensajeErrorPassword = '';
    } else {
      this.alarmaActiva = true;
      this.iniciarDeteccion();
    }
  }

  async verificarPassword() {
    if (this.passwordInput === this.contrasenaUsuario) {
      this.alarmaActiva = false;
      this.mostrarModalPassword = false;
      this.detenerDeteccion();
      this.sonidos['desactivada']?.play();
    } else {
      this.mensajeErrorPassword = 'Contraseña incorrecta. ¡Alarma activada!';
      this.respuestaIntruso();
    }
  }

iniciarDeteccion() {
  this.ultimaPosicion = null;
  this.alarmaEjecutandose = false;

  this.deviceOrientationListener = (event: DeviceOrientationEvent) => {
    if (!this.alarmaActiva || this.alarmaEjecutandose) return;

    const beta = event.beta ?? 0;   // Adelante-atrás
    const gamma = event.gamma ?? 0; // Izquierda-derecha

    let nuevaPosicion: 'horizontal' | 'vertical' | 'izquierda' | 'derecha' | null = null;

    // Vertical (modo selfie)
    if (beta > 60 && Math.abs(gamma) < 30) {
      nuevaPosicion = 'vertical';
    }

    // Horizontal (acostado mirando hacia arriba)
    else if (Math.abs(gamma) > 70 && Math.abs(beta) < 30) {
      nuevaPosicion = 'horizontal';
    }

    // Se movió a la derecha desde base horizontal
    else if (gamma > 25 && gamma < 89) {
      nuevaPosicion = 'derecha';
    }

    // Se movió a la izquierda desde base horizontal
    else if (gamma < -25 && gamma > -89){
      nuevaPosicion = 'izquierda';
    }

    // Mostrar por consola para pruebas
    console.log(`Beta: ${beta.toFixed(1)} | Gamma: ${gamma.toFixed(1)} → Nueva posición: ${nuevaPosicion}`);

    if (nuevaPosicion && nuevaPosicion !== this.ultimaPosicion) {
      this.ultimaPosicion = nuevaPosicion;
      this.alarmaEjecutandose = true;

      switch (nuevaPosicion) {
        case 'vertical':
          this.enVertical();
          break;
        case 'horizontal':
          this.enHorizontal();
          break;
        case 'izquierda':
          this.izquierda();
          break;
        case 'derecha':
          this.derecha();
          break;
      }

      setTimeout(() => {
        this.alarmaEjecutandose = false;
      }, 3000); // evita repetir sonido inmediatamente
    }
  };

  window.addEventListener('deviceorientation', this.deviceOrientationListener);
}

  detenerDeteccion() {
    if (this.deviceOrientationListener) {
      window.removeEventListener('deviceorientation', this.deviceOrientationListener);
      this.deviceOrientationListener = null;
    }
  }

  async enVertical() {
    try {
      await this.linterna.switchOn();
    } catch (e) {
      console.error('Error al prender linterna:', e);
    }
    this.sonidos['vertical']?.play();

    setTimeout(async () => {
      try {
        await this.linterna.switchOff();
      } catch (e) {
        console.error('Error al apagar linterna:', e);
      }
    }, 5000);
  }

  async enHorizontal() {
    try {
      await Haptics.vibrate({ duration: 5000 });
      this.sonidos['horizontal']?.play();
    } catch (e) {
      console.error('Error vibración:', e);
    }
  }

  async izquierda() {
    this.sonidos['izquierda']?.play();
  }

  async derecha() {
    this.sonidos['derecha']?.play();
  }

  async respuestaIntruso() {
    this.sonidos['horizontal']?.play();

    try {
      await Haptics.vibrate({ duration: 5000 });
      await this.linterna.switchOn();
    } catch (e) {
      console.error('Error en alarma intruso:', e);
    }
    setTimeout(async () => {
      try {
        await this.linterna.switchOff();
      } catch (e) {
        console.error('Error apagando linterna intruso:', e);
      }
    }, 5000);
  }

  async loadUser() {
    const { data, error } = await this.supabase.getCurrentUser();
    const user = data?.user;

    if (user) {
      this.userName = user.email?.split('@')[0] ?? 'Usuario';
      this.avatarUrl = this.generateAvatarUrl(user.email ?? 'default');
    } else {
      this.router.navigateByUrl('/login');
    }
  }

  generateAvatarUrl(seed: string): string {
    return `https://robohash.org/${encodeURIComponent(seed)}.png?set=set5`;
  }

  changeAvatar() {
    const randomSeed = Math.random().toString(36).substring(2, 10);
    this.avatarUrl = this.generateAvatarUrl(randomSeed);
  }

   async logout() {
    const popovers = document.querySelectorAll('ion-popover');
    popovers.forEach((popover) => (popover as HTMLIonPopoverElement).dismiss());

    await this.supabase.signOut();
    this.userName = '';
    this.avatarUrl = '';
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }

}
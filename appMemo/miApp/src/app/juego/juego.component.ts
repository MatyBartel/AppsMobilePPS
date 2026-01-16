import { Component, OnInit } from '@angular/core';
import { SupabaseService } from '../services/supabase.service';
import { IonButton, IonToolbar,AlertController, IonFooter,IonHeader,IonItem,IonButtons,IonList,IonPopover, IonTitle, IonContent, IonFab, IonFabButton, IonIcon } from "@ionic/angular/standalone";
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-juego',
  imports:[IonButton, IonToolbar,RouterLink, IonHeader,IonFooter,IonPopover,IonButtons,IonList,IonItem,FormsModule,RouterModule, IonContent,CommonModule,IonFab, IonFabButton, IonIcon],
  templateUrl: './juego.component.html',
  styleUrls: ['./juego.component.scss']
})
export class JuegoComponent implements OnInit {
  nivel: 'facil' | 'medio' | 'dificil' | null = null;
  imagenes: string[] = [];
  cartas: any[] = [];
  primeraCarta: any = null;
  bloquear: boolean = false;
  aciertos = 0;
  tiempo = 0;
  timerInterval: any;
  juegoTerminado = false;
  usuarioId: string | null = null;

  constructor(private router:Router, private supabase: SupabaseService, private alertController: AlertController) {}

    userName: string = 'Usuario';
    avatarUrl: string = '';

  ngOnInit() {
    this.supabase.getCurrentUser().then(usuario => {
      if (usuario) {
        this.usuarioId = usuario.id;
      }
    });
  }

  elegirNivel(n: 'facil' | 'medio' | 'dificil') {
    this.nivel = n;
    let pares: string[] = [];

    if (n === 'facil') {
      pares = ['🐵', '🐴', '🐠'];
    } else if (n === 'medio') {
      pares = ['🔧', '🔨', '⛏️', '🛠️', '⚙️'];
    } else {
      pares = ['🍏', '🍌', '🥥', '🍐', '🍍', '🍉', '🥝', '🍊'];
    }

    this.imagenes = [...pares, ...pares];
    this.cartas = this.imagenes
      .sort(() => Math.random() - 0.5)
      .map((valor, i) => ({
        id: i,
        valor,
        descubierta: true,   // <-- Aquí las cartas empiezan descubiertas
        emparejada: false
      }));

    this.aciertos = 0;
    this.juegoTerminado = false;
    this.tiempo = 0;

    // Mostrar cartas 2 segundos antes de comenzar el juego
    setTimeout(() => {
      this.cartas.forEach(carta => carta.descubierta = false); // Se dan vuelta
      this.bloquear = false; // desbloquea para que se pueda jugar
      this.timerInterval = setInterval(() => {
        this.tiempo++;
      }, 1000);
    }, 2000);

    this.bloquear = true; // Bloquear mientras se muestran las cartas

  }

get columnasGrid(): string {
  switch (this.nivel) {
    case 'facil':
      return 'repeat(2, 1fr)'; // 3 filas x 2 columnas
    case 'medio':
      return 'repeat(2, 1fr)'; // 5 filas x 2 columnas
    case 'dificil':
      return 'repeat(4, 1fr)'; // Se mantiene amplio
    default:
      return 'repeat(3, 1fr)';
  }
}
  seleccionarCarta(carta: any) {
    if (this.bloquear || carta.descubierta || carta.emparejada) return;

    carta.descubierta = true;

    if (!this.primeraCarta) {
      this.primeraCarta = carta;
    } else {
      this.bloquear = true;

      setTimeout(() => {
        if (this.primeraCarta.valor === carta.valor) {
          this.primeraCarta.emparejada = true;
          carta.emparejada = true;
          this.aciertos++;

          if (this.aciertos === this.imagenes.length / 2) {
            clearInterval(this.timerInterval);
            this.juegoTerminado = true;
            this.guardarResultado();
            this.mostrarResumenFinal(); 
          }
        } else {
          this.primeraCarta.descubierta = false;
          carta.descubierta = false;
        }

        this.primeraCarta = null;
        this.bloquear = false;
      }, 800);
    }
  }

  async mostrarResumenFinal() {
    const alert = await this.alertController.create({
      header: '🎉 ¡Juego terminado!',
      message: `⏱ Tiempo hecho: ${this.tiempo} segundos\n 🎯 Nivel: ${this.nivel}`,
      buttons: [
        {
          text: 'Reiniciar',
          handler: () => {
            this.reiniciarJuego();
          }
        }
      ]
    });

    await alert.present();
  }

  reiniciarJuego() {
    this.nivel = null;
    this.cartas = [];
    this.primeraCarta = null;
    this.bloquear = false;
    this.aciertos = 0;
    this.tiempo = 0;
    this.juegoTerminado = false;
    clearInterval(this.timerInterval);
  }

  async guardarResultado() {
    if (this.usuarioId && this.nivel) {
      await this.supabase.guardarResultado(this.nivel, this.tiempo);
    }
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

    ionViewWillEnter() {
    this.loadUser();
  }

  async loadUser() {
    const { data, error } = await this.supabase.obtenerUsuarioActual();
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

    goTo(route: string) {
    this.router.navigate([route]);
  }
}

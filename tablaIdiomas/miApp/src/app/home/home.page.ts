import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { SupabaseService } from '../services/supabase.service';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonButton,
  IonPopover,
  IonItem,
  IonIcon,
  IonList,
  IonFooter,
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonButton,
    IonPopover,
    IonItem,
    IonIcon,
    IonList,
    IonFooter,
    FormsModule,
    RouterModule,
    CommonModule
  ],
})
export class HomePage {
  userName: string = 'Usuario';
  avatarUrl: string = '';

  constructor(private supabase: SupabaseService, private router: Router) {}

  ionViewWillEnter() {
    this.loadUser();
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

  goTo(route: string) {
    this.router.navigate([route]);
  }

  idiomas = [
    { codigo: 'es', nombre: 'Español', img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//espain.png' },
    { codigo: 'en', nombre: 'Inglés', img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//inglesa.png' },
    { codigo: 'pt', nombre: 'Portugués', img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//portugal.png' }
  ];

  temas = [
    { codigo: 'colores', nombre: 'Colores', img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//colors.png'},
    { codigo: 'numeros', nombre: 'Números', img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//numeros.png' },
    { codigo: 'animales', nombre: 'Animales', img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//animalessf.png'}
  ];

  seleccionadoIdioma = this.idiomas[0];
  seleccionadoTema = this.temas[0];

  get botonesTemaActual() {
    switch (this.seleccionadoTema.codigo) {
      case 'colores':
        return [
          { img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//negro.png', nombre: 'negro' },
          { img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//amarillo.png', nombre: 'amarillo'  },
          { img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//rojo%20(2).png', nombre: 'rojo'  },
          { img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//naranja.png', nombre: 'naranja'  },
          { img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//azul%20(2).png', nombre: 'azul'  },
          { img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//violeta2.png', nombre: 'violeta'  },
        ];
      case 'numeros':
        return [
          { img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//1.png', nombre: 'uno'  },
          { img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//2.png', nombre: 'dos'  },
          { img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//3.png', nombre: 'tres'  },
          { img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//4.png', nombre: 'cuatro'  },
          { img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//5.png', nombre: 'cinco'  },
          { img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//6.png', nombre: 'seis'  }

        ];
      case 'animales':
        return [
          { img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//gato.png', nombre: 'gato'  },
          { img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//vaca.png', nombre: 'vaca'  },
          { img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//mono.png', nombre: 'mono'  },
          { img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//jirafa.png', nombre: 'jirafa'},
          { img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//leon.png', nombre: 'leon'},
          { img: 'https://efnwepgoshsrsllytssj.supabase.co/storage/v1/object/public/imagenes//elefante.png', nombre: 'elefante'}
        ];
      default:
        return [];
    }
  }

  seleccionarIdioma(idioma: any) {
    this.seleccionadoIdioma = idioma;
  }

  seleccionarTema(tema: any) {
    this.seleccionadoTema = tema;
  }

  escondePopOver(event: Event) {
  const popover = (event.target as HTMLElement).closest('ion-popover');
  if (popover) {
    (popover as any).dismiss();
  }
}

  emitirSonido(nombre: string) {
    const idioma = this.seleccionadoIdioma?.codigo || 'es';
    const path = `${idioma}/${nombre}.mp3`;
    const url = this.supabase.getPublicUrl(path);
    const audio = new Audio(url);
    audio.play();
  }

  botonAnimadoIndex: number | null = null;

  activarAnimacion(boton: any) {
  boton.animando = true;
  setTimeout(() => {
    boton.animando = false;
  }, 150);
}
}

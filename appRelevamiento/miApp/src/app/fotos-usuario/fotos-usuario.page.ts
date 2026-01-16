import { Component, OnInit } from '@angular/core';
import { SupabaseService } from 'src/app/services/supabase.service';
import {
  IonCard, IonToolbar, IonCardContent, IonHeader,
  IonTitle, IonContent, IonButtons, IonButton,
  IonIcon, IonFooter, IonSpinner
} from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-fotos-usuario',
  templateUrl: './fotos-usuario.page.html',
  styleUrls: ['./fotos-usuario.page.scss'],
  standalone: true,
  imports: [
    IonHeader, IonButtons, IonButton, IonIcon, IonFooter,
    IonToolbar, IonContent, IonCardContent, IonCard, CommonModule, IonTitle,IonSpinner
  ],
})
export class FotosUsuarioPage implements OnInit {
  userEmail: string = '';
  userPhotos: { url: string, date: string, bucket: string, votos: number, timestamp: number }[] = [];
  userName: string = 'Usuario';
  loading: boolean = true;

  constructor(private supabaseService: SupabaseService, private router: Router) {}

async ngOnInit() {
  this.loading = true;

  const { data, error } = await this.supabaseService.getCurrentUser();
  const user = data?.user;

  if (user) {
    this.userName = user.email?.split('@')[0] ?? 'Usuario';
    this.userEmail = user.email || '';

    const buckets = ['lindas', 'feas'];

    for (const bucket of buckets) {
      const imageNames = await this.supabaseService.listImages(bucket);
      const filtered = imageNames.filter(name => name.includes(this.userName));

      for (const name of filtered) {
        const url = this.supabaseService.getImageUrl(bucket, name);
        const timestamp = parseInt(name.split('_')[0]);
        const date = new Date(timestamp).toLocaleDateString('es-AR', {
          day: 'numeric', month: 'long', year: 'numeric'
        });

        const votos = await this.supabaseService.getVotos(name, bucket);

        this.userPhotos.push({
          url,
          date,
          bucket,
          votos,
          timestamp
        });
      }
    }

    this.userPhotos.sort((a, b) => b.timestamp - a.timestamp);
  }

  this.loading = false;
}

  // Para mostrar las fotos si no se han subido aún
  getNoPhotosMessage(): string {
    return this.userPhotos.length === 0 ? 'No has subido fotos todavía.' : '';
  }

  // Navegar a otra página
  goTo(route: string) {
    this.router.navigate([route]);
  }
}
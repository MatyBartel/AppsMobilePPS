import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SupabaseService } from 'src/app/services/supabase.service';
import { IonContent,
  IonTitle,
  IonHeader,
  IonToolbar,
  IonCardContent,
  IonButtons,
  IonButton,
  IonIcon,
  IonCard,
  IonFab,
  IonFabButton,
  IonFooter, } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-listado-fotos',
  templateUrl: './listado-fotos.page.html',
  styleUrls: ['./listado-fotos.page.scss'],
  imports: [IonCardContent,IonButton, IonButtons, IonIcon, IonFooter,CommonModule, IonHeader,IonToolbar,IonTitle,IonContent,IonCard,IonFab,IonFabButton]
})
export class ListadoFotosPage implements OnInit {
  images: { url: string, user: string, date: string, liked: boolean, votes : number }[] = [];
  tipo: string = 'LINDAS';


  constructor(
    private route: ActivatedRoute,
    private supabaseService: SupabaseService,
    private router: Router,
  ) {}

async ngOnInit() {
  this.route.paramMap.subscribe(async (params) => {
    const tipoFromRoute = params.get('tipo');
    if (tipoFromRoute) {
      this.tipo = tipoFromRoute.toUpperCase();
      await this.loadImages();       // Esperar a que termine de cargar imágenes
      await this.loadUserVotes();    // Cargar votos/likes cuando ya están las imágenes
    }
  });
}
async loadUserVotes() {
  const likes = await this.supabaseService.obtenerLikesUsuario();
  const conteo = await this.supabaseService.obtenerConteoLikes();

  this.images.forEach(image => {
    image.liked = likes[image.url] || false;
    image.votes = conteo[image.url] || 0;
  });
}
    restoreVotes() {
    const savedVotes = JSON.parse(localStorage.getItem(this.tipo) || '[]');
    savedVotes.forEach((savedVote: any) => {
      const image = this.images.find((img) => img.url === savedVote.url);
      if (image) {
        image.votes = savedVote.votes;
        image.liked = savedVote.liked;
      }
    });
  }

subirFoto(tipo: string) {
  this.router.navigate([tipo.toLowerCase()]);
}

async loadImages(): Promise<void> {
  const bucket = this.tipo.toLowerCase();

  const imageNames = await this.supabaseService.listImages(bucket);
  this.images = imageNames
    .map((imageName): { url: string, user: string, date: string, liked: boolean, votes: number, timestamp: number } | null => {
      if (!imageName) return null;

      const parts = imageName.split('_');
      if (parts.length < 2) return null;

      const userWithExtension = parts[1];
      const user = userWithExtension.replace('.jpg', '');
      const imageUrl = this.supabaseService.getImageUrl(bucket, imageName);

      const timestamp = parseInt(parts[0]);
      const date = new Date(timestamp).toLocaleDateString('es-ES');

      return {
        url: imageUrl,
        user: user,
        date: date,
        liked: false,
        votes: 0,
        timestamp: timestamp
      };
    })
    .filter((image): image is { url: string, user: string, date: string, liked: boolean, votes: number, timestamp: number } => image !== null)
    .sort((a, b) => b.timestamp - a.timestamp);

  this.restoreVotes();
}

toggleLike(image: any) {
  image.liked = !image.liked;
  image.votes += image.liked ? 1 : -1;

  this.supabaseService.guardarLike(image.url, image.liked, this.tipo);
}

saveVotes() {
    const votesToSave = this.images.map(image => ({
      url: image.url,
      liked: image.liked,
      votes: image.votes
    }))
    localStorage.setItem(this.tipo, JSON.stringify(votesToSave));
  }

  goTo(path: string) {
    this.router.navigate([path]);
  }

  getIconName(image: any): string {
    if (this.tipo === 'LINDAS') {
      return image.liked ? 'heart' : 'heart-outline';  // Corazón para "LINDAS"
    } else if (this.tipo === 'FEAS') {
      return image.liked ? 'heart-dislike' : 'heart-dislike-outline';  // Corazón roto para "FEAS"
    }
    return 'help-circle-outline';
  }

  verGraficos() {
    if (this.tipo === 'FEAS') {
      this.goTo("graficos-feas");
    } else if (this.tipo === 'LINDAS') {
      this.goTo("graficos-lindas")
    }
  }
}
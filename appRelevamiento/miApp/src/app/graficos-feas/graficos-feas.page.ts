import {
  Component,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnInit
} from '@angular/core';
import { Router } from '@angular/router';
import { SupabaseService } from 'src/app/services/supabase.service';
import Chart from 'chart.js/auto';
import {
  IonHeader,
  IonToolbar,
  IonButtons,
  IonButton,
  IonIcon,
  IonSpinner,
  IonTitle,
  IonContent
} from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-graficos-feas',
  templateUrl: './graficos-feas.page.html',
  styleUrls: ['./graficos-feas.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonButton,
    IonIcon,
    IonTitle,
    IonContent,
    IonSpinner
  ]
})
export class GraficosFeasPage implements OnInit{
  @ViewChild('pieChart') pieChartRef!: ElementRef<HTMLCanvasElement>;
  chart: Chart | undefined;

  isLoading = true;
  votosPorImagen: { [url: string]: number } = {};
  imageUrls: string[] = [];
  selectedImageUrl: string | null = null;

  constructor(private supabaseService: SupabaseService, private router: Router) {}

  async ngOnInit() {
    this.iniciarGrafico();
  }

  async iniciarGrafico() {
    this.isLoading = true;

    const { data, error } = await this.supabaseService.obtenerVotosPorTipo('FEAS');
    if (error) {
      console.error('Error al obtener votos:', error);
      this.isLoading = false;
      return;
    }

    const votosTemp: { [url: string]: number } = {};
    for (const voto of data) {
      const url = voto.image_url;
      const liked = !!voto.liked;
      votosTemp[url] = (votosTemp[url] || 0) + (liked ? 1 : 0);
    }

    this.votosPorImagen = votosTemp;
    this.imageUrls = Object.keys(this.votosPorImagen).filter(url => this.votosPorImagen[url] > 0);
    this.isLoading = false;

    // Pequeño delay para asegurar que Angular renderice el canvas
    setTimeout(() => {
      this.crearGrafico();
    }, 100);
  }

async cargarDatos() {
  this.isLoading = true;

  const { data, error } = await this.supabaseService.obtenerVotosPorTipo('FEAS');
  if (error) {
    console.error('Error al obtener votos:', error);
    this.isLoading = false;
    return;
  }

  const votosTemp: { [url: string]: number } = {};
  for (const voto of data) {
    const url = voto.image_url;
    const liked = !!voto.liked;
    votosTemp[url] = (votosTemp[url] || 0) + (liked ? 1 : 0);
  }

  this.votosPorImagen = votosTemp;
  this.imageUrls = Object.keys(this.votosPorImagen).filter(url => this.votosPorImagen[url] > 0);
  this.isLoading = false;

  // Esperamos a que el canvas esté listo
  const esperaCanvasListo = () => {
    return new Promise<void>((resolve) => {
      const check = () => {
        if (this.pieChartRef && this.pieChartRef.nativeElement) {
          resolve();
        } else {
          setTimeout(check, 50);
        }
      };
      check();
    });
  };

  await esperaCanvasListo();
  this.crearGrafico();
}

  crearGrafico() {
    if (this.chart) {
      this.chart.destroy();
      this.chart = undefined;
    }

    const ctx = this.pieChartRef?.nativeElement?.getContext('2d');
    if (!ctx) {
      console.error('No se pudo obtener el contexto 2D del canvas');
      return;
    }

    const labels = this.imageUrls.map(url => this.getImageName(url));
    const data = this.imageUrls.map(url => this.votosPorImagen[url]);

    this.chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            data,
            backgroundColor: [
              '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0',
              '#9966FF', '#FF9F40', '#E7E9ED'
            ]
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom'
          }
        },
        onClick: (event, elements) => {
          if (elements.length > 0) {
            const index = elements[0].index;
            this.selectedImageUrl = this.imageUrls[index];
          }
        }
      }
    });
  }

  getImageName(url: string): string {
    return url.split('/').pop() ?? url;
  }

  volver() {
    this.router.navigate(['/listado/feas']);
  }
}
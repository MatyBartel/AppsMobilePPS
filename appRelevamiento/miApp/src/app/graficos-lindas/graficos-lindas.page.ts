import {
  Component,
  ElementRef,
  ViewChild,
  OnDestroy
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
  IonContent,
} from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-graficos-lindas',
  templateUrl: './graficos-lindas.page.html',
  styleUrls: ['./graficos-lindas.page.scss'],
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
export class GraficosLindasPage implements OnDestroy {
  @ViewChild('pieChart') pieChartRef!: ElementRef<HTMLCanvasElement>;
  chart: Chart | undefined;

  isLoading = true;
  votosPorImagen: { [url: string]: number } = {};
  imageUrls: string[] = [];
  selectedImageUrl: string | null = null;

  constructor(private supabaseService: SupabaseService, private router: Router) {}

  
  async ionViewWillEnter(): Promise<void> {
    await this.cargarDatos();
  }

ngOnDestroy() {
    this.destruirGrafico();
  }


  destruirGrafico() {
    if (this.chart) {
      this.chart.destroy();
      this.chart = undefined;
    }
  }

  async cargarDatos() {
    this.isLoading = true;

    const { data, error } = await this.supabaseService.obtenerVotosPorTipo('LINDAS');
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

    // Destruyo gráfico viejo y creo uno nuevo con los datos cargados
    setTimeout(() => {
      if (this.pieChartRef?.nativeElement) {
        this.destruirGrafico();
        this.crearGrafico();
      } else {
        console.error('Canvas no encontrado al intentar crear gráfico.');
      }
    }, 100);
  }

  crearGrafico() {
    const labels = this.imageUrls.map(url => this.getImageName(url));
    const data = this.imageUrls.map(url => this.votosPorImagen[url]);

    const ctx = this.pieChartRef.nativeElement.getContext('2d');
    if (!ctx) {
      console.error('No se pudo obtener el contexto 2D del canvas');
      return;
    }

    this.chart = new Chart(ctx, {
      type: 'pie',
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
            const url = this.imageUrls[index];
            this.selectedImageUrl = url;
          }
        }
      }
    });
  }

  getImageName(url: string): string {
    return url.split('/').pop() ?? url;
  }

  volver() {
    this.router.navigate(['/listado/lindas']);
  }
}

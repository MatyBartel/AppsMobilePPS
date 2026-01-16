import { Component, OnDestroy, OnInit } from '@angular/core';
import { SupabaseService } from 'src/app/services/supabase.service';
import { IonText, IonContent, IonList, IonItem, IonLabel, IonHeader, IonToolbar, IonTitle, IonButton, IonFab, IonIcon, IonSegment, IonSegmentButton } from "@ionic/angular/standalone";
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
@Component({
  selector: 'app-resultados',
  imports: [IonSegmentButton,CommonModule,FormsModule, IonSegment, IonIcon, IonFab, IonTitle, RouterLink, IonToolbar, IonHeader, IonLabel, IonItem, IonList, IonContent, IonText,CommonModule ],
  templateUrl: './resultados.component.html',
  styleUrls: ['./resultados.component.scss'],
})
export class ResultadosComponent  implements OnInit, OnDestroy {
  resultados: any[] = [];
  nivelSeleccionado: string = 'facil';
  private resultadoSub?: Subscription;

  constructor(private supabaseService: SupabaseService) {}

 ngOnInit() {
    this.cargarTopResultados();

    // ✅ Escuchar el evento cuando se guarda un nuevo resultado
    this.resultadoSub = this.supabaseService.resultadoGuardado$.subscribe(() => {
      this.cargarTopResultados();
    });
  }

  async cargarTopResultados() {
    try {
      const resultados = await this.supabaseService.obtenerTopResultados(this.nivelSeleccionado);
      this.resultados = resultados; // <-- IMPORTANTE
    } catch (error) {
      console.error('Error al cargar resultados:', error);
      this.resultados = []; // también recomendable
    }
  }
  
  ngOnDestroy() {
    this.resultadoSub?.unsubscribe(); // evitar fugas de memoria
  }
}
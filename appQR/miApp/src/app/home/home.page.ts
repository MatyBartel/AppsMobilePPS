import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { SupabaseService } from '../services/supabase.service';
import {
  IonContent, IonHeader, IonToolbar, IonButtons,
  IonButton, IonPopover, IonItem, IonIcon, IonList, IonCard
} from '@ionic/angular/standalone';
import { AlertController, Platform } from '@ionic/angular';
import { BarcodeScanner } from '@capacitor-community/barcode-scanner';
import { Capacitor } from '@capacitor/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonToolbar, IonButtons,
    IonButton, IonPopover, IonItem, IonIcon, IonList, IonCard,
    FormsModule, RouterModule, CommonModule
  ]
})
export class HomePage implements OnInit {
  userName: string = 'Usuario';
  avatarUrl: string = '';
  creditosTotales = 0;
  mensajeDebug: string = '';
  scanning = false;
  mensaje = '';
  userId: string = '';
  scan: boolean = false;
  scanResult: any = "";
  flashOn: boolean = false;
  objetoJson = false;
  JsonData: any;
  userRole: string = 'user';

  constructor(
    private supabase: SupabaseService,
    private router: Router,
    private alertCtrl: AlertController,
    private platform: Platform
  ) {}

  async ngOnInit() {
    await this.platform.ready();
    await this.loadUser();
    await this.loadCreditos();
    await BarcodeScanner.prepare();
  }

  async CheckPermission() {
    try {
      const status = await BarcodeScanner.checkPermission({ force: true });
      return status.granted;
    } catch (e) {
      return false;
    }
  }

  async loadUser() {
    const { data } = await this.supabase.getCurrentUser();
    const user = data?.user;
    if (user) {
      this.userId = user.id;
      this.userName = user.email?.split('@')[0] ?? 'Usuario';
      this.avatarUrl = this.generateAvatarUrl(user.email ?? 'default');

      const esAdmin = await this.supabase.esAdmin(this.userId);
      this.userRole = esAdmin ? 'admin' : 'user';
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
    document.querySelectorAll('ion-popover').forEach(p =>
      (p as HTMLIonPopoverElement).dismiss()
    );
    await this.supabase.signOut();
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  async startScan() {
    this.objetoJson = false;
    this.JsonData = undefined;

    if (!this.scan) {
      this.scan = true;
      try {
        const permission = await this.CheckPermission();
        if (!permission) {
          alert("No hay permisos de cámara. Actívalos manualmente en la configuración de la app.");
          this.scan = false;
          this.scanResult = "Error. No hay permisos.";
          return;
        }

        await BarcodeScanner.hideBackground();
        document.querySelector('body')?.classList.add('scanner-active');

        const result = await BarcodeScanner.startScan();
        await BarcodeScanner.showBackground();
        document.querySelector('body')?.classList.remove('scanner-active');
        this.scan = false;

        if (result?.hasContent) {
          this.scanResult = result.content;

          try {
            const parsed = JSON.parse(result.content);
            if (parsed.exists === true && parsed.data) {
              this.objetoJson = true;
              this.JsonData = parsed.data;
            }
          } catch (e) {
            console.log("El QR no contiene JSON válido.");
          }

          // Procesar crédito en caso que sea un código simple
          await this.procesarScan(this.scanResult);
        }
      } catch (e) {
        console.error(e);
      }
    } else {
      this.stopScan();
    }
  }

  async stopScan() {
    BarcodeScanner.showBackground();
    BarcodeScanner.stopScan();
    document.querySelector('body')?.classList.remove('scanner-active');
    this.scan = false;
    this.scanResult = "";
  }

  async procesarScan(codigo: string) {
    // Usamos userRole calculado en loadUser
    const resultado = await this.supabase.cargarCodigo(this.userId, codigo, this.userRole === 'admin' ? 'Admin' : this.userName);
    this.scanResult = resultado.mensaje;
    if (resultado.ok && resultado.puntos) {
      await this.loadCreditos();
    }
  }

  async mostrarMensaje(msg: string) {
    this.mensajeDebug = msg;
    const alert = await this.alertCtrl.create({
      header: 'Info',
      message: msg,
      buttons: ['OK']
    });
    await alert.present();
  }

  async limpiarCreditos() {
    const { data: { user }, error } = await this.supabase.getUser();

    if (error || !user) {
      console.error('No se pudo obtener el usuario', error);
      return;
    }

    await this.supabase.limpiarCreditos(user.id);
    await this.loadCreditos();  // Actualizar inmediatamente después de limpiar
  }

  async loadCreditos() {
    this.creditosTotales = await this.supabase.getCreditosUsuario(this.userId);
  }

  toggleFlash() {
    if (!this.flashOn) {
      BarcodeScanner.enableTorch();
      this.flashOn = true;
    } else {
      BarcodeScanner.disableTorch();
      this.flashOn = false;
    }
  }
}

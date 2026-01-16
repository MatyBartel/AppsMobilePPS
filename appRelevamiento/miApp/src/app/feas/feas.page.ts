import { Component, OnInit } from '@angular/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { SupabaseService } from '../services/supabase.service';
import { IonContent,IonIcon,IonSpinner } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-feas',
  standalone: true,
  imports: [IonContent, CommonModule, IonIcon,IonSpinner],
  templateUrl: './feas.page.html',
  styleUrls: ['./feas.page.scss']
})
export class FeasPage implements OnInit {
  uploading = false;
  uploaded = false;

  constructor(private supabase: SupabaseService, private router: Router) {}

  async ngOnInit() {
    const photo = await Camera.getPhoto({
      quality: 80,
      resultType: CameraResultType.Base64,
      source: CameraSource.Camera
    });

    if (photo?.base64String) {
      this.uploading = true;

      const { data, error } = await this.supabase.getCurrentUser();
      const user = data?.user;
      const username = user?.email?.split('@')[0] ?? 'anon';

      const timestamp = Date.now(); 
      const fileName = `${timestamp}_${username}.jpg`;

      const result = await this.supabase.uploadImage(
        `data:image/jpeg;base64,${photo.base64String}`,
        'feas',
        fileName
      );
      

      this.uploading = false;
      this.uploaded = !!result;

      setTimeout(() => this.router.navigateByUrl('/listado/feas'), 2000);
    }
  }
}

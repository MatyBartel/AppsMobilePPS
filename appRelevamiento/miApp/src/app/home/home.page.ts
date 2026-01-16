import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { SupabaseService } from '../services/supabase.service';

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
}

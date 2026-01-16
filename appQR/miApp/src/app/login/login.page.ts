// Login Page
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { SupabaseService } from '../services/supabase.service';

import {
  IonContent,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonIcon,
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonIcon,
    IonContent
  ],
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss']
})
export class LoginPage {
  loginForm: FormGroup;
  errorMessage: string = '';
  quickAccessOpen = false;
  constructor(
    private fb: FormBuilder,
    private router: Router,
    private supabaseService: SupabaseService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });
  }

  toggleQuickAccess() {
  this.quickAccessOpen = !this.quickAccessOpen;
}

  async login() {
    const { email, password } = this.loginForm.value;
    const { error } = await this.supabaseService.signIn(email, password);

    if (error) {
      this.errorMessage = error.message;
    } else {
      this.router.navigateByUrl('/home', { replaceUrl: true });
    }
  }

  goToRegister() {
    this.router.navigateByUrl('/register');
  }

  autofill(type: 'admin' | 'user' | 'guest') {
    const presets = {
      admin: { email: 'admin@test.com', password: 'admin123' },
      user: { email: 'user@test.com', password: 'user123' },
      guest: { email: 'guest@test.com', password: 'guest123' }
    };

    const { email, password } = presets[type];
    this.loginForm.patchValue({ email, password });
  }
}

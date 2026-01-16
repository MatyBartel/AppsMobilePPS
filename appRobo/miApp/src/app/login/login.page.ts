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
  IonPopover,
  IonList
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonContent,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonIcon,
    IonPopover,
    IonList
  ],
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage {
  loginForm: FormGroup;
  errorMessage = '';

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

  async login() {
    const { email, password } = this.loginForm.value;
    const { error } = await this.supabaseService.signIn(email, password);

    if (error) {
      this.errorMessage = error.message;
    } else {
      localStorage.setItem('userPassword', password);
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

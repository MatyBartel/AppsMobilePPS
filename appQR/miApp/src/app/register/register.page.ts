import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { SupabaseService } from '../services/supabase.service'; // Importá tu servicio

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, IonicModule, ReactiveFormsModule],
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss']
})
export class RegisterPage {
  registerForm: FormGroup;
  errorMessage: string = '';

  constructor(
    private fb: FormBuilder, 
    private router: Router,
    private supabaseService: SupabaseService
  ) {
    this.registerForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });
  }

  async register() {
    const { firstName, lastName, email, password } = this.registerForm.value;
  
    try {
      // 1️⃣ Crear usuario en AUTH
      const { data, error } = await this.supabaseService.signUp(email, password);
  
      if (error) {
        this.errorMessage = error.message;
        return;
      }
  
      const userId = data.user?.id; // ID del usuario creado en AUTH
  
      // 2️⃣ Insertar usuario en tabla "usuarios"
      const { error: insertError } = await this.supabaseService.insertUser({
        nombre: firstName,
        apellido: lastName,
        correo: email,
        password: password
      });
  
      if (insertError) {
        this.errorMessage = insertError.message;
        return;
      }
  
      // 3️⃣ Navegar al Home
      this.router.navigateByUrl('/home');
    } catch (error: any) {
      this.errorMessage = error.message;
    }
  }

  goToLogin() {
    this.router.navigateByUrl('/login');
  }
}

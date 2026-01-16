import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable({
  providedIn: 'root',
})
export class SupabaseService {
  private supabase: SupabaseClient;
  currentPassword: string = '';
  constructor() {
    this.supabase = createClient(
      'https://efnwepgoshsrsllytssj.supabase.co', 
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVmbndlcGdvc2hzcnNsbHl0c3NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU4NzYwODAsImV4cCI6MjA2MTQ1MjA4MH0.5BT0y10MB92SrkbFclksvN4tMUwxWvHIfG_V4USjr0Y'
    );
  }

  async signIn(email: string, password: string) {
    const { data, error } = await this.supabase.auth.signInWithPassword({ email, password });
    if (!error) {
      this.currentPassword = password;  // Guardamos en memoria SOLO para validación de alarma
    }
    return { data, error };
  }

  signUp(email: string, password: string) {
    return this.supabase.auth.signUp({ email, password });
  }

  async signOut() {
    this.currentPassword = ''; // Limpiamos la contraseña al salir
    await this.supabase.auth.signOut();
  }

  getUser() {
    return this.supabase.auth.getUser();
  }

  insertUser(user: { nombre: string, apellido: string, correo: string, password: string }) {
    return this.supabase.from('usuarios').insert(user);
  }

  getCurrentUser() {
    return this.supabase.auth.getUser();
  }

  getPublicUrl(path: string): string {
  return this.supabase.storage.from('sonidos').getPublicUrl(path).data.publicUrl;
}

getPasswordForCurrentUser(): Promise<string | null> {
  return new Promise(async (resolve) => {
    const { data: { user } } = await this.supabase.auth.getUser();
    if (!user) return resolve(null);

    const { data, error } = await this.supabase
      .from('usuarios')
      .select('password')
      .eq('correo', user.email)
      .single();

    if (error) {
      console.error('Error obteniendo password:', error.message);
      return resolve(null);
    }

    resolve(data?.password || null);
  });
}
}
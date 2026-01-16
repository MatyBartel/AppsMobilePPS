
import { Injectable } from '@angular/core';
import { createClient, Session, SupabaseClient } from '@supabase/supabase-js';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SupabaseService {
  private supabase: SupabaseClient;
  private resultadoGuardadoSource = new Subject<void>();
  resultadoGuardado$ = this.resultadoGuardadoSource.asObservable();

  constructor() {
    const supabaseUrl = 'https://efnwepgoshsrsllytssj.supabase.co';
    const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVmbndlcGdvc2hzcnNsbHl0c3NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU4NzYwODAsImV4cCI6MjA2MTQ1MjA4MH0.5BT0y10MB92SrkbFclksvN4tMUwxWvHIfG_V4USjr0Y';
    this.supabase = createClient(supabaseUrl, supabaseKey);
  }

  async register(email: string, password: string) {
    const { data, error } = await this.supabase.auth.signUp({
      email,
      password,
    });
  
    if (error) throw error;
  
    // Detectar intento de registro de un usuario ya existente
    if (data.user && data.user.identities!.length === 0) {
      throw new Error('El correo ya está registrado.');
    }
  
    return data;
  }

  // 🔐 Login de usuario
  async login(email: string, password: string) {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;
    return data;
  }

  // 🔐 Logout
  async logout() {
    const { error } = await this.supabase.auth.signOut();
    if (error) throw error;
  }

  // ✅ Obtener usuario actual
  async getCurrentUser() {
    const { data } = await this.supabase.auth.getSession();
    return data.session?.user ?? null;
  }

    obtenerUsuarioActual() {
    return this.supabase.auth.getUser();
  }

  // 🔄 Escuchar cambios en la sesión
  onAuthChange(callback: (event: string, session: Session | null) => void) {
    this.supabase.auth.onAuthStateChange((event, session) => {
      callback(event, session);
    });
  }

  // Exponer el cliente por si lo necesitás en otro lado
  get client() {
    return this.supabase;
  }

  async guardarResultado(nivel: string, tiempo: number) {
    const usuario = this.supabase.auth.getUser();
    const { data: userData, error: userError } = await usuario;
  
    if (userError || !userData?.user) {
      throw new Error('Usuario no autenticado');
    }
  
    const { error } = await this.supabase
      .from('resultados')
      .insert({
        usuario_id: userData.user.id,
        email: userData.user.email,
        nivel,
        tiempo
      });
      this.resultadoGuardadoSource.next();
  
    if (error) throw error;
  }
  async obtenerTopResultados(nivel:string): Promise<any[]> {
    const { data, error } = await this.supabase
    .from('resultados')
    .select(`
      id,
      tiempo,
      nivel,
      fecha,
      email
    `)
    .eq("nivel",nivel) 
    .order('tiempo', { ascending: true })
    .limit(5);
  
    if (error) {
      console.error('Error al obtener resultados:', error);
      return [];
    }
  
    return data;
  }
  

    // 🔓 Autenticación
  get auth() {
    return this.supabase.auth;
  }

  signIn(email: string, password: string) {
    return this.supabase.auth.signInWithPassword({ email, password });
  }

  signUp(email: string, password: string) {
    return this.supabase.auth.signUp({ email, password });
  }

  async signOut() {
    const { error } = await this.supabase.auth.signOut();
    if (error) console.error('Error al cerrar sesión:', error.message);
  }

  getUser() {
    return this.supabase.auth.getUser();
  }

  // 👤 Usuarios

  insertUser(user: { nombre: string; apellido: string; correo: string; password: string }) {
    return this.supabase.from('usuarios').insert(user);
  }
}

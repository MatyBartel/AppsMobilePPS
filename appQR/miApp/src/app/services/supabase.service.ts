import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable({
  providedIn: 'root',
})
export class SupabaseService {
  private supabase: SupabaseClient;

  private codigosValidos: { [key: string]: number } = {
    '8c95def646b6127282ed50454b73240300dccabc': 10,
    'ae338e4e0cbb4e4bcffaf9ce5b409feb8edd5172': 50,
    '2786f4877b9091dcad7f35751bfcf5d5ea712b2f': 100,
  };

  constructor() {
    this.supabase = createClient(
      'https://efnwepgoshsrsllytssj.supabase.co',
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVmbndlcGdvc2hzcnNsbHl0c3NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU4NzYwODAsImV4cCI6MjA2MTQ1MjA4MH0.5BT0y10MB92SrkbFclksvN4tMUwxWvHIfG_V4USjr0Y'
    );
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

  async getUserRole(): Promise<string> {
    const { data } = await this.getUser();
    return data?.user?.user_metadata?.['role'] || 'user';
  }

  // 🎵 Sonidos públicos
  getPublicUrl(path: string): string {
    return this.supabase.storage.from('sonidos').getPublicUrl(path).data.publicUrl;
  }

  // 🧹 Limpiar créditos del usuario
  async limpiarCreditos(userId: string): Promise<void> {
    await this.supabase.from('codigos_usados').delete().eq('user_id', userId);
  }

  // ⚙️ Validar si un usuario puede usar un código
  private async puedeUsarCodigo(codigo: string, userId: string, tipoUsuario: string): Promise<boolean> {
    let maxUsos = 1;
    if (tipoUsuario.toLowerCase() === 'admin') {
      maxUsos = 2;
    }
    const { data, error } = await this.supabase
      .from('codigos_usados')
      .select('id', { count: 'exact' })
      .eq('codigo', codigo)
      .eq('user_id', userId);

    if (error) {
      console.error('Error consultando usos de código:', error.message);
      throw new Error('Error consultando usos de código');
    }

    return (data?.length ?? 0) < maxUsos;
  }

  // 📥 Cargar código con control de usos y puntos
  async cargarCodigo(
    userId: string,
    codigo: string,
    userName: string
  ): Promise<{ ok: boolean; mensaje: string; puntos?: number }> {
    try {
      const tipoUsuario = (userName.toLowerCase() === 'admin') ? 'admin' : 'user';

      // Verificar si puede usar el código según reglas
      const puedeUsar = await this.puedeUsarCodigo(codigo, userId, tipoUsuario);
      if (!puedeUsar) {
        return { ok: false, mensaje: 'Este código ya fue usado el máximo de veces.' };
      }

      // Obtener valor del código desde DB
      const { data: codigoData, error: codigoError } = await this.supabase
        .from('codigos')
        .select('valor')
        .eq('codigo', codigo)
        .single();

      let puntos: number | undefined;

      if (codigoError || !codigoData) {
        // Si no está en DB, buscar en local
        puntos = this.codigosValidos[codigo];
        if (!puntos) {
          return { ok: false, mensaje: 'Código inválido' };
        }
      } else {
        puntos = codigoData.valor;
      }

      // Insertar uso del código
      const { error: insertError } = await this.supabase.from('codigos_usados').insert({
        user_id: userId,
        codigo,
        puntos,
        tipo_usuario: tipoUsuario,
        created_at: new Date(),
      });

      if (insertError) {
        console.error('Error insertando uso del código:', insertError);
        return { ok: false, mensaje: 'Error guardando el código: ' + insertError.message };
      }

      return { ok: true, mensaje: `Se sumaron ${puntos} créditos`, puntos };
    } catch (e: any) {
      return { ok: false, mensaje: e.message || 'Error inesperado' };
    }
  }

  // Obtener la suma de créditos que tiene un usuario
  async getCreditosUsuario(userId: string): Promise<number> {
    const { data, error } = await this.supabase
      .from('codigos_usados')
      .select('puntos')
      .eq('user_id', userId);

    if (error || !data) return 0;

    return data.reduce((total, item) => total + (item.puntos ?? 0), 0);
  }

  // Verificar si un usuario es admin según tabla 'usuarios'
  async esAdmin(userId: string): Promise<boolean> {
    const { data, error } = await this.supabase
      .from('usuarios')
      .select('nombre')
      .eq('id', userId)
      .single();

    if (error || !data) return false;

    return data.nombre.toLowerCase() === 'admin';
  }

    getCurrentUser() {
    return this.supabase.auth.getUser();
  }
}

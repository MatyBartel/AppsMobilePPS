import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable({
  providedIn: 'root',
})
export class SupabaseService {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(
      'https://efnwepgoshsrsllytssj.supabase.co',
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVmbndlcGdvc2hzcnNsbHl0c3NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU4NzYwODAsImV4cCI6MjA2MTQ1MjA4MH0.5BT0y10MB92SrkbFclksvN4tMUwxWvHIfG_V4USjr0Y'
    );
  }

  // Auth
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

  async getSession() {
    const { data } = await this.supabase.auth.getSession();
    return data.session;
  }

  // Imágenes
  async uploadImage(base64Data: string, bucket: string, fileName: string) {
    const contentType = 'image/jpeg';
    const base64WithoutPrefix = base64Data.replace(/^data:image\/jpeg;base64,/, '');
    const byteCharacters = atob(base64WithoutPrefix);
    const byteArrays = [];

    for (let offset = 0; offset < byteCharacters.length; offset += 512) {
      const slice = byteCharacters.slice(offset, offset + 512);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      byteArrays.push(byteArray);
    }

    const blob = new Blob(byteArrays, { type: contentType });

    return this.supabase.storage.from(bucket).upload(fileName, blob, { contentType });
  }

  async listImages(bucket: string): Promise<string[]> {
    const { data, error } = await this.supabase.storage.from(bucket).list('', {
      limit: 100,
      offset: 0,
      sortBy: { column: 'name', order: 'asc' },
    });
    if (error) {
      console.error('Error al listar imágenes:', error);
      return [];
    }
    const files = data?.filter(file => file.name && file.name.endsWith('.jpg'));
    return files.map(file => file.name);
  }

  getImageUrl(bucket: string, path: string): string {
    const { data } = this.supabase.storage.from(bucket).getPublicUrl(path);
    return data?.publicUrl ?? '';
  }

  // Likes / votos
  async guardarLike(imageUrl: string, liked: boolean, tipo: string) {
    const { data: userData } = await this.supabase.auth.getUser();
    const userId = userData.user?.id;
    if (!userId) return;

    // Verificar si ya existe registro para actualizar o insertar
    const { data: existing, error: checkError } = await this.supabase
      .from('likes_usuarios')
      .select('id')
      .eq('user_id', userId)
      .eq('image_url', imageUrl)
      .single();

    if (checkError && checkError.code !== 'PGRST116') {
      console.error('Error al verificar like existente:', checkError);
      return;
    }

    if (existing) {
      // Actualizar
      const { error: updateError } = await this.supabase
        .from('likes_usuarios')
        .update({ liked, tipo })
        .eq('user_id', userId)
        .eq('image_url', imageUrl);

      if (updateError) console.error('Error al actualizar like:', updateError);
    } else {
      // Insertar nuevo
      const { error: insertError } = await this.supabase
        .from('likes_usuarios')
        .insert([{ user_id: userId, image_url: imageUrl, liked, tipo }]);

      if (insertError) console.error('Error al insertar like:', insertError);
    }
  }

  async obtenerLikesUsuario(): Promise<{ [url: string]: boolean }> {
    const { data: userData } = await this.supabase.auth.getUser();
    const userId = userData.user?.id;
    if (!userId) return {};

    const { data, error } = await this.supabase
      .from('likes_usuarios')
      .select('image_url, liked')
      .eq('user_id', userId);

    if (error) {
      console.error('Error al obtener likes del usuario:', error);
      return {};
    }

    const likesMap: { [url: string]: boolean } = {};
    data.forEach(item => {
      likesMap[item.image_url] = item.liked;
    });
    return likesMap;
  }

  async obtenerConteoLikes(): Promise<{ [url: string]: number }> {
    const { data, error } = await this.supabase
      .from('likes_usuarios')
      .select('image_url, liked');

    if (error) {
      console.error('Error al obtener conteo de likes:', error);
      return {};
    }

    const conteo: { [url: string]: number } = {};
    data.forEach(item => {
      if (item.liked) {
        conteo[item.image_url] = (conteo[item.image_url] || 0) + 1;
      }
    });

    return conteo;
  }

  async obtenerVotosPorTipo(tipo: string) {
    return this.supabase
      .from('likes_usuarios')
      .select('*')
      .eq('tipo', tipo);
  }

    getCurrentUser() {
    return this.supabase.auth.getUser();
  }
  
    insertUser(user: { nombre: string, apellido: string, correo: string, password: string }) {
    return this.supabase.from('usuarios').insert(user);
  }

  async getVotos(nombreImagen: string, bucket: string): Promise<number> {
  const { data, error } = await this.supabase
   .from('likes_usuarios')
    .select('liked')
    .eq('imagen', nombreImagen)
    .eq('bucket', bucket)
    .single();

  return data?.liked || 0;
}
}
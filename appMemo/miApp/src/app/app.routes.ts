import { provideRouter, Routes } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { SplashPage } from './splash/splash.page';


export const routes: Routes = [
  {
    path: '',
    component: SplashPage
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then(m => m.LoginPage)
  },
  {
    path: 'register',
    loadComponent: () => import('./register/register.page').then(m => m.RegisterPage)
  },
  {
    path: 'juego',
    loadComponent: () => import('./juego/juego.component').then( m => m.JuegoComponent)
  },
  {
    path: 'resultados',
    loadComponent: () => import('./resultados/resultados.component').then( m => m.ResultadosComponent)
  },
];


export const appConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient()
  ]};
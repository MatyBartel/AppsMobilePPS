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
    path: 'home',
    loadComponent: () => import('./home/home.page').then(m => m.HomePage)
  },
  {
    path: 'lindas',
    loadComponent: () => import('./lindas/lindas.page').then( m => m.LindasPage)
  },
  {
    path: 'feas',
    loadComponent: () => import('./feas/feas.page').then( m => m.FeasPage)
  },
  {
    path: 'listado/:tipo',
    loadComponent: () => import('./listado-fotos/listado-fotos.page').then(m => m.ListadoFotosPage)
  },
  {
    path: 'fotos-usuario',
    loadComponent: () => import('./fotos-usuario/fotos-usuario.page').then( m => m.FotosUsuarioPage)
  },
  {
    path: 'graficos-lindas',
    loadComponent: () => import('./graficos-lindas/graficos-lindas.page').then( m => m.GraficosLindasPage)
  },
  {
    path: 'graficos-feas',
    loadComponent: () => import('./graficos-feas/graficos-feas.page').then( m => m.GraficosFeasPage)
  },
];


export const appConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient()
  ]};
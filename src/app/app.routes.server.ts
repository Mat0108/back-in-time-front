import { RenderMode, ServerRoute } from '@angular/ssr';
import { adminServerRoutes } from './admin.routes.server';

export const serverRoutes: ServerRoute[] = [
  {
    // Page d'auth rendue dans le navigateur : les questions sont chargées depuis l'API
    // à chaque visite (et non figées au moment du build)
    path: 'auth',
    renderMode: RenderMode.Client
  },
  {
    // Home est protégée par authGuard, qui lit le token dans localStorage :
    // elle doit être rendue dans le navigateur (le serveur ne connaît pas le token)
    path: '',
    renderMode: RenderMode.Client
  },
  // Création d'albums / d'images : en développement uniquement (vide en prod)
  ...adminServerRoutes,
  {
    path: 'album/:numero',
    renderMode: RenderMode.Client
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];

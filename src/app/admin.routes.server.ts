import { RenderMode, ServerRoute } from '@angular/ssr';

// Rendu des pages d'administration (voir admin.routes.ts), uniquement en développement.
// Remplacé par admin.routes.server.prod.ts lors du "ng build".
// Protégées par authGuard (token dans localStorage) : rendues dans le navigateur.
export const adminServerRoutes: ServerRoute[] = [
  { path: 'album/create', renderMode: RenderMode.Client },
  { path: 'images/create', renderMode: RenderMode.Client },
];

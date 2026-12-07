import { Routes } from '@angular/router';
import { Auth } from './auth/auth';
import { Home } from './home/home';
import { authGuard } from './auth/auth.guard';
import { adminRoutes } from './admin.routes';
import { AlbumDetail } from './album/album-detail/album-detail';

export const routes: Routes = [
  { path: 'auth', component: Auth },
  { path: '', component: Home, canActivate: [authGuard] },
  // Création d'albums / d'images : en développement uniquement (vide en prod)
  // Avant album/:numero, sinon "create" serait pris pour un numéro
  ...adminRoutes,
  { path: 'album/:numero', component: AlbumDetail, canActivate: [authGuard] },
];

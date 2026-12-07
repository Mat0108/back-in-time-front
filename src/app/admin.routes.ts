import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';
import { AlbumCreate } from './album/album-create/album-create';
import { ImageCreate } from './image/image-create/image-create';

// Pages d'administration (création d'albums et d'images), disponibles uniquement en développement.
// En production (ng build), ce fichier est remplacé par admin.routes.prod.ts (voir angular.json,
// "fileReplacements") : ces pages et leurs services ne sont alors importés nulle part,
// donc pas compilés dans le bundle.
export const adminRoutes: Routes = [
  { path: 'album/create', component: AlbumCreate, canActivate: [authGuard] },
  { path: 'images/create', component: ImageCreate, canActivate: [authGuard] },
];

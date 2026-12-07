import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';

// Une image telle que renvoyée par l'API (imageModel)
export interface ImageAlbum {
  _id: string;
  image: string; // chemin public, ex : "/images/files/26/<id>.jpg"
  albumId: number;
  page?: number;
  positionImage?: number;
  description?: string;
}

// Routes de lecture de imageRoute.js côté API.
// L'envoi d'images est dans image-create/image-create.service.ts (absent du build de prod).
// Le token est ajouté automatiquement par authInterceptor.
@Injectable({ providedIn: 'root' })
export class ImageService {
  private http = inject(HttpClient);

  // POST /images/getByAlbum/:albumId  (albumId = numéro de l'album)
  // Renvoie les images triées par page puis par position dans la page
  getImagesOfAlbum(albumId: number): Observable<ImageAlbum[]> {
    return this.http
      .post<ImageAlbum[]>(`${environment.apiUrl}/images/getByAlbum/${albumId}`, {})
      .pipe(
        map((images) =>
          [...images].sort(
            (a, b) => (a.page ?? 0) - (b.page ?? 0) || (a.positionImage ?? 0) - (b.positionImage ?? 0),
          ),
        ),
      );
  }

  // URL complète d'une image, à mettre dans <img [src]>
  urlImage(image: ImageAlbum): string {
    return `${environment.apiUrl}${image.image}`;
  }
}

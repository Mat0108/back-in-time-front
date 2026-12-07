import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

// Correspond au albumModel de l'API (mongoose ajoute _id)
export interface Album {
  _id: string;
  numero: number;
  description: string;
}

// Routes de lecture de albumRoute.js côté API.
// La création est dans album-create/album-create.service.ts (absent du build de prod).
// Le token est ajouté automatiquement par authInterceptor.
@Injectable({ providedIn: 'root' })
export class AlbumService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/album`;

  // POST /album/getAll/
  getAllAlbums(): Observable<Album[]> {
    return this.http.post<Album[]>(`${this.url}/getAll/`, {});
  }

  // GET /album/:albumId  (albumId = le numero de l'album, pas l'_id)
  // L'API utilise find(), elle renvoie donc un tableau
  findAlbum(numero: number): Observable<Album[]> {
    return this.http.get<Album[]>(`${this.url}/${numero}`);
  }
}

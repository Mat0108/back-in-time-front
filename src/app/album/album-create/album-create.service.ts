import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Album } from '../album.service';

// Pour créer un album, l'_id est généré par MongoDB
export type NouvelAlbum = Omit<Album, '_id'>;

// Création d'album : utilisé uniquement par la page /album/create,
// donc absent du build de prod (voir admin.routes.ts)
@Injectable({ providedIn: 'root' })
export class AlbumCreateService {
  private http = inject(HttpClient);

  // POST /album/create/
  createAlbum(album: NouvelAlbum): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${environment.apiUrl}/album/create/`, album);
  }
}

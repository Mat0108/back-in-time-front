import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

// Une image à envoyer : le fichier + sa page dans l'album + sa position dans la page + sa description
export interface NouvelleImage {
  file: File;
  page: number;
  positionImage: number;
  description: string;
}

export interface ResultatUpload {
  message: string;
  results: { filename: string; status: string }[];
}

// L'API refuse plus de 10 fichiers par requête (upload.array('files', 10))
export const MAX_IMAGES_PAR_ENVOI = 10;

// Envoi d'images : utilisé uniquement par la page /images/create,
// donc absent du build de prod (voir admin.routes.ts)
@Injectable({ providedIn: 'root' })
export class ImageCreateService {
  private http = inject(HttpClient);

  // POST /images/create  (multipart : files[], albumId, data = JSON [{ page, positionImage, description }])
  // data[i] correspond à files[i] : l'ordre doit être le même
  createImages(albumId: number, images: NouvelleImage[]): Observable<ResultatUpload> {
    const form = new FormData();
    form.append('albumId', String(albumId));
    for (const img of images) form.append('files', img.file, img.file.name);
    form.append(
      'data',
      JSON.stringify(images.map(({ page, positionImage, description }) => ({ page, positionImage, description }))),
    );
    return this.http.post<ResultatUpload>(`${environment.apiUrl}/images/create`, form);
  }

  // Lit la page et la position depuis le nom donné par album_scanner.py : "PPP_II.jpg"
  // ex : "012_03.jpg" -> { page: 12, positionImage: 3 }. Renvoie null si le nom ne suit pas ce format.
  pageDepuisNomFichier(nom: string): { page: number; positionImage: number } | null {
    const m = /^(\d+)_(\d+)\.jpe?g$/i.exec(nom);
    return m ? { page: Number(m[1]), positionImage: Number(m[2]) } : null;
  }
}

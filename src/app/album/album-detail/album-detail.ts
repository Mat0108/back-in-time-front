import { Component, HostListener, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Album, AlbumService } from '../album.service';
import { ImageAlbum, ImageService } from '../../image/image.service';

@Component({
  selector: 'app-album-detail',
  imports: [RouterLink],
  templateUrl: './album-detail.html',
})
export class AlbumDetail {
  private imageService = inject(ImageService);

  // Numéro de l'album lu dans l'URL : /album/:numero
  numero = Number(inject(ActivatedRoute).snapshot.paramMap.get('numero'));

  album = signal<Album | null>(null);
  images = signal<ImageAlbum[]>([]);
  chargement = signal(true);
  erreur = signal('');

  // Index (dans images()) de la photo affichée en grand, null si aucune
  ouverte = signal<number | null>(null);

  constructor() {
    inject(AlbumService)
      .findAlbum(this.numero)
      .subscribe((albums) => this.album.set(albums[0] ?? null));

    this.imageService.getImagesOfAlbum(this.numero).subscribe({
      next: (images) => {
        this.images.set(images);
        this.chargement.set(false);
      },
      error: () => {
        this.erreur.set("Impossible de charger les photos de l'album.");
        this.chargement.set(false);
      },
    });
  }

  url(img: ImageAlbum): string {
    return this.imageService.urlImage(img);
  }

  ouvrir(img: ImageAlbum) {
    this.ouverte.set(this.images().indexOf(img));
  }

  fermer() {
    this.ouverte.set(null);
  }

  // Photo précédente / suivante dans la vue agrandie (+1 ou -1), en boucle
  naviguer(sens: number) {
    const i = this.ouverte();
    if (i === null) return;
    const n = this.images().length;
    this.ouverte.set((i + sens + n) % n);
  }

  // Clavier dans la vue agrandie : Échap ferme, flèches pour naviguer
  @HostListener('document:keydown', ['$event'])
  clavier(event: KeyboardEvent) {
    if (this.ouverte() === null) return;
    if (event.key === 'Escape') this.fermer();
    if (event.key === 'ArrowLeft') this.naviguer(-1);
    if (event.key === 'ArrowRight') this.naviguer(1);
  }
}

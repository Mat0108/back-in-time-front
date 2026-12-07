import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Album, AlbumService } from '../album/album.service';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private albumService = inject(AlbumService);

  albums = signal<Album[]>([]);
  chargement = signal(true);
  erreur = signal('');

  constructor() {
    this.albumService.getAllAlbums().subscribe({
      next: (albums) => {
        // Tri par numéro pour afficher les albums dans l'ordre
        this.albums.set([...albums].sort((a, b) => a.numero - b.numero));
        this.chargement.set(false);
      },
      error: () => {
        this.erreur.set('Impossible de charger les albums.');
        this.chargement.set(false);
      },
    });
  }
}

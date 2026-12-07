import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AlbumCreateService } from './album-create.service';

@Component({
  selector: 'app-album-create',
  imports: [RouterLink],
  templateUrl: './album-create.html',
})
export class AlbumCreate {
  private albumCreateService = inject(AlbumCreateService);

  numero = signal('');
  description = signal('');
  chargement = signal(false);
  erreur = signal('');
  succes = signal('');

  // Le bouton n'est actif que si le numéro est un entier positif et la description remplie
  formulaireComplet = computed(
    () => Number.isInteger(Number(this.numero())) && Number(this.numero()) > 0 && this.description().trim() !== '',
  );

  envoyer(event: Event) {
    event.preventDefault(); // empêche le rechargement de la page par le <form>
    if (!this.formulaireComplet() || this.chargement()) return;

    const album = { numero: Number(this.numero()), description: this.description().trim() };

    this.chargement.set(true);
    this.erreur.set('');
    this.succes.set('');
    this.albumCreateService.createAlbum(album).subscribe({
      next: () => {
        this.chargement.set(false);
        this.succes.set(`L'album n°${album.numero} a bien été créé !`);
        // On vide le formulaire pour pouvoir en créer un autre
        this.numero.set('');
        this.description.set('');
      },
      error: () => {
        this.chargement.set(false);
        this.erreur.set("Impossible de créer l'album.");
      },
    });
  }
}

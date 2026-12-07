import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { concatMap, from } from 'rxjs';
import { Album, AlbumService } from '../../album/album.service';
import { ImageCreateService, MAX_IMAGES_PAR_ENVOI, NouvelleImage } from './image-create.service';

// Une image sélectionnée, avec l'URL temporaire qui sert à l'afficher
interface ImageSelectionnee extends NouvelleImage {
  apercu: string;
}

@Component({
  selector: 'app-image-create',
  imports: [RouterLink],
  templateUrl: './image-create.html',
})
export class ImageCreate {
  private imageService = inject(ImageCreateService);

  albums = signal<Album[]>([]);
  albumId = signal<number | null>(null);
  images = signal<ImageSelectionnee[]>([]);
  chargement = signal(false);
  progression = signal('');
  erreur = signal('');
  succes = signal('');

  formulaireComplet = computed(() => this.albumId() !== null && this.images().length > 0);

  constructor() {
    inject(AlbumService).getAllAlbums().subscribe({
      next: (albums) => this.albums.set([...albums].sort((a, b) => a.numero - b.numero)),
      error: () => this.erreur.set('Impossible de charger la liste des albums.'),
    });
    // Libère les aperçus quand on quitte la page
    inject(DestroyRef).onDestroy(() => this.images().forEach((img) => URL.revokeObjectURL(img.apercu)));
  }

  choisirAlbum(valeur: string) {
    this.albumId.set(valeur ? Number(valeur) : null);
  }

  // Ajoute les fichiers choisis à la liste (on peut en choisir plusieurs fois de suite)
  ajouterFichiers(input: HTMLInputElement) {
    const fichiers = Array.from(input.files ?? []);
    const jpg = fichiers.filter((f) => f.type === 'image/jpeg');
    if (jpg.length < fichiers.length) {
      this.erreur.set(`${fichiers.length - jpg.length} fichier(s) ignoré(s) : seuls les JPG sont acceptés.`);
    } else {
      this.erreur.set('');
    }
    this.succes.set('');
    // Tri par nom : "001_01", "001_02", "002_01"... arrivent dans l'ordre de l'album
    jpg.sort((a, b) => a.name.localeCompare(b.name));
    this.images.update((imgs) => {
      const nouvelles: ImageSelectionnee[] = [];
      let precedente = imgs.at(-1);
      for (const file of jpg) {
        // Page et position lues dans le nom du fichier ("PPP_II.jpg").
        // Sinon : page suivante de l'image précédente (1 pour la première), en position 1
        const { page, positionImage } = this.imageService.pageDepuisNomFichier(file.name) ?? {
          page: (precedente?.page ?? 0) + 1,
          positionImage: 1,
        };
        const img = { file, page, positionImage, description: '', apercu: URL.createObjectURL(file) };
        nouvelles.push(img);
        precedente = img;
      }
      return [...imgs, ...nouvelles];
    });
    input.value = ''; // permet de re-sélectionner le même fichier
  }

  saisirDescription(index: number, valeur: string) {
    this.majImage(index, { description: valeur });
  }

  // champ = 'page' ou 'positionImage' ; seul un entier positif est accepté
  saisirNombre(index: number, champ: 'page' | 'positionImage', valeur: string) {
    const n = Number(valeur);
    if (Number.isInteger(n) && n > 0) this.majImage(index, { [champ]: n });
  }

  // Raccourcis : même page que l'image précédente (position suivante) ou page suivante (position 1)
  memePage(index: number) {
    const prec = this.images()[index - 1];
    this.majImage(index, { page: prec.page, positionImage: prec.positionImage + 1 });
  }

  pageSuivante(index: number) {
    this.majImage(index, { page: this.images()[index - 1].page + 1, positionImage: 1 });
  }

  private majImage(index: number, changement: Partial<ImageSelectionnee>) {
    this.images.update((imgs) => imgs.map((img, i) => (i === index ? { ...img, ...changement } : img)));
  }

  retirer(index: number) {
    URL.revokeObjectURL(this.images()[index].apercu);
    this.images.update((imgs) => imgs.filter((_, i) => i !== index));
  }

  envoyer(event: Event) {
    event.preventDefault();
    const albumId = this.albumId();
    if (!this.formulaireComplet() || this.chargement() || albumId === null) return;

    // Découpe en paquets de 10 (limite de l'API), envoyés l'un après l'autre
    const images = this.images();
    const paquets: ImageSelectionnee[][] = [];
    for (let i = 0; i < images.length; i += MAX_IMAGES_PAR_ENVOI) {
      paquets.push(images.slice(i, i + MAX_IMAGES_PAR_ENVOI));
    }

    let envoyees = 0;
    this.chargement.set(true);
    this.erreur.set('');
    this.succes.set('');
    this.progression.set(`0 / ${images.length}`);

    from(paquets)
      .pipe(concatMap((paquet) => this.imageService.createImages(albumId, paquet)))
      .subscribe({
        next: (res) => {
          envoyees += res.results.length;
          this.progression.set(`${envoyees} / ${images.length}`);
          // On retire de la liste les images déjà envoyées : en cas d'erreur, il ne reste que les autres
          const envoyeesDuPaquet = images.slice(envoyees - res.results.length, envoyees);
          envoyeesDuPaquet.forEach((img) => URL.revokeObjectURL(img.apercu));
          this.images.update((imgs) => imgs.filter((img) => !envoyeesDuPaquet.includes(img)));
        },
        error: () => {
          this.chargement.set(false);
          this.erreur.set(
            `Erreur pendant l'envoi : ${envoyees} image(s) envoyée(s). Les images restantes sont toujours dans la liste.`,
          );
        },
        complete: () => {
          this.chargement.set(false);
          this.succes.set(`${envoyees} image(s) ajoutée(s) à l'album n°${albumId} !`);
        },
      });
  }
}

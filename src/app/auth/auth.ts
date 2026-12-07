import { Component, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService, Question } from './auth.service';

// Une ligne du formulaire = une question choisie + la réponse tapée
interface Ligne {
  questionId: number | null;
  reponse: string;
}

@Component({
  selector: 'app-auth',
  imports: [],
  templateUrl: './auth.html',
  styleUrl: './auth.scss',
})
export class Auth {
  private authService = inject(AuthService);
  private router = inject(Router);

  questions = signal<Question[]>([]);
  lignes = signal<Ligne[]>([
    { questionId: null, reponse: '' },
    { questionId: null, reponse: '' },
  ]);
  chargement = signal(false);
  erreur = signal('');
  succes = signal(false);

  // Le bouton n'est actif que si les 2 questions sont choisies et les 2 réponses remplies
  formulaireComplet = computed(() =>
    this.lignes().every((l) => l.questionId !== null && l.reponse.trim() !== ''),
  );

  constructor() {
    this.authService.getQuestions().subscribe({
      next: (qs) => this.questions.set(qs),
      error: () => this.erreur.set("Impossible de charger les questions (l'API est-elle lancée ?)"),
    });
  }

  // Pour une ligne, on retire les questions déjà choisies dans l'autre ligne
  questionsDisponibles(index: number): Question[] {
    const prisesAilleurs = this.lignes()
      .filter((_, i) => i !== index)
      .map((l) => l.questionId);
    return this.questions().filter((q) => !prisesAilleurs.includes(q.id));
  }

  choisirQuestion(index: number, valeur: string) {
    this.majLigne(index, { questionId: valeur ? Number(valeur) : null });
  }

  saisirReponse(index: number, valeur: string) {
    this.majLigne(index, { reponse: valeur });
  }

  envoyer(event: Event) {
    event.preventDefault(); // empêche le rechargement de la page par le <form>
    if (!this.formulaireComplet() || this.chargement()) return;

    // Transforme les lignes en { idQuestion: réponse } comme l'attend l'API
    const answers: Record<number, string> = {};
    for (const l of this.lignes()) answers[l.questionId!] = l.reponse;

    this.chargement.set(true);
    this.erreur.set('');
    this.authService.login(answers).subscribe({
      next: () => {
        this.chargement.set(false);
        this.succes.set(true);
        this.router.navigate(['/']); // connecté : direction la page d'accueil
      },
      error: (err: HttpErrorResponse) => {
        this.chargement.set(false);
        this.erreur.set(
          err.status === 401 ? 'Mauvaises réponses, réessaie !'
          : err.status === 429 ? 'Trop de tentatives, réessaie dans 15 minutes.'
          : 'Erreur de connexion au serveur.',
        );
      },
    });
  }

  // Les signals ne doivent pas être modifiés "sur place" : on recrée le tableau
  private majLigne(index: number, changement: Partial<Ligne>) {
    this.lignes.update((ls) => ls.map((l, i) => (i === index ? { ...l, ...changement } : l)));
  }
}

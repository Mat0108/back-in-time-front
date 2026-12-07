import { HttpClient } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Question {
  id: number;
  question: string;
}

const TOKEN_KEY = 'token';

// Toute la communication avec l'API d'authentification passe par ici.
// Le composant ne fait que de l'affichage.
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  // L'app tourne aussi côté serveur (SSR) où localStorage n'existe pas
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  getQuestions(): Observable<Question[]> {
    return this.http.get<Question[]>(`${environment.apiUrl}/auth/questions`);
  }

  // answers = { idQuestion: "réponse" }
  login(answers: Record<number, string>): Observable<{ token: string }> {
    return this.http
      .post<{ token: string }>(`${environment.apiUrl}/auth`, { answers })
      .pipe(tap((res) => this.isBrowser && localStorage.setItem(TOKEN_KEY, res.token)));
  }

  getToken(): string | null {
    return this.isBrowser ? localStorage.getItem(TOKEN_KEY) : null;
  }

  isLoggedIn(): boolean {
    return this.getToken() !== null;
  }
}

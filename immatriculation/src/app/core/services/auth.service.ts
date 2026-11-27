import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { LoginRequest, LoginResponse, JwtPayload } from '../models/auth.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  
  // URL de votre microservice d'authentification (port 8084)
  private apiUrl = `${environment.authApiUrl}/user`;

  // Signaux pour l'état de connexion (réactif)
  private tokenSignal = signal<string | null>(this.getTokenFromStorage());
  
  // Un signal dérivé pour savoir si l'utilisateur est connecté
  isAuthenticated = computed(() => !!this.tokenSignal());
  
  // Signal pour stocker les infos de l'utilisateur connecté (décodées du JWT)
  currentUser = computed(() => this.decodeToken());

  /**
   * Connexion de l'utilisateur
   */
  login(credentials: LoginRequest) {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => {
        this.setToken(response.token);
        this.tokenSignal.set(response.token);
      })
    );
  }

  /**
   * Déconnexion
   */
  logout() {
    localStorage.removeItem('jwt_token');
    this.tokenSignal.set(null);
    this.router.navigate(['/login']);
  }

  /**
   * Récupérer le token (utilisé par l'intercepteur)
   */
  getToken(): string | null {
    return this.tokenSignal();
  }

  /**
   * Décoder le JWT pour récupérer les infos utilisateur (role, email, etc.)
   */
  private decodeToken(): JwtPayload | null {
    const token = this.tokenSignal();
    if (!token) return null;
    
    try {
      const payload = token.split('.')[1];
      return JSON.parse(atob(payload)) as JwtPayload;
    } catch (e) {
      console.error('Erreur de décodage du token', e);
      return null;
    }
  }

  private setToken(token: string) {
    localStorage.setItem('jwt_token', token);
  }

  private getTokenFromStorage(): string | null {
    return localStorage.getItem('jwt_token');
  }
}